"use client";

import React, { useState, useEffect } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import { getLatestScanAction } from "@/features/scanner/actions";
import { getArchitectureMapAction } from "@/features/architecture/actions";
import { getIntelligenceReportAction } from "@/features/intelligence/actions";
import { getHealthReportAction } from "@/features/health/actions";
import { Repository } from "@/features/repositories/types";
import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { IntelligenceReport } from "@/features/intelligence/types";
import { HealthReport } from "@/features/health/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import {
  Cpu,
  Wrench,
  FolderGit,
  Star,
  GitBranch,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

interface TimelineStep {
  label: string;
  stage: string;
  progress: number;
}

const TIMELINE_STEPS: TimelineStep[] = [
  { label: "Connecting", stage: "connecting", progress: 15 },
  { label: "Scanning Codebase", stage: "scanning", progress: 35 },
  { label: "Mapping Architecture Layers", stage: "mapping", progress: 60 },
  { label: "Generating AI Intelligence", stage: "intelligence", progress: 80 },
  { label: "Calculating Software Health Rating", stage: "health", progress: 95 },
  { label: "Ready & Diagnostic Compiled", stage: "ready", progress: 100 },
];

export default function DashboardPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [reposError, setReposError] = useState<string | null>(null);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const [repoDetails, setRepoDetails] = useState<Repository | null>(null);
  const [scanData, setScanData] = useState<ScanResult | null>(null);
  const [archMap, setArchMap] = useState<ArchitectureMap | null>(null);
  const [intelReport, setIntelReport] = useState<IntelligenceReport | null>(null);
  const [healthReport, setHealthReport] = useState<HealthReport | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(false);

  const [timelineActive, setTimelineActive] = useState(false);
  const [timelineIndex, setTimelineIndex] = useState(0);

  // Load repositories on mount
  useEffect(() => {
    async function loadRepos() {
      setReposLoading(true);
      setReposError(null);
      const res = await getRepositoriesAction();

      if (!res.success) {
        setReposError(res.error ?? "Database connection failed.");
        setReposLoading(false);
        return;
      }

      const repos = res.repositories ?? [];
      setRepositories(repos);

      if (repos.length > 0) {
        let savedRepo = "";
        if (typeof window !== "undefined") {
          savedRepo = window.localStorage.getItem("mri-active-repo") || "";
        }
        const exists = repos.some((r) => r.id === savedRepo);
        setSelectedRepoId(exists ? savedRepo : repos[0].id);
      }

      setReposLoading(false);
    }
    loadRepos();

    const handleRepoChanged = () => {
      if (typeof window !== "undefined") {
        const savedRepo = window.localStorage.getItem("mri-active-repo") || "";
        setSelectedRepoId(savedRepo);
      }
    };
    window.addEventListener("mri-active-repo-changed", handleRepoChanged);
    return () => window.removeEventListener("mri-active-repo-changed", handleRepoChanged);
  }, []);

  // Fetch sub-data on selectedRepoId change
  useEffect(() => {
    if (!selectedRepoId) return;

    if (typeof window !== "undefined") {
      window.localStorage.setItem("mri-active-repo", selectedRepoId);
    }

    async function loadMetrics() {
      setMetricsLoading(true);

      const [repoRes, scanRes, mapRes, intelRes, healthRes] = await Promise.all([
        getRepositoriesAction(),
        getLatestScanAction(selectedRepoId),
        getArchitectureMapAction(selectedRepoId),
        getIntelligenceReportAction(selectedRepoId),
        getHealthReportAction(selectedRepoId),
      ]);

      if (repoRes.success && repoRes.repositories) {
        const r = repoRes.repositories.find((x) => x.id === selectedRepoId);
        setRepoDetails(r || null);
      }
      setScanData(scanRes.success && scanRes.scan ? scanRes.scan : null);
      setArchMap(mapRes.success && mapRes.map ? mapRes.map : null);
      setIntelReport(intelRes.success && intelRes.report ? intelRes.report : null);
      setHealthReport(healthRes.success && healthRes.report ? healthRes.report : null);

      setMetricsLoading(false);
    }

    loadMetrics();
  }, [selectedRepoId]);

  const triggerSimulationTimeline = () => {
    setTimelineActive(true);
    setTimelineIndex(0);

    const stepIntervals = [1000, 1200, 1200, 1200, 1000, 800];
    let currentIndex = 0;

    const runStep = () => {
      if (currentIndex < TIMELINE_STEPS.length - 1) {
        currentIndex++;
        setTimelineIndex(currentIndex);
        setTimeout(runStep, stepIntervals[currentIndex]);
      } else {
        setTimeout(() => {
          setTimelineActive(false);
        }, 1000);
      }
    };

    setTimeout(runStep, stepIntervals[0]);
  };

  const getHealthStatus = (score: number | undefined) => {
    if (score === undefined) return { text: "Unknown", color: "text-zinc-500", bg: "bg-neutral-900 border-neutral-850" };
    if (score >= 90) return { text: "Excellent", color: "text-emerald-400", bg: "bg-emerald-950/20 border-emerald-900/40" };
    if (score >= 70) return { text: "Good", color: "text-blue-400", bg: "bg-blue-950/20 border-blue-900/40" };
    if (score >= 50) return { text: "Needs Attention", color: "text-yellow-450", bg: "bg-yellow-950/20 border-yellow-900/40" };
    return { text: "Critical", color: "text-red-400", bg: "bg-red-950/20 border-red-900/40" };
  };

  const healthStatus = getHealthStatus(healthReport?.overall_score);
  const isPrereqsReady = !!scanData && scanData.scan_status === "completed" && !!archMap;
  const isLoading = reposLoading || metricsLoading;

  return (
    <div className="space-y-6">

      {/* Top Header Deck */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="size-6 text-zinc-400" />
            Command Center
          </h1>
          <p className="text-zinc-555 text-xs">
            Unified software intelligence deck detailing repository identity, health score, and module coupling.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {reposLoading ? (
            <Skeleton className="h-9 w-40 bg-neutral-900" />
          ) : repositories.length > 0 ? (
            <select
              value={selectedRepoId}
              onChange={(e) => setSelectedRepoId(e.target.value)}
              className="bg-neutral-950 border border-neutral-850 hover:border-neutral-700 text-zinc-300 px-3 py-1.5 text-xs rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-white/20 select-none"
            >
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.owner}/{repo.repository_name}
                </option>
              ))}
            </select>
          ) : null}

          {isPrereqsReady && !timelineActive && (
            <Button
              onClick={triggerSimulationTimeline}
              className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 px-4 rounded-lg shadow-md transition-all active:scale-[0.98] flex items-center gap-1.5"
            >
              <Zap className="size-3.5 fill-neutral-950" />
              <span>Simulate Scan Timeline</span>
            </Button>
          )}
        </div>
      </div>

      {/* Database configuration error */}
      {reposError && (
        <div className="border border-red-900/50 bg-red-950/20 rounded-xl p-5 flex items-start gap-4">
          <AlertCircle className="size-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-red-300">Database Configuration Error</h3>
            <p className="text-xs text-red-400/80 leading-relaxed font-mono">{reposError}</p>
            <div className="text-[10px] text-zinc-500 space-y-1 mt-3 leading-relaxed">
              <p>Verify the following in <code className="bg-neutral-900 px-1 rounded">.env.local</code>:</p>
              <p className="font-mono">NEXT_PUBLIC_SUPABASE_URL=https://&lt;project-ref&gt;.supabase.co</p>
              <p className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ…</p>
              <p className="mt-2">Then ensure all database migrations have been applied via the Supabase SQL Editor.</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Switcher Viewport */}
      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-28 w-full bg-neutral-900/50 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-72 bg-neutral-900/50 rounded-2xl" />
            <Skeleton className="h-72 bg-neutral-900/50 rounded-2xl" />
          </div>
        </div>
      ) : !reposError && repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={FolderGit}
            title="No repositories linked"
            description="Import a GitHub repository to compile your Command Center."
            actionLabel="Import Repository"
            onAction={() => {}}
          />
        </div>
      ) : timelineActive ? (
        <div className="max-w-md mx-auto py-12 select-none text-center">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <Loader2 className="size-5 text-blue-400 animate-spin" />
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">MRI Ingestion In Progress</h3>
              <p className="text-[10px] text-zinc-500 font-mono">
                Ingesting {repoDetails?.owner}/{repoDetails?.repository_name}
              </p>
            </div>

            <div className="text-left space-y-3 font-mono text-[10px] max-w-xs mx-auto">
              {TIMELINE_STEPS.map((step, idx) => {
                const isCompleted = idx < timelineIndex;
                const isActive = idx === timelineIndex;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div
                      className={`size-2.5 rounded-full border transition-all ${
                        isCompleted
                          ? "bg-emerald-500 border-emerald-500"
                          : isActive
                          ? "bg-blue-500 border-blue-500 animate-ping"
                          : "bg-neutral-950 border-neutral-800"
                      }`}
                    />
                    <span className={isCompleted ? "text-zinc-400 line-through" : isActive ? "text-white font-bold" : "text-zinc-650"}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1">
              <div className="h-1.5 w-full bg-neutral-900 border border-neutral-850 rounded-full overflow-hidden relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-teal-400 transition-all duration-300"
                  style={{ width: `${TIMELINE_STEPS[timelineIndex].progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-mono text-zinc-550 uppercase tracking-wider mt-1">
                <span>Ingestion Pipeline</span>
                <span>{TIMELINE_STEPS[timelineIndex].progress}%</span>
              </div>
            </div>
          </Card>
        </div>
      ) : !reposError && !isPrereqsReady && repositories.length > 0 ? (
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="size-5 text-yellow-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Diagnostics & Map Required</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                To populate the unified Command Center, execute a codebase scan and compile the architecture map.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href={repoDetails ? `/dashboard/repositories/${repoDetails.id}` : "/dashboard/repositories"} className="flex-1">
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
      ) : !reposError && isPrereqsReady ? (
        /* Unified Command Center Dashboard Layout */
        <div className="space-y-6 select-none animate-in fade-in duration-300">

          {/* Identity & Metadata Panel */}
          {repoDetails && (
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <FolderGit className="size-5 text-zinc-400" />
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    {repoDetails.owner}/{repoDetails.repository_name}
                  </h2>
                  <span className="text-[9px] font-mono text-zinc-500 bg-neutral-900 border border-neutral-850 px-1.5 py-0.5 rounded uppercase tracking-wider">
                    {repoDetails.default_branch}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
                  {repoDetails.description || "No description provided."}
                </p>
                <div className="flex items-center gap-3 pt-1 text-[10px] text-zinc-550 font-mono">
                  <span className="flex items-center gap-1">
                    <Star className="size-3 text-zinc-650" />
                    {repoDetails.stars.toLocaleString()} stars
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <GitBranch className="size-3 text-zinc-650" />
                    {repoDetails.forks.toLocaleString()} forks
                  </span>
                  <span>•</span>
                  <span>License: {repoDetails.license || "MIT"}</span>
                  <span>•</span>
                  <span className="text-zinc-400">Primary: {repoDetails.language}</span>
                </div>
              </div>

              <div className="flex gap-2 shrink-0">
                <a
                  href={repoDetails.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-neutral-950 border border-neutral-850 text-zinc-300 hover:text-white px-3 py-2 text-xs font-mono uppercase rounded-lg transition-all"
                >
                  Inspect Repo
                </a>
              </div>
            </Card>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Health Score */}
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between items-center text-center">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Health MRI Rating
              </span>
              <div className="relative size-24 my-3 flex items-center justify-center">
                <svg className="size-full -rotate-90">
                  <circle cx="48" cy="48" r="40" className="stroke-neutral-950 fill-none" strokeWidth="6" />
                  <circle
                    cx="48" cy="48" r="40"
                    className={`fill-none stroke-current ${healthStatus.color}`}
                    strokeWidth="6"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * (healthReport?.overall_score || 0)) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-bold font-mono text-white">
                    {healthReport ? healthReport.overall_score : "--"}
                  </span>
                </div>
              </div>
              <div className={`text-[9px] font-mono font-bold uppercase ${healthStatus.color}`}>
                {healthStatus.text}
              </div>
            </Card>

            {/* Architecture Score */}
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between items-center text-center">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Layer Boundaries
              </span>
              <div className="relative size-24 my-3 flex items-center justify-center">
                <svg className="size-full -rotate-90">
                  <circle cx="48" cy="48" r="40" className="stroke-neutral-950 fill-none" strokeWidth="6" />
                  <circle
                    cx="48" cy="48" r="40"
                    className="fill-none stroke-blue-500"
                    strokeWidth="6"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * (healthReport?.architecture_score || 0)) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-bold font-mono text-white">
                    {healthReport ? healthReport.architecture_score : "--"}
                  </span>
                </div>
              </div>
              <div className="text-[9px] font-mono text-zinc-550 uppercase">
                {archMap ? `${archMap.nodes.length} Modules / ${archMap.edges.length} Edges` : "--"}
              </div>
            </Card>

            {/* Intelligence status */}
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between items-center text-center">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                AI Onboarding Roadmap
              </span>
              <div className="p-3.5 bg-neutral-950/60 border border-neutral-900 rounded-2xl text-blue-400 my-4 shrink-0">
                <Cpu className="size-6 animate-pulse" />
              </div>
              <div className="text-[9px] font-mono text-zinc-350 uppercase">
                {intelReport ? "Roadmap Compiled" : "Awaiting Generation"}
              </div>
            </Card>

            {/* Complexity Rating */}
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between items-center text-center">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Complexity Rating
              </span>
              <div className="relative size-24 my-3 flex items-center justify-center">
                <svg className="size-full -rotate-90">
                  <circle cx="48" cy="48" r="40" className="stroke-neutral-950 fill-none" strokeWidth="6" />
                  <circle
                    cx="48" cy="48" r="40"
                    className="fill-none stroke-indigo-500"
                    strokeWidth="6"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * (healthReport?.complexity_score || 0)) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-bold font-mono text-white">
                    {healthReport ? healthReport.complexity_score : "--"}
                  </span>
                </div>
              </div>
              <div className="text-[9px] font-mono text-zinc-550 uppercase">
                {scanData ? `${scanData.total_files} Total Files` : "--"}
              </div>
            </Card>
          </div>

          {/* Unified Summary & Recommendations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div className="lg:col-span-2 space-y-6">

              {intelReport && (
                <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-3.5">
                  <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                    <Cpu className="size-4 text-zinc-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      AI Codebase Insight Summary
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {intelReport.summary.purpose}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {intelReport.summary.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 bg-neutral-950 border border-neutral-850 text-zinc-450 text-[9px] font-mono rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </Card>
              )}

              {healthReport && (
                <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                    <AlertTriangle className="size-4 text-zinc-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Top Diagnostic Findings
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {healthReport.findings.slice(0, 3).map((finding, idx) => (
                      <div
                        key={idx}
                        className="bg-neutral-950/20 border border-neutral-900 p-3.5 rounded-xl flex justify-between items-start gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[8px] font-mono border uppercase tracking-wider ${
                                finding.severity === "high"
                                  ? "bg-red-950/40 border-red-900/40 text-red-400"
                                  : "bg-yellow-950/40 border-yellow-900/40 text-yellow-400"
                              }`}
                            >
                              {finding.severity}
                            </span>
                            <h4 className="text-xs font-bold text-white font-mono">{finding.title}</h4>
                          </div>
                          <p className="text-[11px] text-zinc-450 leading-relaxed">{finding.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                <Wrench className="size-4 text-zinc-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Recommended Remedies
                </h3>
              </div>

              <div className="space-y-4 text-xs leading-relaxed">
                {healthReport?.recommendations.slice(0, 3).map((rec, idx) => (
                  <div
                    key={idx}
                    className="bg-neutral-950/20 border border-neutral-900 p-3 rounded-xl flex gap-3 items-start"
                  >
                    <div className="p-1 bg-neutral-900 border border-neutral-850 rounded text-zinc-450 shrink-0 font-mono text-[9px] font-bold select-none">
                      0{idx + 1}
                    </div>
                    <div className="space-y-1">
                      <p className="text-zinc-300 font-medium">{rec}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
