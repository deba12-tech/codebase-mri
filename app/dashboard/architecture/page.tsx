"use client";

import React, { useState, useEffect } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import { useArchitecture } from "@/features/architecture/hooks/use-architecture";
import { ArchitectureCanvas } from "@/features/architecture/components/architecture-canvas";
import { Repository } from "@/features/repositories/types";
import { ArchitectureNode } from "@/features/architecture/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { Layers, Network, RotateCw, AlertTriangle, FileCode, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function ArchitecturePage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const {
    map,
    isLoading: mapLoading,
    isGenerating,
    error: mapError,
    generateMap,
  } = useArchitecture(selectedRepoId);

  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);

  // Load repositories on mount
  useEffect(() => {
    async function loadRepos() {
      setReposLoading(true);
      const res = await getRepositoriesAction();
      if (res.success && res.repositories && res.repositories.length > 0) {
        setRepositories(res.repositories);
        // Default to the first repository
        setSelectedRepoId(res.repositories[0].id);
      }
      setReposLoading(false);
    }
    loadRepos();
  }, []);

  // Reset selected node when repository changes
  useEffect(() => {
    setSelectedNode(null);
  }, [selectedRepoId]);

  const activeRepo = repositories.find((r) => r.id === selectedRepoId);

  const handleGenerate = async () => {
    if (!selectedRepoId) return;
    const res = await generateMap();
    if (!res.success) {
      alert(res.error ?? "Failed to compile architecture map.");
    }
  };

  const renderImportanceDots = (val: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`size-1.5 rounded-full ${i <= val ? "bg-white" : "bg-neutral-800"}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Network className="size-6 text-zinc-400" />
            Architecture MRI
          </h1>
          <p className="text-zinc-550 text-xs mt-1">
            Deterministic modular mapping, layering diagnostics, and system decoupling analysis.
          </p>
        </div>

        {/* Repository Selector */}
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

          {map && !isGenerating && (
            <Button
              onClick={handleGenerate}
              variant="outline"
              className="border-neutral-800 hover:bg-neutral-900 hover:border-neutral-700 text-zinc-350 hover:text-white text-xs h-9 px-3 rounded-lg transition-all active:scale-[0.98] flex items-center gap-1.5"
            >
              <RotateCw className="size-3.5" />
              <span>Recompile</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main Switcher */}
      {reposLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-[400px] w-full bg-neutral-900/50 rounded-2xl" />
        </div>
      ) : repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={Layers}
            title="No repositories connected"
            description="Import and scan a GitHub repository first to view its software architecture dependency map."
            actionLabel="Connect repository"
            onAction={() => {}}
          />
        </div>
      ) : activeRepo && activeRepo.status === "pending" ? (
        /* Repo exists but has never been scanned */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="size-5 text-yellow-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Scan Required</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                This repository has not been scanned yet. Please run the scanner engine to parse codebase tree files.
              </p>
            </div>
            <Link href={`/dashboard/repositories/${activeRepo.id}`} className="block">
              <Button className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98]">
                Go to Scanner
              </Button>
            </Link>
          </Card>
        </div>
      ) : mapLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-[400px] w-full bg-neutral-900/50 rounded-2xl" />
        </div>
      ) : isGenerating ? (
        /* Generating state loader */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <RotateCw className="size-5 text-blue-400 animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Compiling Architecture Map</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                Determining codebase boundaries, layering rules, and system couplings from file trees...
              </p>
            </div>
          </Card>
        </div>
      ) : !map ? (
        /* Scanned, but no architecture map generated yet */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <Network className="size-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Compile Map</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                Build the interactive dependency layering graph for this codebase.
              </p>
            </div>
            <Button
              onClick={handleGenerate}
              className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98]"
            >
              Compile Map
            </Button>
          </Card>
        </div>
      ) : (
        /* Loaded Architecture Map Dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Interactive Graph Canvas (3/4 width) */}
          <div className="lg:col-span-3 space-y-4">
            {mapError && (
              <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
                <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                <span>{mapError}</span>
              </div>
            )}
            <ArchitectureCanvas
              nodes={map.nodes}
              edges={map.edges}
              selectedNodeId={selectedNode?.id || null}
              onSelectNode={setSelectedNode}
            />
          </div>

          {/* Inspector Panel (1/4 width) */}
          <div className="space-y-4 select-none">
            <h2 className="text-[10px] font-mono uppercase tracking-wider text-zinc-550">
              Module Inspector
            </h2>
            <Card className="glass-panel border-white/5 bg-neutral-950/40 p-5 rounded-2xl min-h-[480px] flex flex-col justify-between">
              {selectedNode ? (
                <div className="space-y-6">
                  {/* Title & Type */}
                  <div className="space-y-2.5 border-b border-neutral-900 pb-4">
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-neutral-900 border border-neutral-850 rounded text-zinc-450">
                      {selectedNode.type}
                    </span>
                    <h3 className="text-sm font-bold text-white tracking-tight mt-1 truncate" title={selectedNode.name}>
                      {selectedNode.name}
                    </h3>
                    <p className="text-[9px] text-zinc-500 font-mono capitalize">
                      Layer: {selectedNode.layer}
                    </p>
                  </div>

                  {/* Metadata fields */}
                  <div className="space-y-4 text-[10px] font-mono">
                    {selectedNode.path && (
                      <div className="space-y-1">
                        <span className="text-zinc-550 uppercase">Local Path</span>
                        <p className="text-zinc-350 break-all leading-normal">
                          {selectedNode.path}
                        </p>
                      </div>
                    )}
                    {selectedNode.fileCount > 0 && (
                      <div className="flex justify-between items-center py-1">
                        <span className="text-zinc-550 uppercase">Files Count</span>
                        <span className="text-white font-bold">{selectedNode.fileCount}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-1">
                      <span className="text-zinc-550 uppercase">Coupling Index</span>
                      <span>{renderImportanceDots(selectedNode.importance)}</span>
                    </div>
                  </div>

                  {/* Logic description helper */}
                  <div className="bg-neutral-900/30 border border-neutral-900 rounded-xl p-3 space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase flex items-center gap-1">
                      <FileCode className="size-3" />
                      <span>Diagnostics</span>
                    </span>
                    <p className="text-[10px] text-zinc-450 leading-relaxed">
                      {selectedNode.layer === "frontend"
                        ? "Frontend module encapsulating views, styles, hooks, or components."
                        : selectedNode.layer === "backend"
                        ? "Backend controller or route handler mediating server logic."
                        : selectedNode.layer === "database"
                        ? "Database schema layout, migrations, or ORM models."
                        : selectedNode.layer === "utilities"
                        ? "Global utilities containing static helper modules."
                        : "Third-party external driver or package dependency."}
                    </p>
                  </div>
                </div>
              ) : (
                /* Node inspection placeholder */
                <div className="flex-1 flex flex-col justify-center items-center text-center p-4">
                  <Network className="size-6 text-zinc-700 mb-3" />
                  <p className="text-[10px] text-zinc-500 max-w-xs leading-relaxed font-mono">
                    Select any node on the architecture map canvas to inspect dependency layer couplings, files directories paths, and coupling index statistics.
                  </p>
                </div>
              )}

              {/* Integrity status check */}
              <div className="border-t border-neutral-900 pt-4 flex items-center justify-between text-[9px] font-mono text-zinc-600">
                <span className="uppercase">Map Status</span>
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle className="size-3" />
                  Active
                </span>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
