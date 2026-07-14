"use client";

import React from "react";
import { IntelligenceReport } from "../types";
import { Card } from "@/components/ui/card";
import { Layers, FolderGit, BookOpen, Terminal, Wrench, Info, Cpu, CheckSquare } from "lucide-react";

interface IntelligenceDashboardProps {
  report: IntelligenceReport;
}

export function IntelligenceDashboard({ report }: IntelligenceDashboardProps) {
  const { summary, architecture_explanation: arch, learning_path: path, module_insights: modules, recommendations: recs } = report;

  const getRiskColor = (risk: "low" | "medium" | "high") => {
    switch (risk) {
      case "high":
        return "bg-red-950/40 border-red-900/40 text-red-400";
      case "medium":
        return "bg-yellow-950/40 border-yellow-900/40 text-yellow-400";
      default:
        return "bg-emerald-950/40 border-emerald-900/40 text-emerald-400";
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Summary Card */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
          <FolderGit className="size-4.5 text-zinc-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            Repository Summary
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-white tracking-tight">
              Project Purpose
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {summary.purpose}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-900 border border-neutral-850 text-zinc-400">
                Style: {summary.architectureStyle}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-550">
              Technology Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {summary.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 bg-neutral-900/60 border border-neutral-850 text-zinc-350 text-[10px] font-mono rounded"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Layer Explanation & Learning Path */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Architecture Explanation */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Layers className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Architecture Layout
            </h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-[9px] font-mono uppercase tracking-wider text-blue-400">Frontend Layer</span>
              <p className="text-xs text-zinc-400 leading-relaxed">{arch.frontend}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-mono uppercase tracking-wider text-indigo-400">Backend API Layer</span>
              <p className="text-xs text-zinc-400 leading-relaxed">{arch.backend}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-mono uppercase tracking-wider text-purple-400">Database Schema</span>
              <p className="text-xs text-zinc-400 leading-relaxed">{arch.database}</p>
            </div>
            {arch.external && (
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-wider text-orange-400">External Integrations</span>
                <p className="text-xs text-zinc-400 leading-relaxed">{arch.external}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Developer Learning Path */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <BookOpen className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Developer Learning Path
            </h3>
          </div>
          <div className="space-y-4">
            {/* Beginner */}
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-mono bg-neutral-900 border border-neutral-850 text-zinc-400 uppercase">
                Step 01 - Beginner
              </span>
              <h4 className="text-xs font-semibold text-white mt-1.5">
                {path.beginner[0]?.title}
              </h4>
              <p className="text-xs text-zinc-450 leading-relaxed">
                {path.beginner[0]?.description}
              </p>
              <div className="text-[10px] font-mono text-zinc-550 mt-1 flex items-start gap-1">
                <Info className="size-3.5 shrink-0 mt-0.5" />
                <span>Task: {path.beginner[0]?.task}</span>
              </div>
            </div>

            {/* Intermediate */}
            <div className="space-y-1 border-t border-neutral-900/60 pt-3">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-mono bg-neutral-900 border border-neutral-850 text-zinc-400 uppercase">
                Step 02 - Intermediate
              </span>
              <h4 className="text-xs font-semibold text-white mt-1.5">
                {path.intermediate[0]?.title}
              </h4>
              <p className="text-xs text-zinc-450 leading-relaxed">
                {path.intermediate[0]?.description}
              </p>
              <div className="text-[10px] font-mono text-zinc-550 mt-1 flex items-start gap-1">
                <Info className="size-3.5 shrink-0 mt-0.5" />
                <span>Task: {path.intermediate[0]?.task}</span>
              </div>
            </div>

            {/* Advanced */}
            <div className="space-y-1 border-t border-neutral-900/60 pt-3">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-mono bg-neutral-900 border border-neutral-850 text-zinc-400 uppercase">
                Step 03 - Advanced
              </span>
              <h4 className="text-xs font-semibold text-white mt-1.5">
                {path.advanced[0]?.title}
              </h4>
              <p className="text-xs text-zinc-450 leading-relaxed">
                {path.advanced[0]?.description}
              </p>
              <div className="text-[10px] font-mono text-zinc-550 mt-1 flex items-start gap-1">
                <Info className="size-3.5 shrink-0 mt-0.5" />
                <span>Task: {path.advanced[0]?.task}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Key Modules & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modules Insight (2/3 width) */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Terminal className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Key Modules Explanation
            </h3>
          </div>
          <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
            {modules.map((m) => (
              <div
                key={m.nodeId}
                className="bg-neutral-950/20 border border-neutral-900/40 p-3.5 rounded-xl space-y-2 last:mb-0"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white font-mono">{m.name}</h4>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] font-mono border uppercase tracking-wider ${getRiskColor(m.risk)}`}>
                    Coupling: {m.risk}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{m.purpose}</p>
                <div className="text-[9px] font-mono text-zinc-550 space-y-1">
                  <div>Responsibilities: {m.responsibilities.join(", ")}</div>
                  {m.dependencies.length > 0 && (
                    <div>Dependencies: {m.dependencies.join(", ")}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recommended Actions (1/3 width) */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Wrench className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Recommended Actions
            </h3>
          </div>

          <div className="space-y-5">
            {/* First Contribution */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-550 flex items-center gap-1">
                <CheckSquare className="size-3.5 text-zinc-650" />
                First Contribution Module
              </span>
              <div className="bg-neutral-950/40 border border-neutral-900/50 p-3 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-white font-mono">
                  {recs.firstContribution.moduleName}
                </h4>
                <p className="text-[10px] text-zinc-450 leading-relaxed">
                  {recs.firstContribution.reason}
                </p>
                <p className="text-[9px] text-zinc-550 font-mono italic">
                  Suggested: {recs.firstContribution.suggestedTask}
                </p>
              </div>
            </div>

            {/* Refactoring suggestions */}
            {recs.refactoringSuggestions && recs.refactoringSuggestions.length > 0 && (
              <div className="space-y-2 border-t border-neutral-900/60 pt-3">
                <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-550 flex items-center gap-1">
                  <Cpu className="size-3.5 text-zinc-655" />
                  Suggested Refactoring
                </span>
                <ul className="list-disc list-inside text-[10px] text-zinc-450 space-y-1.5 pl-1 leading-relaxed">
                  {recs.refactoringSuggestions.map((refac, idx) => (
                    <li key={idx} className="marker:text-zinc-600">
                      {refac}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
