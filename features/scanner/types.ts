export interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "dir";
  size?: number;
  children?: FileTreeNode[];
}

export interface ScanStats {
  totalFiles: number;
  totalDirectories: number;
  maxDepth: number;
  linesOfCode: number;
  extensions: Record<string, number>;
  largestFiles: Array<{ path: string; size: number }>;
}

export interface TechnologyStack {
  languages: Record<string, number>; // e.g. { "TypeScript": 75, "CSS": 25 }
  frameworks: string[];
  packageManager: string | null;
  databases: string[];
  styling: string[];
  dependencies: Record<string, string>;
}

export interface ScanResult {
  id: string;
  repository_id: string;
  total_files: number;
  total_directories: number;
  languages: Record<string, number>;
  frameworks: string[];
  dependencies: Record<string, string>;
  file_tree: FileTreeNode[];
  package_manager: string | null;
  statistics: ScanStats;
  scan_status: "pending" | "scanning" | "completed" | "failed";
  created_at: string;
  updated_at: string;
}

export interface ScannerProgressState {
  stage: "idle" | "reading" | "analyzing" | "detecting" | "building" | "completed" | "failed";
  progress: number;
  error: string | null;
}
