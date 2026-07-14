export type ArchitectureLayerType = "frontend" | "backend" | "database" | "utilities" | "external";

export interface ArchitectureNode {
  id: string;
  name: string;
  type: "layer" | "module" | "dependency" | "file";
  layer: ArchitectureLayerType;
  fileCount: number;
  importance: number; // 1 to 5 index representing folder size / depth relevance
  path?: string;
  children?: string[];
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  relationship: "uses" | "imports" | "queries" | "configures";
  animated?: boolean;
}

export interface ArchitectureMap {
  id: string;
  repository_id: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  layers: Record<ArchitectureLayerType, string[]>;
  created_at: string;
  updated_at: string;
}
