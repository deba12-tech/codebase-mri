"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { IntelligenceReport } from "@/features/intelligence/types";
import { HealthReport } from "@/features/health/types";
import { ImpactReport } from "@/features/simulator/types";

export interface CombinedReports {
  intelligence: IntelligenceReport | null;
  health: HealthReport | null;
  impact: ImpactReport[];
}

export async function getAllReportsAction(repositoryId: string): Promise<{
  success: boolean;
  reports?: CombinedReports;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    const [intelResult, healthResult, impactResult] = await Promise.all([
      supabase
        .from("intelligence_reports")
        .select("*")
        .eq("repository_id", repositoryId)
        .maybeSingle(),
      supabase
        .from("health_reports")
        .select("*")
        .eq("repository_id", repositoryId)
        .maybeSingle(),
      supabase
        .from("impact_reports")
        .select("*")
        .eq("repository_id", repositoryId)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    return {
      success: true,
      reports: {
        intelligence: (intelResult.data as IntelligenceReport | null) ?? null,
        health: (healthResult.data as HealthReport | null) ?? null,
        impact: (impactResult.data ?? []) as ImpactReport[],
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load reports." };
  }
}

export async function deleteIntelligenceReportAction(repositoryId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("intelligence_reports")
      .delete()
      .eq("repository_id", repositoryId);
    if (error) throw new Error(error.message);
    revalidatePath("/dashboard/reports");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteHealthReportAction(repositoryId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("health_reports")
      .delete()
      .eq("repository_id", repositoryId);
    if (error) throw new Error(error.message);
    revalidatePath("/dashboard/reports");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteImpactReportAction(reportId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("impact_reports")
      .delete()
      .eq("id", reportId);
    if (error) throw new Error(error.message);
    revalidatePath("/dashboard/reports");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
