export interface Repository {
  id: string;
  user_id: string;
  owner: string;
  repository_name: string;
  github_url: string;
  description: string | null;
  default_branch: string;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  license: string | null;
  size: number;
  avatar: string | null;
  status: "pending" | "analyzing" | "ready" | "error";
  analysis_progress: number;
  created_at: string;
  updated_at: string;
}

export interface GithubRepoMetadata {
  owner: string;
  repository_name: string;
  github_url: string;
  description: string | null;
  default_branch: string;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  license: string | null;
  size: number;
  avatar: string | null;
}

export interface ImportState {
  stage: "idle" | "connecting" | "fetching" | "saving" | "preparing" | "success" | "error";
  progress: number; // 0 to 100
  error: string | null;
}
