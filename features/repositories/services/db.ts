import { createClient } from "@/lib/supabase/server";
import { Repository, GithubRepoMetadata } from "../types";

export async function getRepositories(): Promise<Repository[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("repositories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch repositories: ${error.message}`);
  }

  return data as Repository[];
}

export async function checkRepositoryExists(githubUrl: string): Promise<boolean> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User session not found.");
  }

  const { data, error } = await supabase
    .from("repositories")
    .select("id")
    .eq("user_id", user.id)
    .eq("github_url", githubUrl)
    .maybeSingle();

  if (error) {
    throw new Error(`Database check failed: ${error.message}`);
  }

  return !!data;
}

export async function insertRepository(
  metadata: GithubRepoMetadata,
  userId: string
): Promise<Repository> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("repositories")
    .insert([
      {
        user_id: userId,
        owner: metadata.owner,
        repository_name: metadata.repository_name,
        github_url: metadata.github_url,
        description: metadata.description,
        default_branch: metadata.default_branch,
        language: metadata.language,
        stars: metadata.stars,
        forks: metadata.forks,
        topics: metadata.topics,
        license: metadata.license,
        size: metadata.size,
        avatar: metadata.avatar,
        status: "pending",
        analysis_progress: 0,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save repository: ${error.message}`);
  }

  return data as Repository;
}

export async function deleteRepository(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("repositories")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to delete repository: ${error.message}`);
  }
}

export async function updateRepositoryStatus(
  id: string,
  status: Repository["status"],
  progress: number
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("repositories")
    .update({ status, analysis_progress: progress })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to update repository status: ${error.message}`);
  }
}
