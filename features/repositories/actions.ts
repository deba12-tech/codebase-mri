"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fetchGithubMetadata } from "./services/github";
import {
  checkRepositoryExists,
  deleteRepository,
  getRepositories,
  insertRepository,
  updateRepositoryStatus,
} from "./services/db";
import { githubUrlSchema, parseGithubUrl } from "./validation";
import { Repository } from "./types";

export async function importRepositoryAction(url: string): Promise<{
  success: boolean;
  repository?: Repository;
  error?: string;
}> {
  try {
    // 1. Validate URL format
    const validationResult = githubUrlSchema.safeParse(url);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message };
    }

    // 2. Parse owner and repo name
    const { owner, repo } = parseGithubUrl(url);

    // 3. Authenticate User session
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Authentication session expired. Please log in again." };
    }

    // 4. Prevent duplicate imports per user
    const exists = await checkRepositoryExists(url);
    if (exists) {
      return { success: false, error: "This repository has already been imported to your dashboard." };
    }

    // 5. Fetch metadata from GitHub REST API
    const metadata = await fetchGithubMetadata(owner, repo);

    // 6. Save repository data to Supabase
    const repository = await insertRepository(metadata, user.id);

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/repositories");

    return { success: true, repository };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to import repository." };
  }
}

export async function getRepositoriesAction(): Promise<{
  success: boolean;
  repositories?: Repository[];
  error?: string;
}> {
  try {
    const repos = await getRepositories();
    return { success: true, repositories: repos };
  } catch (error: any) {
    console.error("Failed to load repositories:", error);
    return {
      success: false,
      error: "Database connection failed. Check your Supabase environment variables and ensure the database schema has been applied.",
      repositories: [],
    };
  }
}

export async function deleteRepositoryAction(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await deleteRepository(id);

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/repositories");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete repository." };
  }
}

export async function triggerAnalysisAction(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await updateRepositoryStatus(id, "analyzing", 15);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/repositories");

    setTimeout(async () => {
      try {
        await updateRepositoryStatus(id, "ready", 100);
      } catch (err) {
        console.error("Failed to complete analysis status update:", err);
      }
    }, 5000);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to trigger analysis." };
  }
}
