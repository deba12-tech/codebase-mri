"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getIntelligenceReport, saveIntelligenceReport } from "./services/db";
import { IntelligenceReport } from "./types";

export async function getIntelligenceReportAction(repositoryId: string): Promise<{
  success: boolean;
  report?: IntelligenceReport | null;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    const report = await getIntelligenceReport(repositoryId);
    return { success: true, report };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to load intelligence report." };
  }
}

export async function saveIntelligenceReportAction(
  repositoryId: string,
  summary: IntelligenceReport["summary"],
  architectureExplanation: IntelligenceReport["architecture_explanation"],
  learningPath: IntelligenceReport["learning_path"],
  moduleInsights: IntelligenceReport["module_insights"],
  recommendations: IntelligenceReport["recommendations"]
): Promise<{
  success: boolean;
  report?: IntelligenceReport;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized session. Please log in again." };
    }

    const report = await saveIntelligenceReport(
      repositoryId,
      summary,
      architectureExplanation,
      learningPath,
      moduleInsights,
      recommendations
    );

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/repositories/${repositoryId}`);
    revalidatePath(`/dashboard/learning`);

    return { success: true, report };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to save intelligence report." };
  }
}
