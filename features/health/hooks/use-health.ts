"use client";

import { useState, useEffect, useCallback } from "react";
import { HealthReport, HealthEngineProgressState } from "../types";
import { getHealthReportAction, generateHealthReportAction } from "../actions";

export function useHealth(repositoryId: string) {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [progressState, setProgressState] = useState<HealthEngineProgressState>({
    stage: "idle",
    progress: 0,
    error: null,
  });

  const loadReport = useCallback(async () => {
    if (!repositoryId) return;
    setIsLoading(true);
    setProgressState({ stage: "idle", progress: 0, error: null });
    try {
      const res = await getHealthReportAction(repositoryId);
      if (res.success && res.report) {
        setReport(res.report);
      } else {
        setReport(null);
      }
    } catch (err: any) {
      setProgressState((prev) => ({
        ...prev,
        error: err.message || "Failed to load health report.",
      }));
    } finally {
      setIsLoading(false);
    }
  }, [repositoryId]);

  const generateReport = useCallback(async () => {
    if (!repositoryId) return { success: false, error: "Missing repository ID" };
    setIsDiagnosing(true);
    setProgressState({ stage: "scanning", progress: 20, error: null });

    // Step 1: Scanning structure
    const scanningTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "complexity", progress: 50 }));
    }, 800);

    // Step 2: Complexity calculations
    const complexityTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "dependencies", progress: 75 }));
    }, 1600);

    // Step 3: Checking dependencies
    const depTimer = setTimeout(() => {
      setProgressState((prev) => ({ ...prev, stage: "diagnosing", progress: 90 }));
    }, 2400);

    try {
      const res = await generateHealthReportAction(repositoryId);

      clearTimeout(scanningTimer);
      clearTimeout(complexityTimer);
      clearTimeout(depTimer);

      if (res.success && res.report) {
        setReport(res.report);
        setProgressState({ stage: "completed", progress: 100, error: null });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Health MRI Compiled", "Codebase Software Health MRI compiled successfully.", "success");
        return { success: true };
      } else {
        setProgressState({
          stage: "failed",
          progress: 100,
          error: res.error ?? "Failed to compile diagnosis report.",
        });
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Health compilation failed", res.error ?? "Failed to compile diagnosis report.", "error");
        return { success: false, error: res.error };
      }
    } catch (err: any) {
      clearTimeout(scanningTimer);
      clearTimeout(complexityTimer);
      clearTimeout(depTimer);
      
      const msg = err.message || "Health diagnosis failed.";
      setProgressState({ stage: "failed", progress: 100, error: msg });
      const { pushNotification } = await import("@/hooks/use-notifications");
      pushNotification("Health compilation failed", msg, "error");
      return { success: false, error: msg };
    } finally {
      setIsDiagnosing(false);
    }
  }, [repositoryId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  return {
    report,
    isLoading,
    isDiagnosing,
    progressState,
    reload: loadReport,
    generateReport,
  };
}
