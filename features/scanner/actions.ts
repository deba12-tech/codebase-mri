"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getLatestScan, createScanRecord, updateScanRecord } from "./services/db";
import { runCodebaseScan } from "./services/scanner";
import { updateRepositoryStatus } from "../repositories/services/db";
import { ScanResult } from "./types";
import { Repository } from "../repositories/types";

export async function scanRepositoryAction(repositoryId: string): Promise<{
  success: boolean;
  scanId?: string;
  error?: string;
}> {
  let scanId: string | undefined;

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    // 1. Fetch Repository Details
    const { data: repo, error: repoError } = await supabase
      .from("repositories")
      .select("*")
      .eq("id", repositoryId)
      .eq("user_id", user.id)
      .single();

    if (repoError || !repo) {
      return { success: false, error: "Repository record not found." };
    }

    // 2. Update Repository status to 'analyzing'
    await updateRepositoryStatus(repositoryId, "analyzing", 20);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/repositories");

    // 3. Create scan record in database
    scanId = await createScanRecord(repositoryId, "scanning");

    // 4. Run Tree fetch & Code parser
    const scanData = await runCodebaseScan(repo.owner, repo.repository_name, repo.default_branch);

    // 5. Update Scan Record with results
    await updateScanRecord(scanId, {
      total_files: scanData.totalFiles,
      total_directories: scanData.totalDirectories,
      languages: scanData.languages,
      frameworks: scanData.frameworks,
      dependencies: scanData.dependencies,
      file_tree: scanData.fileTree,
      package_manager: scanData.packageManager,
      statistics: scanData.statistics,
      scan_status: "completed",
    });

    // 6. Update Repository status to 'ready'
    await updateRepositoryStatus(repositoryId, "ready", 100);

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/repositories");
    revalidatePath(`/dashboard/repositories/${repositoryId}`);

    return { success: true, scanId };
  } catch (error: any) {
    console.error("Scanner Engine failure:", error);

    try {
      if (scanId) {
        await updateScanRecord(scanId, { scan_status: "failed" });
      }
      await updateRepositoryStatus(repositoryId, "error", 100);
      revalidatePath(`/dashboard/repositories/${repositoryId}`);
    } catch (cleanupErr) {
      console.error("Failed to execute scanner error cleanup:", cleanupErr);
    }

    return {
      success: false,
      error: error.message || "Codebase scan failed. Ensure repo is public and contains valid files.",
    };
  }
}

export async function getLatestScanAction(repositoryId: string): Promise<{
  success: boolean;
  scan?: ScanResult | null;
  error?: string;
}> {
  try {
    const scan = await getLatestScan(repositoryId);
    return { success: true, scan };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load codebase scan result." };
  }
}

export async function getRepositoryDetailsAction(repositoryId: string): Promise<{
  success: boolean;
  repository?: Repository;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("repositories")
      .select("*")
      .eq("id", repositoryId)
      .single();

    if (error) throw new Error(error.message);
    return { success: true, repository: data };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load repository details." };
  }
}
