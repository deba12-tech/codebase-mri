"use client";

import React, { useState } from "react";
import { HealthReport, HealthFinding } from "../types";
import { Card } from "@/components/ui/card";
import { Shield, Activity, AlertTriangle, CheckCircle2, Bug, Layers, ChevronDown, ChevronUp, Info, HelpCircle, Wrench } from "lucide-react";

interface HealthDashboardProps {
  report: HealthReport;
}

export function HealthDashboard({ report }: HealthDashboardProps) {
  const [expandedFindingIdx, setExpandedFindingIdx] = useState<number | null>(null);

  const getStatusDetails = (score: number) => {
    if (score >= 90) return { text: "Excellent", color: "text-emerald-400", bg: "bg-emerald-950/20 border-emerald-900/40" };
    if (score >= 70) return { text: "Good", color: "text-blue-400", bg: "bg-blue-950/20 border-blue-900/40" };
    if (score >= 50) return { text: "Needs Attention", color: "text-yellow-450", bg: "bg-yellow-950/20 border-yellow-900/40" };
    return { text: "Critical", color: "text-red-400", bg: "bg-red-950/20 border-red-900/40" };
  };

  const getSeverityBadge = (sev: HealthFinding["severity"]) => {
    switch (sev) {
      case "high":
        return "bg-red-950/40 border-red-900/40 text-red-400";
      case "medium":
        return "bg-yellow-950/40 border-yellow-900/40 text-yellow-400";
      default:
        return "bg-blue-950/40 border-blue-900/40 text-blue-400";
    }
  };

  const status = getStatusDetails(report.overall_score);

  // Group findings for the heatmap: High coupling or large file size
  const highRiskFindings = report.findings.filter((f) => f.severity === "high");
  const mediumRiskFindings = report.findings.filter((f) => f.severity === "medium");
  const lowRiskFindings = report.findings.filter((f) => f.severity === "low");

  const toggleFinding = (idx: number) => {
    setExpandedFindingIdx(expandedFindingIdx === idx ? null : idx);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 select-none">
      
      {/* Left Column - Diagnostics (2/3 width) */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Metric Breakdown */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Activity className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              MRI Metric Breakdown
            </h3>
          </div>

          <div className="space-y-4">
            {/* Architecture Score */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-zinc-350 flex items-center gap-1">
                  <Layers className="size-3.5 text-zinc-500" />
                  Layer Boundaries Separation
                </span>
                <span className="text-white font-bold">{report.architecture_score}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${report.architecture_score}%` }}
                />
              </div>
            </div>

            {/* Complexity Score */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-zinc-350 flex items-center gap-1">
                  <Bug className="size-3.5 text-zinc-500" />
                  Cyclomatic Complexity Index
                </span>
                <span className="text-white font-bold">{report.complexity_score}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${report.complexity_score}%` }}
                />
              </div>
            </div>

            {/* Dependency Score */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-zinc-350 flex items-center gap-1">
                  <Shield className="size-3.5 text-zinc-500" />
                  Dependency Coupling Footprint
                </span>
                <span className="text-white font-bold">{report.dependency_score}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${report.dependency_score}%` }}
                />
              </div>
            </div>

            {/* Maintainability Score */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-zinc-350 flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-zinc-500" />
                  Maintainability Rating
                </span>
                <span className="text-white font-bold">{report.maintainability_score}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-500 rounded-full"
                  style={{ width: `${report.maintainability_score}%` }}
                />
              </div>
            </div>

            {/* Risk Resilience Score */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-zinc-350 flex items-center gap-1">
                  <AlertTriangle className="size-3.5 text-zinc-500" />
                  Structural Risk Resilience
                </span>
                <span className="text-white font-bold">{report.risk_score}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-950 border border-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full"
                  style={{ width: `${report.risk_score}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Risk Heatmap Grid representation */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <AlertTriangle className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Risk Heatmap Matrix
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            {/* High Risk Cell */}
            <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-red-400 font-bold">
                High Risk
              </span>
              <div className="text-2xl font-bold font-mono text-white py-3">
                {highRiskFindings.length}
              </div>
              <p className="text-[9px] text-zinc-500 leading-normal font-mono">
                Modules with high coupling or extreme file size.
              </p>
            </div>

            {/* Medium Risk Cell */}
            <div className="bg-yellow-950/20 border border-yellow-900/30 p-4 rounded-xl flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-yellow-450 font-bold">
                Medium Risk
              </span>
              <div className="text-2xl font-bold font-mono text-white py-3">
                {mediumRiskFindings.length}
              </div>
              <p className="text-[9px] text-zinc-500 leading-normal font-mono">
                Folders displaying nested paths or large size.
              </p>
            </div>

            {/* Low Risk Cell */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-450 font-bold">
                Resilient
              </span>
              <div className="text-2xl font-bold font-mono text-white py-3">
                {lowRiskFindings.length || 1}
              </div>
              <p className="text-[9px] text-zinc-500 leading-normal font-mono">
                Modules displaying isolated dependencies.
              </p>
            </div>
          </div>
        </Card>

        {/* Technical Debt list */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Bug className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Structural MRI Diagnosis Findings
            </h3>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {report.findings.map((find, idx) => {
              const isExpanded = expandedFindingIdx === idx;
              return (
                <div
                  key={idx}
                  className="bg-neutral-950/30 border border-neutral-900 hover:border-neutral-850 p-3.5 rounded-xl space-y-2 cursor-pointer transition-all"
                  onClick={() => toggleFinding(idx)}
                >
                  <div className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-mono uppercase border shrink-0 ${getSeverityBadge(find.severity)}`}>
                        {find.severity}
                      </span>
                      <h4 className="text-xs font-bold text-white truncate font-mono">
                        {find.title}
                      </h4>
                    </div>
                    <div className="text-zinc-500 shrink-0">
                      {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-[8px] font-mono text-zinc-550 uppercase">
                    <span>Category: {find.category}</span>
                    <span className="truncate max-w-[200px]" title={find.location}>
                      Path: {find.location.split("/").pop()}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-neutral-900 pt-3 mt-2 space-y-2.5 text-[11px] leading-relaxed">
                      <p className="text-zinc-400">{find.description}</p>
                      <div className="bg-neutral-900/60 p-2.5 rounded-lg border border-neutral-850 space-y-1 font-mono text-[10px]">
                        <span className="text-white font-bold uppercase text-[9px] flex items-center gap-1">
                          <Wrench className="size-3 text-zinc-500" />
                          MRI Suggestion:
                        </span>
                        <p className="text-zinc-400">{find.recommendation}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Right Column - Overview (1/3 width) */}
      <div className="space-y-6">
        
        {/* Overall Health Score Card */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 flex flex-col justify-between items-center text-center min-h-[300px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Overall Health Index
            </span>
            <div className={`mt-2 p-1.5 text-[9px] font-mono font-bold rounded-lg border uppercase tracking-wider ${status.bg} ${status.color}`}>
              {status.text}
            </div>
          </div>

          {/* Large circular score display */}
          <div className="relative size-32 my-4 flex items-center justify-center">
            <svg className="size-full -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                className="stroke-neutral-900 fill-none"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                className={`fill-none stroke-current ${
                  report.overall_score >= 90
                    ? "text-emerald-500"
                    : report.overall_score >= 70
                    ? "text-blue-500"
                    : report.overall_score >= 50
                    ? "text-yellow-500"
                    : "text-red-500"
                }`}
                strokeWidth="10"
                strokeDasharray="351.8"
                strokeDashoffset={351.8 - (351.8 * report.overall_score) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold font-mono text-white">
                {report.overall_score}
              </span>
              <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">
                MRI Rating
              </span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wide leading-relaxed">
            Report issued for codebase. Diagnosed {report.findings.length} structural anomalies.
          </div>
        </Card>

        {/* Recommendations Panel */}
        <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
            <Wrench className="size-4.5 text-zinc-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Actionable Remedies
            </h3>
          </div>

          <div className="space-y-4 text-xs leading-relaxed">
            {report.recommendations.map((rec, idx) => (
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
  );
}
