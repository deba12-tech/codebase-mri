"use client";

import React, { useState, useEffect } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import { getArchitectureMapAction, generateArchitectureMapAction } from "@/features/architecture/actions";
import { ArchitectureCanvas } from "@/features/architecture/components/architecture-canvas";
import { Repository } from "@/features/repositories/types";
import { ArchitectureNode, ArchitectureMap } from "@/features/architecture/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import {
  GitMerge,
  Network,
  RotateCw,
  FileCode,
  CheckCircle,
  Layers,
  Terminal,
  Database,
  Shield,
  Cpu,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

export default function DependencyGraphPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const [map, setMap] = useState<ArchitectureMap | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);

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

  // Load architecture map when repo changes
  useEffect(() => {
    if (!selectedRepoId) return;
    setSelectedNode(null);
    setMapError(null);

    async function loadMap() {
      setMapLoading(true);
      const res = await getArchitectureMapAction(selectedRepoId);
      if (res.success) {
        setMap(res.map ?? null);
      } else {
        setMapError(res.error ?? "Failed to load dependency map.");
      }
      setMapLoading(false);
    }
    loadMap();
  }, [selectedRepoId]);

  const handleGenerate = async () => {
    if (!selectedRepoId) return;
    setIsGenerating(true);
    setMapError(null);
    const res = await generateArchitectureMapAction(selectedRepoId);
    if (res.success && res.map) {
      setMap(res.map);
    } else {
      setMapError(res.error ?? "Failed to compile dependency graph.");
    }
    setIsGenerating(false);
  };

  const getLayerIcon = (layer: string) => {
    switch (layer) {
      case "frontend": return <Layers className="size-3.5 text-blue-400" />;
      case "backend": return <Terminal className="size-3.5 text-indigo-400" />;
      case "database": return <Database className="size-3.5 text-purple-400" />;
      case "utilities": return <Shield className="size-3.5 text-teal-400" />;
      case "external": return <Cpu className="size-3.5 text-orange-400" />;
      default: return <GitMerge className="size-3.5 text-zinc-400" />;
    }
  };

  const renderImportanceDots = (val: number) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`size-1.5 rounded-full ${i <= val ? "bg-white" : "bg-neutral-800"}`} />
      ))}
    </div>
  );

  const activeRepo = repositories.find((r) => r.id === selectedRepoId);
  const isLoading = reposLoading || mapLoading;

  // Compute graph statistics from the map
  const layerCounts = map
    ? map.nodes.reduce((acc: Record<string, number>, n) => {
        acc[n.layer] = (acc[n.layer] || 0) + 1;
        return acc;
      }, {})
    : {};

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <GitMerge className="size-6 text-zinc-400" />
            Dependency Graph
          </h1>
          <p className="text-zinc-500 text-xs mt-1">
            Interactive module dependency graph. Click nodes to inspect coupling, layers, and file paths.
          </p>
        </div>

        {/* Repository Selector & Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {reposLoading ? (
            <Skeleton className="h-9 w-40 bg-neutral-900" />
          ) : repositories.length > 0 ? (
            <select
              value={selectedRepoId}
              onChange={(e) => setSelectedRepoId(e.target.value)}
              className="bg-neutral-950 border border-neutral-850 hover:border-neutral-700 text-zinc-300 px-3 py-1.5 text-xs rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-white/20"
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
              disabled={isGenerating}
              className="border-neutral-800 hover:bg-neutral-900 hover:border-neutral-700 text-zinc-350 hover:text-white text-xs h-9 px-3 rounded-lg transition-all active:scale-[0.98] flex items-center gap-1.5"
            >
              <RotateCw className="size-3.5" />
              <span>Recompile</span>
            </Button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {mapError && (
        <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{mapError}</span>
        </div>
      )}

      {/* Main Switcher */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-[480px] w-full bg-neutral-900/50 rounded-2xl" />
        </div>
      ) : repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={GitMerge}
            title="No repositories linked"
            description="Import a GitHub repository and run a codebase scan first to build the dependency graph."
            actionLabel="Import repository"
            onAction={() => {}}
          />
        </div>
      ) : isGenerating ? (
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 flex items-center justify-center mx-auto">
              <RotateCw className="size-5 text-blue-400 animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Compiling Dependency Graph</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                Traversing file tree, resolving import chains, and mapping module coupling layers...
              </p>
            </div>
          </Card>
        </div>
      ) : !map ? (
        /* Scanned but no map generated yet */
        <div className="max-w-md mx-auto py-12 text-center select-none">
          <Card className="glass-panel border-white/5 bg-neutral-950/40 p-8 rounded-2xl space-y-6">
            <div className="size-12 rounded-2xl bg-neutral-900 border border-neutral-850 text-zinc-500 flex items-center justify-center mx-auto">
              <Network className="size-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white">Build Dependency Graph</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
                {activeRepo?.status === "pending"
                  ? "This repository has not been scanned yet. Run the scanner engine first."
                  : "Compile the dependency map to visualize module coupling, import chains, and architecture layers."}
              </p>
            </div>
            {activeRepo?.status === "pending" ? (
              <Link href={`/dashboard/repositories/${activeRepo.id}`} className="block">
                <Button className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98]">
                  Go to Scanner
                </Button>
              </Link>
            ) : (
              <Button
                onClick={handleGenerate}
                className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 w-full rounded-lg transition-all shadow-md active:scale-[0.98]"
              >
                Build Dependency Graph
              </Button>
            )}
          </Card>
        </div>
      ) : (
        /* Full Graph View */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Graph Canvas (3/4 width) */}
          <div className="lg:col-span-3 space-y-4">
            {/* Layer Legend */}
            <div className="flex flex-wrap gap-3">
              {Object.entries(layerCounts).map(([layer, count]) => (
                <div
                  key={layer}
                  className="flex items-center gap-2 bg-neutral-950/60 border border-neutral-900 px-2.5 py-1 rounded-lg text-[10px] font-mono"
                >
                  {getLayerIcon(layer)}
                  <span className="text-zinc-400 capitalize">{layer}</span>
                  <span className="text-zinc-600">({count})</span>
                </div>
              ))}
              <div className="flex items-center gap-2 bg-neutral-950/60 border border-neutral-900 px-2.5 py-1 rounded-lg text-[10px] font-mono">
                <span className="text-zinc-550">Edges:</span>
                <span className="text-zinc-400">{map.edges.length}</span>
              </div>
            </div>

            {/* React Flow Canvas */}
            <ArchitectureCanvas
              nodes={map.nodes}
              edges={map.edges}
              selectedNodeId={selectedNode?.id || null}
              onSelectNode={setSelectedNode}
            />

            <p className="text-[10px] text-zinc-650 font-mono text-center">
              Scroll to zoom · Drag to pan · Click node to inspect
            </p>
          </div>

          {/* Inspector Panel (1/4 width) */}
          <div className="space-y-4 select-none">
            <h2 className="text-[10px] font-mono uppercase tracking-wider text-zinc-550">
              Module Inspector
            </h2>
            <Card className="glass-panel border-white/5 bg-neutral-950/40 p-5 rounded-2xl min-h-[520px] flex flex-col justify-between">
              {selectedNode ? (
                <div className="space-y-5">
                  {/* Title & Layer */}
                  <div className="space-y-2 border-b border-neutral-900 pb-4">
                    <div className="flex items-center gap-2">
                      {getLayerIcon(selectedNode.layer)}
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-neutral-900 border border-neutral-850 rounded text-zinc-450 capitalize">
                        {selectedNode.layer}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white tracking-tight truncate" title={selectedNode.name}>
                      {selectedNode.name}
                    </h3>
                    <p className="text-[9px] text-zinc-550 font-mono capitalize">
                      Type: {selectedNode.type}
                    </p>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-3 text-[10px] font-mono">
                    {selectedNode.path && (
                      <div className="space-y-1">
                        <span className="text-zinc-600 uppercase text-[9px]">Local Path</span>
                        <p className="text-zinc-350 break-all leading-normal text-[10px]">
                          {selectedNode.path}
                        </p>
                      </div>
                    )}
                    {selectedNode.fileCount > 0 && (
                      <div className="flex justify-between items-center py-1 border-b border-neutral-900/60">
                        <span className="text-zinc-600 uppercase text-[9px]">Files</span>
                        <span className="text-white font-bold">{selectedNode.fileCount}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-1 border-b border-neutral-900/60">
                      <span className="text-zinc-600 uppercase text-[9px]">Coupling Index</span>
                      <span>{renderImportanceDots(selectedNode.importance)}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-zinc-600 uppercase text-[9px]">Inbound Edges</span>
                      <span className="text-zinc-300">
                        {map.edges.filter((e) => e.target === selectedNode.id).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-neutral-900/60">
                      <span className="text-zinc-600 uppercase text-[9px]">Outbound Edges</span>
                      <span className="text-zinc-300">
                        {map.edges.filter((e) => e.source === selectedNode.id).length}
                      </span>
                    </div>
                  </div>

                  {/* Layer Description */}
                  <div className="bg-neutral-900/30 border border-neutral-900 rounded-xl p-3 space-y-1.5">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase flex items-center gap-1">
                      <FileCode className="size-3" />
                      <span>Layer Context</span>
                    </span>
                    <p className="text-[10px] text-zinc-450 leading-relaxed">
                      {selectedNode.layer === "frontend"
                        ? "Frontend module: views, styles, hooks, or components layer."
                        : selectedNode.layer === "backend"
                        ? "Backend controller or route handler mediating server logic."
                        : selectedNode.layer === "database"
                        ? "Database schema, migrations, or ORM model definitions."
                        : selectedNode.layer === "utilities"
                        ? "Shared utility module: static helpers, constants, or formatters."
                        : "Third-party external driver or imported package dependency."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center items-center text-center p-4">
                  <Network className="size-6 text-zinc-700 mb-3" />
                  <p className="text-[10px] text-zinc-500 max-w-xs leading-relaxed font-mono">
                    Click any node in the dependency graph to inspect its layer, coupling index, inbound/outbound edges, and file path.
                  </p>
                </div>
              )}

              {/* Status Footer */}
              <div className="border-t border-neutral-900 pt-4 flex items-center justify-between text-[9px] font-mono text-zinc-600 mt-4">
                <span className="uppercase">Graph Status</span>
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle className="size-3" />
                  {map.nodes.length} Nodes / {map.edges.length} Edges
                </span>
              </div>
            </Card>

            {/* Graph Summary Card */}
            <Card className="glass-panel border-white/5 bg-neutral-950/40 p-4 rounded-2xl space-y-3">
              <h4 className="text-[10px] font-mono uppercase tracking-wider text-zinc-550">Layer Distribution</h4>
              {Object.entries(layerCounts).map(([layer, count]) => (
                <div key={layer} className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono">
                    <span className="text-zinc-500 capitalize">{layer}</span>
                    <span className="text-zinc-400">{count} modules</span>
                  </div>
                  <div className="h-1 bg-neutral-900 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-neutral-600"
                      style={{ width: `${(count / map.nodes.length) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
