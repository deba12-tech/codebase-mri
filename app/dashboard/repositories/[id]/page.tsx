"use client";

import React, { use, useState, useEffect } from "react";
import { useScanner } from "@/features/scanner/hooks/use-scanner";
import { getRepositoryDetailsAction } from "@/features/scanner/actions";
import { ScanProgress } from "@/features/scanner/components/scan-progress";
import { StackOverview } from "@/features/scanner/components/stack-overview";
import { RepositoryDna } from "@/features/scanner/components/repository-dna";
import { FileStructure } from "@/features/scanner/components/file-structure";
import { Repository } from "@/features/repositories/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Play, RotateCw, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface RepositoryOverviewPageProps {
  params: Promise<{ id: string }>;
}

export default function RepositoryOverviewPage({ params }: RepositoryOverviewPageProps) {
  const { id } = use(params);
  const [repo, setRepo] = useState<Repository | null>(null);
  const [repoLoading, setRepoLoading] = useState(true);
  const [repoError, setRepoError] = useState<string | null>(null);

  const {
    scan,
    isLoading: scanLoading,
    isScanning,
    progressState,
    startScan,
  } = useScanner(id);

  // Fetch Repository basic info
  useEffect(() => {
    async function loadRepo() {
      setRepoLoading(true);
      const res = await getRepositoryDetailsAction(id);
      if (res.success && res.repository) {
        setRepo(res.repository as Repository);
        setRepoError(null);
      } else {
        setRepoError(res.error ?? "Failed to load repository details.");
      }
      setRepoLoading(false);
    }
    loadRepo();
  }, [id]);

  const isLoading = repoLoading || scanLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 select-none">
        {/* Loading Header */}
        <div className="flex justify-between items-center pb-6 border-b border-neutral-900 mb-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-56 bg-neutral-900" />
            <Skeleton className="h-4 w-72 bg-neutral-900" />
          </div>
          <Skeleton className="h-9 w-28 bg-neutral-900" />
        </div>

        {/* Loading Skeletons */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full bg-neutral-900/50 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-96 lg:col-span-2 bg-neutral-900/50 rounded-2xl" />
            <Skeleton className="h-96 bg-neutral-900/50 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (repoError || !repo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6 select-none">
        <div className="p-3 bg-red-950/40 border border-red-900/40 rounded-2xl text-red-400 mb-4">
          <AlertTriangle className="size-6" />
        </div>
        <h3 className="text-sm font-bold text-white">Failed to load repository</h3>
        <p className="text-xs text-zinc-500 max-w-xs mt-1.5 leading-relaxed">
          {repoError || "The requested repository connection could not be found."}
        </p>
        <Link href="/dashboard/repositories" className="mt-5">
          <Button variant="outline" className="text-xs gap-1.5 h-9 px-4 rounded-lg border-neutral-800 hover:bg-neutral-900 text-zinc-300">
            <ArrowLeft className="size-3.5" />
            Back to Repositories
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 mb-6 select-none">
        <div className="space-y-1">
          <Link
            href="/dashboard/repositories"
            className="inline-flex items-center gap-1.5 text-[10px] text-zinc-550 hover:text-zinc-300 font-mono uppercase tracking-wider transition-all mb-1"
          >
            <ArrowLeft className="size-3" />
            <span>Repositories</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              {repo.repository_name}
            </h1>
            <span className="text-[10px] font-mono text-zinc-500 bg-neutral-900 border border-neutral-850 px-1.5 py-0.5 rounded uppercase tracking-wider">
              {repo.default_branch}
            </span>
          </div>
          <p className="text-zinc-500 text-xs mt-1 max-w-2xl">
            {repo.description || "No codebase description provided."}
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex gap-3 shrink-0">
          <a
            href={repo.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-neutral-900 border border-neutral-850 text-zinc-300 hover:text-white px-3.5 text-xs h-9 rounded-lg transition-all active:scale-[0.98]"
          >
            <svg className="size-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            <span>GitHub</span>
          </a>

          {scan && !isScanning && (
            <Button
              onClick={startScan}
              variant="outline"
              className="border-neutral-800 hover:bg-neutral-900 hover:border-neutral-700 text-zinc-350 hover:text-white text-xs h-9 px-3.5 rounded-lg transition-all active:scale-[0.98] flex items-center gap-1.5"
            >
              <RotateCw className="size-3.5" />
              <span>Rescan</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main View Router */}
      {isScanning ? (
        <div className="py-12 flex justify-center items-center">
          <ScanProgress progressState={progressState} />
        </div>
      ) : !scan ? (
        /* Not Scanned Empty State */
        <div className="max-w-md mx-auto py-12 select-none text-center">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <Play className="size-5 fill-zinc-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Repository Not Scanned</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                Scan this repository to extract files distribution, dependencies, package structures, and tech stacks.
              </p>
            </div>
            <Button
              onClick={startScan}
              className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-1.5"
            >
              <Play className="size-3.5 fill-neutral-950" />
              <span>Run Codebase Scan</span>
            </Button>
          </Card>
        </div>
      ) : (
        /* Completed Scan Dashboard Layout */
        <div className="space-y-6">
          {/* Tech Stack cards */}
          <StackOverview scan={scan} />

          {/* DNA stats and stacked bar */}
          <RepositoryDna scan={scan} />

          {/* Directory Tree Browser */}
          <FileStructure tree={scan.file_tree} />
        </div>
      )}
    </div>
  );
}
