"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getImpactReport, saveImpactReport } from "./services/db";
import { getLatestScan } from "@/features/scanner/services/db";
import { getArchitectureMap } from "@/features/architecture/services/db";
import { getHealthReport } from "@/features/health/services/db";
import { simulateImpact } from "./utils/simulator";
import { SimulationType, ImpactReport } from "./types";

export async function generateSimulationAction(
  repositoryId: string,
  targetNode: string,
  simulationType: SimulationType
): Promise<{
  success: boolean;
  report?: ImpactReport;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    // 1. Fetch Prerequisites
    const [scan, map, healthReport] = await Promise.all([
      getLatestScan(repositoryId),
      getArchitectureMap(repositoryId),
      getHealthReport(repositoryId),
    ]);

    if (!scan) {
      return { success: false, error: "No codebase scan found. Run a scan first." };
    }
    if (!map) {
      return { success: false, error: "No architecture map found. Compile the map first." };
    }

    // 2. Run graph simulation calculations
    const simulation = simulateImpact(targetNode, simulationType, scan, map, healthReport);

    // 3. Write Simulation to Database
    const report = await saveImpactReport(
      repositoryId,
      targetNode,
      simulationType,
      simulation.impactScore,
      simulation.riskLevel,
      simulation.affectedNodes,
      simulation.affectedFiles,
      simulation.recommendations
    );

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/repositories/${repositoryId}`);
    revalidatePath(`/dashboard/simulator`);

    return { success: true, report };
  } catch (error: any) {
    console.error("Simulation run failure:", error);
    return { success: false, error: error.message || "Failed to execute impact simulation." };
  }
}

export async function getRecentSimulationsAction(repositoryId: string): Promise<{
  success: boolean;
  reports?: ImpactReport[];
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    const { data, error } = await supabase
      .from("impact_reports")
      .select("*")
      .eq("repository_id", repositoryId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, reports: data as ImpactReport[] };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load recent simulations." };
  }
}
