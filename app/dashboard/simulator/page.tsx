"use client";

import React, { useState, useEffect } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import { getLatestScanAction } from "@/features/scanner/actions";
import { getArchitectureMapAction } from "@/features/architecture/actions";
import { useSimulator } from "@/features/simulator/hooks/use-simulator";
import { ImpactDashboard } from "@/features/simulator/components/impact-dashboard";
import { Repository } from "@/features/repositories/types";
import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { SimulationType } from "@/features/simulator/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { AlertTriangle, Loader2, Info, Sliders } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ImpactSimulatorPage() {
  const router = useRouter();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const [scanData, setScanData] = useState<ScanResult | null>(null);
  const [archMapData, setArchMapData] = useState<ArchitectureMap | null>(null);
  const [preReqLoading, setPreReqLoading] = useState(false);

  const {
    currentReport,
    recentReports,
    isLoading: simulatorLoading,
    isSimulating,
    progressState,
    runSimulation,
  } = useSimulator(selectedRepoId);

  // Load repositories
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

  // Fetch scan and architecture map prerequisites when selectedRepoId changes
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

  const handleSimulate = async (targetNode: string, type: SimulationType) => {
    const res = await runSimulation(targetNode, type);
    if (!res.success) {
      alert(res.error ?? "Simulation run failed.");
    }
  };

  const activeRepo = repositories.find((r) => r.id === selectedRepoId);
  const isPrereqsReady = !!scanData && scanData.scan_status === "completed" && !!archMapData;
  const isLoading = reposLoading || preReqLoading || simulatorLoading;

  const getStageDescription = (stage: string) => {
    switch (stage) {
      case "traversing":
        return "Traversing architecture dependency branches...";
      case "analyzing":
        return "Analyzing coupling weights and transitive dependents...";
      case "saving":
        return "Calculating impact score and writing results...";
      default:
        return "Initializing simulator calculations...";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sliders className="size-6 text-zinc-400" />
            Impact Simulator
          </h1>
          <p className="text-zinc-555 text-xs mt-1">
            Simulate modifying, deleting, or replacing modules to trace affected upstream dependencies and files.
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
            icon={Sliders}
            title="No repositories connected"
            description="Link and scan a repository first to run impact simulations."
            actionLabel="Connect repository"
            onAction={() => router.push("/dashboard/repositories")}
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
                To run impact simulations, you must first execute a codebase scan and compile the architecture map.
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
      ) : isSimulating ? (
        /* Progress loader with stages */
        <div className="max-w-md mx-auto py-12 select-none text-center">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-550 flex items-center justify-center mx-auto">
              <Loader2 className="size-5 text-blue-400 animate-spin" />
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">Simulation Running</h3>
              <p className="text-[11px] text-zinc-450 leading-relaxed max-w-xs mx-auto min-h-[32px]">
                {getStageDescription(progressState.stage)}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="h-1.5 w-full bg-neutral-900 border border-neutral-850 rounded-full overflow-hidden relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-teal-400 transition-all duration-300"
                  style={{ width: `${progressState.progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-mono text-zinc-555 uppercase tracking-wider mt-1">
                <span>Graph Traversal</span>
                <span>{progressState.progress}%</span>
              </div>
            </div>

            <div className="bg-neutral-900/30 border border-neutral-900 rounded-xl p-3 text-left flex items-start gap-2.5">
              <Info className="size-4 text-zinc-550 shrink-0 mt-0.5" />
              <p className="text-[9px] text-zinc-500 leading-normal font-mono uppercase">
                Privacy Assurance: The simulation graph traversals compile locally and do not upload dependency branches or directories to external services.
              </p>
            </div>
          </Card>
        </div>
      ) : (
        /* Render Impact Dashboard */
        <div className="space-y-6">
          {progressState.error && (
            <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>{progressState.error}</span>
            </div>
          )}
          <ImpactDashboard
            map={archMapData}
            recentReports={recentReports}
            currentReport={currentReport}
            isSimulating={isSimulating}
            onSimulate={handleSimulate}
          />
        </div>
      )}
    </div>
  );
}
