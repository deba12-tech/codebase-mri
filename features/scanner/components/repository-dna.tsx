"use client";

import React from "react";
import { ScanResult } from "../types";
import { HardDrive, FileSpreadsheet, FolderOpen, GitCommit, FileWarning } from "lucide-react";
import { Card } from "@/components/ui/card";

interface RepositoryDnaProps {
  scan: ScanResult;
}

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const cleanIndex = Math.min(i, sizes.length - 1);
  return parseFloat((bytes / Math.pow(k, cleanIndex)).toFixed(dm)) + " " + sizes[cleanIndex];
}

export function RepositoryDna({ scan }: RepositoryDnaProps) {
  const stats = scan.statistics;
  
  // Calculate relative sizes for file extension stacked bar
  const totalBytes = Object.values(stats.extensions).reduce((a, b) => a + b, 0);
  
  const sortedExtensions = Object.entries(stats.extensions)
    .map(([ext, size]) => ({
      name: ext,
      size,
      pct: totalBytes > 0 ? (size / totalBytes) * 100 : 0,
    }))
    .sort((a, b) => b.size - a.size);

  // Top 5 extensions, other is sum of remainder
  const topExtensions = sortedExtensions.slice(0, 5);
  const remainderSum = sortedExtensions.slice(5).reduce((acc, curr) => acc + curr.size, 0);
  if (remainderSum > 0) {
    topExtensions.push({
      name: "Other",
      size: remainderSum,
      pct: totalBytes > 0 ? (remainderSum / totalBytes) * 100 : 0,
    });
  }

  const getExtColor = (name: string) => {
    const colors: Record<string, string> = {
      TypeScript: "bg-blue-500",
      JavaScript: "bg-yellow-500",
      Python: "bg-emerald-500",
      Go: "bg-cyan-500",
      Rust: "bg-orange-500",
      Java: "bg-red-500",
      PHP: "bg-purple-500",
      CSS: "bg-purple-400",
      HTML: "bg-orange-400",
      JSON: "bg-zinc-500",
      YAML: "bg-zinc-650",
      Markdown: "bg-zinc-700",
      Other: "bg-neutral-700",
    };
    return colors[name] || "bg-neutral-600";
  };

  return (
    <div className="space-y-5 select-none">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-4 space-y-3">
          <div className="flex justify-between items-center text-zinc-500">
            <span className="text-[9px] font-mono uppercase tracking-wider">Total Files</span>
            <FileSpreadsheet className="size-3.5" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-mono text-white">
              {stats.totalFiles.toLocaleString()}
            </h3>
            <p className="text-[9px] text-zinc-600 font-mono mt-1">Individual file blobs</p>
          </div>
        </Card>

        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-4 space-y-3">
          <div className="flex justify-between items-center text-zinc-500">
            <span className="text-[9px] font-mono uppercase tracking-wider">Directories</span>
            <FolderOpen className="size-3.5" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-mono text-white">
              {stats.totalDirectories.toLocaleString()}
            </h3>
            <p className="text-[9px] text-zinc-600 font-mono mt-1">Structure node paths</p>
          </div>
        </Card>

        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-4 space-y-3">
          <div className="flex justify-between items-center text-zinc-500">
            <span className="text-[9px] font-mono uppercase tracking-wider">Max Depth</span>
            <GitCommit className="size-3.5" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-mono text-white">{stats.maxDepth}</h3>
            <p className="text-[9px] text-zinc-600 font-mono mt-1">Folder hierarchy layers</p>
          </div>
        </Card>

        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-4 space-y-3">
          <div className="flex justify-between items-center text-zinc-500">
            <span className="text-[9px] font-mono uppercase tracking-wider">Lines of Code</span>
            <HardDrive className="size-3.5" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-mono text-white">
              ~{stats.linesOfCode.toLocaleString()}
            </h3>
            <p className="text-[9px] text-zinc-600 font-mono mt-1">Approximate code lines</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* DNA Composition (Extensions) */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <HardDrive className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Repository DNA Composition
            </h3>
          </div>

          {/* Stacked Percentage bar */}
          <div className="h-4 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden flex">
            {topExtensions.map((ext) => (
              <div
                key={ext.name}
                className={`${getExtColor(ext.name)} h-full first:rounded-l-full last:rounded-r-full transition-all`}
                style={{ width: `${ext.pct}%` }}
                title={`${ext.name}: ${ext.pct.toFixed(1)}%`}
              />
            ))}
          </div>

          {/* Extension details list */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {topExtensions.map((ext) => (
              <div key={ext.name} className="flex items-center gap-2 text-[10px] font-mono">
                <span className={`size-2 rounded-full ${getExtColor(ext.name)} shrink-0`} />
                <span className="text-zinc-300 truncate">{ext.name}</span>
                <span className="text-zinc-550 shrink-0">({ext.pct.toFixed(0)}%)</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Largest Files Checklist */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <FileWarning className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Largest Files
            </h3>
          </div>
          <div className="space-y-2.5 max-h-[175px] overflow-y-auto pr-1">
            {stats.largestFiles && stats.largestFiles.length > 0 ? (
              stats.largestFiles.map((file) => (
                <div
                  key={file.path}
                  className="flex justify-between items-center text-[10px] font-mono border-b border-neutral-950 pb-1.5 last:border-b-0 last:pb-0"
                >
                  <span className="text-zinc-300 truncate max-w-[200px]" title={file.path}>
                    {file.path.split("/").pop()}
                  </span>
                  <span className="text-zinc-550 shrink-0 font-medium">
                    {formatBytes(file.size)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-500 italic">No files scanned.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
