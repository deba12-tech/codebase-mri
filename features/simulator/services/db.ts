import { createClient } from "@/lib/supabase/server";
import { ImpactReport, SimulationType, RiskLevel } from "../types";

export async function getImpactReport(
  repositoryId: string,
  targetNode: string,
  simulationType: SimulationType
): Promise<ImpactReport | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("impact_reports")
    .select("*")
    .eq("repository_id", repositoryId)
    .eq("target_node", targetNode)
    .eq("simulation_type", simulationType)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to retrieve impact report: ${error.message}`);
  }

  return data as ImpactReport | null;
}

export async function saveImpactReport(
  repositoryId: string,
  targetNode: string,
  simulationType: SimulationType,
  impactScore: number,
  riskLevel: RiskLevel,
  affectedNodes: string[],
  affectedFiles: string[],
  recommendations: string[]
): Promise<ImpactReport> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("impact_reports")
    .insert({
      repository_id: repositoryId,
      target_node: targetNode,
      simulation_type: simulationType,
      impact_score: impactScore,
      risk_level: riskLevel,
      affected_nodes: affectedNodes,
      affected_files: affectedFiles,
      recommendations,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save impact report: ${error.message}`);
  }

  return data as ImpactReport;
}
