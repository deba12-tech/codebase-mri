export interface IntelligenceSummary {
  projectName: string;
  purpose: string;
  techStack: string[];
  architectureStyle: string;
  majorModules: string[];
}

export interface ArchitectureExplanation {
  frontend: string;
  backend: string;
  database: string;
  external: string;
}

export interface LearningPathItem {
  title: string;
  description: string;
  task: string;
}

export interface LearningPath {
  beginner: LearningPathItem[];
  intermediate: LearningPathItem[];
  advanced: LearningPathItem[];
}

export interface ModuleInsight {
  nodeId: string;
  name: string;
  purpose: string;
  responsibilities: string[];
  dependencies: string[];
  risk: "low" | "medium" | "high";
}

export interface Recommendations {
  firstContribution: {
    moduleName: string;
    path: string;
    reason: string;
    suggestedTask: string;
  };
  refactoringSuggestions: string[];
}

export interface IntelligenceReport {
  id: string;
  repository_id: string;
  summary: IntelligenceSummary;
  architecture_explanation: ArchitectureExplanation;
  learning_path: LearningPath;
  module_insights: ModuleInsight[];
  recommendations: Recommendations;
  created_at: string;
  updated_at: string;
}
