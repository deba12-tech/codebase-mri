"use client";

import React, { useState } from "react";
import { useRepositories } from "../hooks/use-repositories";
import { RepositoryCard } from "./repository-card";
import { ImportModal } from "./import-modal";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, FolderGit } from "lucide-react";

export function RepositoryList() {
  const {
    repositories,
    isLoading,
    refresh,
    deleteRepository,
    triggerAnalysis,
  } = useRepositories();

  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 select-none">
        {/* Loading Header */}
        <div className="flex justify-between items-center pb-6 border-b border-neutral-900 mb-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-48 bg-neutral-900" />
            <Skeleton className="h-4 w-72 bg-neutral-900" />
          </div>
          <Skeleton className="h-9 w-32 bg-neutral-900" />
        </div>

        {/* Loading Grid Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel border-white/5 bg-neutral-950/20 p-5 rounded-2xl space-y-6"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg bg-neutral-900" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3 w-16 bg-neutral-900" />
                  <Skeleton className="h-4 w-32 bg-neutral-900" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-full bg-neutral-900" />
                <Skeleton className="h-3.5 w-3/4 bg-neutral-900" />
              </div>
              <div className="flex justify-between pt-4 border-t border-neutral-900">
                <Skeleton className="h-3.5 w-24 bg-neutral-900" />
                <Skeleton className="h-3.5 w-16 bg-neutral-900" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 mb-6 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
            Repositories
          </h1>
          <p className="text-zinc-500 text-xs mt-1 max-w-2xl">
            Import, scan, and manage your linked codebases for analysis.
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 px-4 rounded-lg shadow-md transition-all active:scale-[0.98] flex items-center gap-1.5 shrink-0"
        >
          <Plus className="size-4 text-neutral-950" />
          <span>Connect Repository</span>
        </Button>
      </div>

      {/* Main List / Empty State Grid */}
      {repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={FolderGit}
            title="No repositories connected"
            description="Link your GitHub or GitLab workspace to enable automated scans, dependency tracking, and tech debt analysis."
            actionLabel="Connect your first repository"
            onAction={() => setIsModalOpen(true)}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {repositories.map((repo) => (
            <RepositoryCard
              key={repo.id}
              repository={repo}
              onDelete={deleteRepository}
              onAnalyze={triggerAnalysis}
            />
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      <ImportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refresh}
      />
    </div>
  );
}
