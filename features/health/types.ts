export interface HealthFinding {
  title: string;
  severity: "low" | "medium" | "high";
  category: "architecture" | "complexity" | "dependency" | "maintainability" | "risk";
  location: string;
  description: string;
  recommendation: string;
}

export interface HealthReport {
  id: string;
  repository_id: string;
  overall_score: number;
  architecture_score: number;
  complexity_score: number;
  dependency_score: number;
  maintainability_score: number;
  risk_score: number;
  findings: HealthFinding[];
  recommendations: string[];
  created_at: string;
  updated_at: string;
}

export interface HealthEngineProgressState {
  stage: "idle" | "scanning" | "complexity" | "dependencies" | "diagnosing" | "completed" | "failed";
  progress: number;
  error: string | null;
}
