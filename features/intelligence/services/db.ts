import { createClient } from "@/lib/supabase/server";
import { IntelligenceReport } from "../types";

export async function getIntelligenceReport(repositoryId: string): Promise<IntelligenceReport | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intelligence_reports")
    .select("*")
    .eq("repository_id", repositoryId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to retrieve intelligence report: ${error.message}`);
  }

  return data as IntelligenceReport | null;
}

export async function saveIntelligenceReport(
  repositoryId: string,
  summary: IntelligenceReport["summary"],
  architectureExplanation: IntelligenceReport["architecture_explanation"],
  learningPath: IntelligenceReport["learning_path"],
  moduleInsights: IntelligenceReport["module_insights"],
  recommendations: IntelligenceReport["recommendations"]
): Promise<IntelligenceReport> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("intelligence_reports")
    .upsert(
      {
        repository_id: repositoryId,
        summary,
        architecture_explanation: architectureExplanation,
        learning_path: learningPath,
        module_insights: moduleInsights,
        recommendations,
      },
      { onConflict: "repository_id" }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save intelligence report: ${error.message}`);
  }

  return data as IntelligenceReport;
}
