"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getArchitectureMap, saveArchitectureMap } from "./services/db";
import { getLatestScan } from "@/features/scanner/services/db";
import { analyzeArchitecture } from "./utils/analyzer";
import { ArchitectureMap } from "./types";

export async function generateArchitectureMapAction(repositoryId: string): Promise<{
  success: boolean;
  map?: ArchitectureMap;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    // 1. Fetch Latest Scan Result
    const scan = await getLatestScan(repositoryId);
    if (!scan) {
      return { success: false, error: "No codebase scan found. Please run a scan first to extract file layouts." };
    }

    if (scan.scan_status !== "completed") {
      return { success: false, error: `Scan in progress (current status: ${scan.scan_status}). Await completion.` };
    }

    // 2. Perform deterministic structure analysis
    const { nodes, edges, layers } = analyzeArchitecture(scan.file_tree || [], scan.dependencies || {});

    // 3. Save Architecture Map to database
    const map = await saveArchitectureMap(repositoryId, nodes, edges, layers);

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/repositories/${repositoryId}`);
    revalidatePath(`/dashboard/architecture`);

    return { success: true, map };
  } catch (error: any) {
    console.error("Architecture generator failed:", error);
    return { success: false, error: error.message || "Failed to generate architecture layout." };
  }
}

export async function getArchitectureMapAction(repositoryId: string): Promise<{
  success: boolean;
  map?: ArchitectureMap | null;
  error?: string;
}> {
  try {
    const map = await getArchitectureMap(repositoryId);
    return { success: true, map };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load architecture map." };
  }
}
