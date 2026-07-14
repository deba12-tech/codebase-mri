import { createClient } from "@/lib/supabase/server";
import { HealthReport } from "../types";

export async function getHealthReport(repositoryId: string): Promise<HealthReport | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("health_reports")
    .select("*")
    .eq("repository_id", repositoryId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to retrieve health report: ${error.message}`);
  }

  return data as HealthReport | null;
}

export async function saveHealthReport(
  repositoryId: string,
  overallScore: number,
  architectureScore: number,
  complexityScore: number,
  dependencyScore: number,
  maintainabilityScore: number,
  riskScore: number,
  findings: HealthReport["findings"],
  recommendations: HealthReport["recommendations"]
): Promise<HealthReport> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("health_reports")
    .upsert(
      {
        repository_id: repositoryId,
        overall_score: overallScore,
        architecture_score: architectureScore,
        complexity_score: complexityScore,
        dependency_score: dependencyScore,
        maintainability_score: maintainabilityScore,
        risk_score: riskScore,
        findings,
        recommendations,
      },
      { onConflict: "repository_id" }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save health report: ${error.message}`);
  }

  return data as HealthReport;
}
