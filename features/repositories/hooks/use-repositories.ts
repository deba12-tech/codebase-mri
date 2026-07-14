"use client";

import { useState, useEffect, useCallback } from "react";
import { Repository, ImportState } from "../types";
import { pushNotification } from "@/hooks/use-notifications";
import {
  getRepositoriesAction,
  deleteRepositoryAction,
  importRepositoryAction,
  triggerAnalysisAction,
} from "../actions";

export function useRepositories() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRepositories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const result = await getRepositoriesAction();
    if (result.success && result.repositories) {
      setRepositories(result.repositories);
    } else {
      setError(result.error ?? "Failed to load repositories.");
    }
    setIsLoading(false);
  }, []);

  const deleteRepository = useCallback(async (id: string) => {
    const repo = repositories.find((r) => r.id === id);
    const result = await deleteRepositoryAction(id);
    if (result.success) {
      setRepositories((prev) => prev.filter((r) => r.id !== id));
      pushNotification(
        "Repository Deleted",
        `Successfully removed repository ${repo ? `${repo.owner}/${repo.repository_name}` : "from platform"}.`,
        "info"
      );
      return { success: true };
    } else {
      pushNotification("Deletion Failed", result.error ?? "Failed to delete repository.", "error");
      return { success: false, error: result.error ?? "Failed to delete repository." };
    }
  }, [repositories]);

  const triggerAnalysis = useCallback(async (id: string) => {
    // Optimistic UI update
    setRepositories((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: "analyzing" as const, analysis_progress: 15 } : r
      )
    );

    const result = await triggerAnalysisAction(id);
    if (!result.success) {
      // Revert if failed
      fetchRepositories();
      return { success: false, error: result.error ?? "Failed to trigger analysis." };
    }

    return { success: true };
  }, [fetchRepositories]);

  useEffect(() => {
    fetchRepositories();
  }, [fetchRepositories]);

  return {
    repositories,
    isLoading,
    error,
    refresh: fetchRepositories,
    deleteRepository,
    triggerAnalysis,
  };
}

export function useImportRepository(onSuccess?: () => void) {
  const [state, setState] = useState<ImportState>({
    stage: "idle",
    progress: 0,
    error: null,
  });

  const importRepository = useCallback(async (url: string) => {
    setState({ stage: "connecting", progress: 10, error: null });

    // Step 1: Connecting (fake animation delay)
    await new Promise((resolve) => setTimeout(resolve, 800));
    setState((prev) => ({ ...prev, stage: "fetching", progress: 40 }));

    // Step 2: Fetching (call Server Action)
    const result = await importRepositoryAction(url);
    
    if (!result.success) {
      setState({
        stage: "error",
        progress: 100,
        error: result.error ?? "Failed to import repository.",
      });
      return;
    }

    // Step 3: Saving metadata to DB
    setState((prev) => ({ ...prev, stage: "saving", progress: 70 }));
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Step 4: Preparing Analysis
    setState((prev) => ({ ...prev, stage: "preparing", progress: 90 }));
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Step 5: Complete Success
    setState({ stage: "success", progress: 100, error: null });
    pushNotification("Repository Linked", "Successfully imported GitHub repository workspace.", "success");
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (onSuccess) {
      onSuccess();
    }
  }, [onSuccess]);

  const reset = useCallback(() => {
    setState({ stage: "idle", progress: 0, error: null });
  }, []);

  return {
    ...state,
    importRepository,
    reset,
  };
}
