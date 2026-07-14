"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getHealthReport, saveHealthReport } from "./services/db";
import { getLatestScan } from "@/features/scanner/services/db";
import { getArchitectureMap } from "@/features/architecture/services/db";
import { getIntelligenceReport } from "@/features/intelligence/services/db";
import { diagnoseSoftwareHealth } from "./utils/calculator";
import { HealthReport } from "./types";

export async function generateHealthReportAction(repositoryId: string): Promise<{
  success: boolean;
  report?: HealthReport;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    // 1. Fetch Prerequisites
    const [scan, map, intelReport, repoRes] = await Promise.all([
      getLatestScan(repositoryId),
      getArchitectureMap(repositoryId),
      getIntelligenceReport(repositoryId),
      supabase.from("repositories").select("license").eq("id", repositoryId).maybeSingle(),
    ]);

    if (!scan) {
      return { success: false, error: "No codebase scan found. Run a scan first." };
    }
    if (!map) {
      return { success: false, error: "No architecture map found. Compile the map first." };
    }

    // 2. Compute Health Scores & Findings
    const diagnosis = diagnoseSoftwareHealth(scan, map, intelReport, repoRes.data?.license || null);

    // 3. Write Health Report to Database
    const report = await saveHealthReport(
      repositoryId,
      diagnosis.overallScore,
      diagnosis.architectureScore,
      diagnosis.complexityScore,
      diagnosis.dependencyScore,
      diagnosis.maintainabilityScore,
      diagnosis.riskScore,
      diagnosis.findings,
      diagnosis.recommendations
    );

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/repositories/${repositoryId}`);
    revalidatePath(`/dashboard/debt`);

    return { success: true, report };
  } catch (error: any) {
    console.error("Health diagnosis failure:", error);
    return { success: false, error: error.message || "Failed to generate health diagnosis report." };
  }
}

export async function getHealthReportAction(repositoryId: string): Promise<{
  success: boolean;
  report?: HealthReport | null;
  error?: string;
}> {
  try {
    const report = await getHealthReport(repositoryId);
    return { success: true, report };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to retrieve codebase health report." };
  }
}
