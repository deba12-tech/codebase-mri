"use client";

import React, { useState, useEffect } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import { getLatestScanAction } from "@/features/scanner/actions";
import { getArchitectureMapAction } from "@/features/architecture/actions";
import { useIntelligence } from "@/features/intelligence/hooks/use-intelligence";
import { IntelligenceDashboard } from "@/features/intelligence/components/intelligence-dashboard";
import { Repository } from "@/features/repositories/types";
import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { Cpu, AlertTriangle, RotateCw, Loader2, Info, BookOpen } from "lucide-react";
import Link from "next/link";

export default function LearningRoadmapPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const [scanData, setScanData] = useState<ScanResult | null>(null);
  const [archMapData, setArchMapData] = useState<ArchitectureMap | null>(null);
  const [preReqLoading, setPreReqLoading] = useState(false);

  const {
    report,
    isLoading: reportLoading,
    isGenerating,
    progress,
    error: pipelineError,
    generateReport,
  } = useIntelligence(selectedRepoId);

  // Load repositories on mount
  useEffect(() => {
    async function loadRepos() {
      setReposLoading(true);
      const res = await getRepositoriesAction();
      if (res.success && res.repositories && res.repositories.length > 0) {
        setRepositories(res.repositories);
        setSelectedRepoId(res.repositories[0].id);
      }
      setReposLoading(false);
    }
    loadRepos();
  }, []);

  // Fetch scan and map prerequisites
  useEffect(() => {
    if (!selectedRepoId) return;

    async function loadPrereqs() {
      setPreReqLoading(true);
      setScanData(null);
      setArchMapData(null);

      const [scanRes, mapRes] = await Promise.all([
        getLatestScanAction(selectedRepoId),
        getArchitectureMapAction(selectedRepoId),
      ]);

      if (scanRes.success && scanRes.scan) {
        setScanData(scanRes.scan);
      }
      if (mapRes.success && mapRes.map) {
        setArchMapData(mapRes.map);
      }
      setPreReqLoading(false);
    }

    loadPrereqs();
  }, [selectedRepoId]);

  const handleGenerate = async () => {
    if (!scanData || !archMapData) return;
    const res = await generateReport(scanData, archMapData);
    if (!res.success) {
      alert(res.error ?? "Failed to compile learning roadmap.");
    }
  };

  const activeRepo = repositories.find((r) => r.id === selectedRepoId);
  const isPrereqsReady = !!scanData && scanData.scan_status === "completed" && !!archMapData;
  const isLoading = reposLoading || preReqLoading || reportLoading;

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <BookOpen className="size-6 text-zinc-400" />
            Learning Roadmaps
          </h1>
          <p className="text-zinc-555 text-xs mt-1">
            Generate browser-local developer onboarding guides illustrating folder responsibilities and structure entry points.
          </p>
        </div>

        {/* Repository selector */}
        {repositories.length > 0 && (
          <div className="flex items-center gap-3 shrink-0">
            {reposLoading ? (
              <Skeleton className="h-9 w-40 bg-neutral-900" />
            ) : (
              <select
                value={selectedRepoId}
                onChange={(e) => setSelectedRepoId(e.target.value)}
                className="bg-neutral-950 border border-neutral-850 hover:border-neutral-700 text-zinc-350 px-3 py-1.5 text-xs rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-white/20 select-none"
              >
                {repositories.map((repo) => (
                  <option key={repo.id} value={repo.id}>
                    {repo.owner}/{repo.repository_name}
                  </option>
                ))}
              </select>
            )}

            {report && !isGenerating && (
              <Button
                onClick={handleGenerate}
                variant="outline"
                disabled={!isPrereqsReady}
                className="border-neutral-800 hover:bg-neutral-900 hover:border-neutral-700 text-zinc-355 hover:text-white text-xs h-9 px-3 rounded-lg transition-all active:scale-[0.98] flex items-center gap-1.5 disabled:opacity-50"
              >
                <RotateCw className="size-3.5" />
                <span>Regenerate</span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Main Switcher */}
      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-28 w-full bg-neutral-900/50 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-72 bg-neutral-900/50 rounded-2xl" />
            <Skeleton className="h-72 bg-neutral-900/50 rounded-2xl" />
          </div>
        </div>
      ) : repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={BookOpen}
            title="No repositories connected"
            description="Link and scan a repository first to generate local onboarding guides."
            actionLabel="Connect repository"
            onAction={() => {}}
          />
        </div>
      ) : !isPrereqsReady ? (
        /* Scans or Architecture Maps Missing */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="size-5 text-yellow-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Diagnostics & Map Required</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                To compile developer onboarding roadmaps, you must first execute a codebase scan and compile the architecture map.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href={activeRepo ? `/dashboard/repositories/${activeRepo.id}` : "/dashboard/repositories"} className="flex-1">
                <Button className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md">
                  Run Scan
                </Button>
              </Link>
              <Link href="/dashboard/architecture" className="flex-1">
                <Button variant="outline" className="border-neutral-800 hover:bg-neutral-900 text-zinc-300 text-xs font-semibold h-9 w-full rounded-lg transition-all">
                  Compile Map
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : isGenerating ? (
        /* ONNX Pipeline progress state */
        <div className="max-w-md mx-auto py-12 select-none text-center">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <Loader2 className="size-5 text-blue-400 animate-spin" />
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">Extracting Local Embeddings</h3>
              <p className="text-[11px] text-zinc-450 leading-relaxed max-w-xs mx-auto min-h-[32px]">
                {progress.status || "Loading browser-local Wasm NLP models..."}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="h-1.5 w-full bg-neutral-900 border border-neutral-850 rounded-full overflow-hidden relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-teal-400 transition-all duration-300"
                  style={{ width: `${progress.progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-mono text-zinc-500 uppercase tracking-wider mt-1">
                <span>ONNX Pipeline</span>
                <span>{progress.progress}%</span>
              </div>
            </div>

            <div className="bg-neutral-900/30 border border-neutral-900 rounded-xl p-3 text-left flex items-start gap-2.5">
              <Info className="size-4 text-zinc-500 shrink-0 mt-0.5" />
              <p className="text-[9px] text-zinc-500 leading-normal font-mono uppercase">
                Privacy Assurance: Embeddings are calculated inside your browser container. No source files are shared or uploaded.
              </p>
            </div>
          </Card>
        </div>
      ) : !report ? (
        /* Prerequisites met, but roadmap needs compilation */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-550 flex items-center justify-center mx-auto">
              <Cpu className="size-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Generate Codebase Onboarding Guide</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                Analyze modules, dependencies, and file configurations locally using browser-based NLP models to generate developer onboarding tracks.
              </p>
            </div>
            <Button
              onClick={handleGenerate}
              className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98]"
            >
              Start Local Analysis
            </Button>
          </Card>
        </div>
      ) : (
        /* Render Roadmap details */
        <div className="space-y-6">
          {pipelineError && (
            <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>{pipelineError}</span>
            </div>
          )}
          <IntelligenceDashboard report={report} />
        </div>
      )}
    </div>
  );
}
