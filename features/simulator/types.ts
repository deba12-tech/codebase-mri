export type SimulationType = "modify" | "delete" | "replace";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface ImpactReport {
  id: string;
  repository_id: string;
  target_node: string;
  simulation_type: SimulationType;
  impact_score: number;
  risk_level: RiskLevel;
  affected_nodes: string[];
  affected_files: string[];
  recommendations: string[];
  created_at: string;
  updated_at: string;
}

export interface SimulationProgressState {
  stage: "idle" | "traversing" | "analyzing" | "saving" | "completed" | "failed";
  progress: number;
  error: string | null;
}
