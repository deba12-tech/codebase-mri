"use client";

import React from "react";
import { ScanResult } from "../types";
import { Code2, Cpu, Database, Package, Palette, Layers, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StackOverviewProps {
  scan: ScanResult;
}

export function StackOverview({ scan }: StackOverviewProps) {
  // Separate frameworks, styling, and databases if possible from the frameworks list
  // The scanner merges these, but we can look for specific keywords to group them
  const frameworks = scan.frameworks || [];
  
  const stylingKeywords = ["tailwind css", "sass", "styled components", "emotion", "postcss"];
  const dbKeywords = ["postgresql", "mysql", "mongodb", "redis", "sqlite", "supabase"];

  const styling = frameworks.filter((f) => stylingKeywords.includes(f.toLowerCase()));
  const databases = frameworks.filter((f) => dbKeywords.includes(f.toLowerCase()));
  const coreFrameworks = frameworks.filter(
    (f) => !stylingKeywords.includes(f.toLowerCase()) && !dbKeywords.includes(f.toLowerCase())
  );

  const getLanguageColor = (lang: string) => {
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
    };
    return colors[lang] || "bg-neutral-600";
  };

  const dependencyCount = Object.keys(scan.dependencies || {}).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 select-none">
      {/* Languages & Distribution */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Code2 className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Core Languages
            </h3>
          </div>
          <div className="space-y-3">
            {Object.entries(scan.languages).map(([lang, pct]) => (
              <div key={lang} className="space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-zinc-300 font-medium">{lang}</span>
                  <span className="text-zinc-500">{pct}%</span>
                </div>
                <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getLanguageColor(lang)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[9px] text-zinc-650 font-mono mt-6">
          Language distribution computed by recursive workspace files size.
        </p>
      </Card>

      {/* Frameworks & Libraries */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Cpu className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Detected Frameworks
            </h3>
          </div>
          {coreFrameworks.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {coreFrameworks.map((fw) => (
                <span
                  key={fw}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-900 border border-neutral-800 text-zinc-300 text-[10px] rounded-lg font-mono"
                >
                  <Layers className="size-3 text-zinc-500" />
                  {fw}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500 italic">No standard web frameworks detected.</p>
          )}
        </div>
        <p className="text-[9px] text-zinc-650 font-mono mt-6">
          Scanned from root manifest and packages lockfiles.
        </p>
      </Card>

      {/* Databases & Styles */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Database className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Database & Styles
            </h3>
          </div>
          <div className="space-y-4">
            {/* Databases */}
            <div className="space-y-2">
              <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider">
                Databases
              </span>
              <div className="flex flex-wrap gap-2">
                {databases.length > 0 ? (
                  databases.map((db) => (
                    <span
                      key={db}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-900/60 border border-neutral-850 text-zinc-300 text-[10px] rounded-lg font-mono"
                    >
                      <Database className="size-3 text-zinc-500" />
                      {db}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-zinc-650 italic">None detected</span>
                )}
              </div>
            </div>

            {/* Styling */}
            <div className="space-y-2">
              <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider">
                Styling Frameworks
              </span>
              <div className="flex flex-wrap gap-2">
                {styling.length > 0 ? (
                  styling.map((style) => (
                    <span
                      key={style}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-900/60 border border-neutral-850 text-zinc-300 text-[10px] rounded-lg font-mono"
                    >
                      <Palette className="size-3 text-zinc-500" />
                      {style}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-zinc-650 italic">None detected</span>
                )}
              </div>
            </div>
          </div>
        </div>
        <p className="text-[9px] text-zinc-650 font-mono mt-6">
          Identified from source imports and package config dependencies.
        </p>
      </Card>

      {/* Package manager and environment */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Package className="size-4 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Build Workspace
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[9px] text-zinc-500 font-mono uppercase">Package Manager</span>
              <div className="flex items-center gap-2 text-xs text-white font-mono mt-0.5">
                <Terminal className="size-4 text-zinc-450" />
                <span className="capitalize">{scan.package_manager || "Unknown"}</span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-zinc-500 font-mono uppercase">Dependencies</span>
              <div className="text-xs text-white font-mono mt-0.5">
                <span>{dependencyCount} packages linked</span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-[9px] text-zinc-650 font-mono mt-6">
          Detected from project lockfiles and build manifests.
        </p>
      </Card>
    </div>
  );
}
