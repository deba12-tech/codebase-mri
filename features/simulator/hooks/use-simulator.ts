"use client";

import { useState, useEffect, useCallback } from "react";
import { ImpactReport, SimulationType, SimulationProgressState } from "../types";
import { getRecentSimulationsAction, generateSimulationAction } from "../actions";

export function useSimulator(repositoryId: string) {
  const [currentReport, setCurrentReport] = useState<ImpactReport | null>(null);
  const [recentReports, setRecentReports] = useState<ImpactReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [progressState, setProgressState] = useState<SimulationProgressState>({
    stage: "idle",
    progress: 0,
    error: null,
  });

  const loadRecent = useCallback(async () => {
    if (!repositoryId) return;
    setIsLoading(true);
    setProgressState({ stage: "idle", progress: 0, error: null });
    try {
      const res = await getRecentSimulationsAction(repositoryId);
      if (res.success && res.reports) {
        setRecentReports(res.reports);
      } else {
        setRecentReports([]);
      }
    } catch (err: any) {
      setProgressState((prev) => ({
        ...prev,
        error: err.message || "Failed to load recent simulations.",
      }));
    } finally {
      setIsLoading(false);
    }
  }, [repositoryId]);

  const runSimulation = useCallback(async (targetNode: string, simulationType: SimulationType) => {
    if (!repositoryId) return { success: false, error: "Missing repository ID" };
    setIsSimulating(true);
    setCurrentReport(null);
    setProgressState({ stage: "traversing", progress: 30, error: null });

    // Step 1: Traversing graph
    const traverseTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "analyzing", progress: 65 }));
    }, 800);

    // Step 2: Analyzing dependencies
    const analyzeTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "saving", progress: 90 }));
    }, 1600);

    try {
      const res = await generateSimulationAction(repositoryId, targetNode, simulationType);

      clearTimeout(traverseTimer);
      clearTimeout(analyzeTimer);

      if (res.success && res.report) {
        setCurrentReport(res.report);
        setProgressState({ stage: "completed", progress: 100, error: null });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Simulation Complete", `Impact simulator finished analyzing ${targetNode}.`, "success");
        
        // Reload recent simulations in background
        getRecentSimulationsAction(repositoryId).then((rRes) => {
          if (rRes.success && rRes.reports) {
            setRecentReports(rRes.reports);
          }
        });
        
        return { success: true };
      } else {
        setProgressState({
          stage: "failed",
          progress: 100,
          error: res.error ?? "Failed to compile impact simulation.",
        });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Simulation Failed", res.error ?? "Failed to compile impact simulation.", "error");
        return { success: false, error: res.error };
      }
    } catch (err: any) {
      clearTimeout(traverseTimer);
      clearTimeout(analyzeTimer);
      
      const msg = err.message || "Simulation failed.";
      setProgressState({ stage: "failed", progress: 100, error: msg });
      const { pushNotification } = await import("@/hooks/use-notifications");
      pushNotification("Simulation Failed", msg, "error");
      return { success: false, error: msg };
    } finally {
      setIsSimulating(false);
    }
  }, [repositoryId]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  return {
    currentReport,
    recentReports,
    isLoading,
    isSimulating,
    progressState,
    reload: loadRecent,
    runSimulation,
  };
}
