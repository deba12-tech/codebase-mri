"use client";

import { useState, useEffect, useCallback } from "react";
import { ScanResult, ScannerProgressState } from "../types";
import { getLatestScanAction, scanRepositoryAction } from "../actions";

export function useScanner(repositoryId: string) {
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progressState, setProgressState] = useState<ScannerProgressState>({
    stage: "idle",
    progress: 0,
    error: null,
  });

  const loadLatestScan = useCallback(async () => {
    setIsLoading(true);
    const result = await getLatestScanAction(repositoryId);
    if (result.success && result.scan) {
      setScan(result.scan);
      setProgressState({ stage: "completed", progress: 100, error: null });
    } else {
      setScan(null);
      setProgressState({ stage: "idle", progress: 0, error: null });
    }
    setIsLoading(false);
  }, [repositoryId]);

  const triggerScan = useCallback(async () => {
    setProgressState({ stage: "reading", progress: 10, error: null });

    // Step 1: Reading tree (simulate initial request)
    const readingTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "analyzing", progress: 35 }));
    }, 1500);

    // Step 2: Analyzing file size & structure
    const analyzingTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "detecting", progress: 65 }));
    }, 3000);

    // Step 3: Detecting frameworks & libraries
    const detectingTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "building", progress: 85 }));
    }, 4500);

    try {
      const result = await scanRepositoryAction(repositoryId);

      // Clear transition timers once Server Action finishes
      clearTimeout(readingTimer);
      clearTimeout(analyzingTimer);
      clearTimeout(detectingTimer);

      if (result.success) {
        setProgressState({ stage: "completed", progress: 100, error: null });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Scan Completed", "Codebase tree scanned and dependency footprints resolved.", "success");
        await loadLatestScan();
      } else {
        setProgressState({
          stage: "failed",
          progress: 100,
          error: result.error ?? "Codebase scan failed.",
        });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Scan Failed", result.error ?? "Codebase scan failed.", "error");
      }
    } catch (err: any) {
      clearTimeout(readingTimer);
      clearTimeout(analyzingTimer);
      clearTimeout(detectingTimer);
      setProgressState({
        stage: "failed",
        progress: 100,
        error: err.message || "An unexpected error occurred during the scan.",
      });
    }
  }, [repositoryId, loadLatestScan]);

  useEffect(() => {
    loadLatestScan();
  }, [loadLatestScan]);

  const isScanning =
    progressState.stage !== "idle" &&
    progressState.stage !== "completed" &&
    progressState.stage !== "failed";

  return {
    scan,
    isLoading,
    isScanning,
    progressState,
    startScan: triggerScan,
    reload: loadLatestScan,
  };
}
