"use client";

import { useState, useEffect, useCallback } from "react";
import { IntelligenceReport } from "../types";
import { getIntelligenceReportAction, saveIntelligenceReportAction } from "../actions";
import { generateLocalIntelligence, PipelineProgress } from "../services/generator";
import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";

export function useIntelligence(repositoryId: string) {
  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<PipelineProgress>({ status: "", progress: 0 });
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    if (!repositoryId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await getIntelligenceReportAction(repositoryId);
      if (res.success && res.report) {
        setReport(res.report);
      } else {
        setReport(null);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load intelligence report.");
    } finally {
      setIsLoading(false);
    }
  }, [repositoryId]);

  const generateReport = useCallback(async (scan: ScanResult, archMap: ArchitectureMap) => {
    if (!repositoryId) return { success: false, error: "Missing repository ID" };
    setIsGenerating(true);
    setError(null);
    try {
      // 1. Run local client-side AI analysis pipeline
      const generated = await generateLocalIntelligence(scan, archMap, setProgress);

      // 2. Write report details to Supabase
      const res = await saveIntelligenceReportAction(
        repositoryId,
        generated.summary,
        generated.architecture_explanation,
        generated.learning_path,
        generated.module_insights,
        generated.recommendations
      );

      if (res.success && res.report) {
        setReport(res.report);
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Intelligence Compiled", "Local AI codebase intelligence analysis compiled successfully.", "success");
        return { success: true };
      } else {
        setError(res.error ?? "Failed to save generated report.");
        const { pushNotification } = await import("@/hooks/use-notifications");
        pushNotification("Intelligence Compilation Failed", res.error ?? "Failed to save report.", "error");
        return { success: false, error: res.error };
      }
    } catch (err: any) {
      const msg = err.message || "Pipeline generation failed.";
      setError(msg);
      const { pushNotification } = await import("@/hooks/use-notifications");
      pushNotification("Intelligence Compilation Failed", msg, "error");
      return { success: false, error: msg };
    } finally {
      setIsGenerating(false);
      setProgress({ status: "", progress: 0 });
    }
  }, [repositoryId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  return {
    report,
    isLoading,
    isGenerating,
    progress,
    error,
    reload: loadReport,
    generateReport,
  };
}
