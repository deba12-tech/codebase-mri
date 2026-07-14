"use client";

import React, { useState } from "react";
import { ArchitectureMap } from "@/features/architecture/types";
import { SimulationType, ImpactReport, RiskLevel } from "../types";
import { SimulatorCanvas } from "./simulator-canvas";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Info, Play, AlertTriangle, Shield, CheckCircle2, Wrench, FileCode, Layers } from "lucide-react";

interface ImpactDashboardProps {
  map: ArchitectureMap;
  recentReports: ImpactReport[];
  currentReport: ImpactReport | null;
  isSimulating: boolean;
  onSimulate: (targetNode: string, type: SimulationType) => void;
}

export function ImpactDashboard({
  map,
  currentReport,
  isSimulating,
  onSimulate,
}: ImpactDashboardProps) {
  const [selectedNode, setSelectedNode] = useState<string>(map.nodes[0]?.id || "");
  const [simType, setSimType] = useState<SimulationType>("modify");

  const handleSimulate = () => {
    if (!selectedNode) return;
    onSimulate(selectedNode, simType);
  };

  const getRiskDetails = (level: RiskLevel | undefined) => {
    if (!level) return { text: "No Simulation Run", color: "text-zinc-500", bg: "bg-neutral-900 border-neutral-850" };
    switch (level) {
      case "critical":
        return { text: "Critical Risk", color: "text-red-400", bg: "bg-red-950/20 border-red-900/40" };
      case "high":
        return { text: "High Risk", color: "text-orange-450", bg: "bg-orange-950/20 border-orange-900/40" };
      case "medium":
        return { text: "Medium Risk", color: "text-yellow-450", bg: "bg-yellow-950/20 border-yellow-900/40" };
      default:
        return { text: "Low Risk", color: "text-emerald-400", bg: "bg-emerald-950/20 border-emerald-900/40" };
    }
  };

  const risk = getRiskDetails(currentReport?.risk_level);
  const activeAffectedNodes = currentReport ? currentReport.affected_nodes : [];

  return (
    <div className="space-y-6 select-none">
      
      {/* Simulation Controls Panel */}
      <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between">
          {/* Target Selector */}
          <div className="space-y-1.5 flex-1 min-w-[200px]">
            <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-550">
              Select Target Module
            </label>
            <select
              value={selectedNode}
              onChange={(e) => setSelectedNode(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-850 text-zinc-300 text-xs px-3 py-2 rounded-lg transition-all focus:outline-none focus:ring-1 focus:ring-white/20"
            >
              {map.nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name} ({node.layer})
                </option>
              ))}
            </select>
          </div>

          {/* Simulation Type selector */}
          <div className="space-y-1.5 shrink-0">
            <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-550 block mb-1">
              Simulation Scenario
            </label>
            <div className="flex bg-neutral-950 border border-neutral-850 p-1 rounded-lg">
              {(["modify", "delete", "replace"] as SimulationType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setSimType(type)}
                  className={`px-3.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-all select-none ${
                    simType === type
                      ? "bg-neutral-900 text-white font-bold"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Trigger button */}
          <Button
            onClick={handleSimulate}
            disabled={isSimulating || !selectedNode}
            className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-semibold h-9 px-4 rounded-lg shadow-md transition-all active:scale-[0.98] flex items-center gap-1.5 shrink-0 disabled:opacity-50"
          >
            <Play className="size-3.5 fill-neutral-950 text-neutral-950" />
            <span>Simulate Impact</span>
          </Button>
        </div>
      </Card>

      {/* Main Simulation Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Visual Canvas & Affected Files (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* React Flow Simulator Canvas */}
          <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="size-4.5 text-zinc-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Impact Propagation Canvas
                </h3>
              </div>
              {currentReport && (
                <span className="text-[9px] font-mono text-zinc-500 uppercase">
                  Affected Modules: {activeAffectedNodes.length}
                </span>
              )}
            </div>

            <SimulatorCanvas
              nodes={map.nodes}
              edges={map.edges}
              selectedNodeId={selectedNode}
              affectedNodeIds={activeAffectedNodes}
              simulationActive={!!currentReport}
              onSelectNode={setSelectedNode}
            />
          </Card>

          {/* Affected Files Panel */}
          {currentReport && (
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                <FileCode className="size-4.5 text-zinc-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Files Requiring Regression Review ({currentReport.affected_files.length})
                </h3>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {currentReport.affected_files.length > 0 ? (
                  currentReport.affected_files.map((file, idx) => (
                    <div
                      key={idx}
                      className="bg-neutral-950/20 border border-neutral-900/40 p-2.5 rounded-lg flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileCode className="size-3.5 text-zinc-550 shrink-0" />
                        <span className="text-xs text-zinc-350 truncate font-mono">
                          {file}
                        </span>
                      </div>
                      <span className="text-[8px] font-mono text-zinc-550 uppercase shrink-0">
                        Review Required
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 font-mono italic">No files found inside node boundaries.</p>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Score Summary & Recommendations (1/3 width) */}
        <div className="space-y-6">
          
          {/* Risk Summary Card */}
          <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-6 flex flex-col justify-between items-center text-center min-h-[300px]">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Simulation Risk Level
              </span>
              <div className={`mt-2 p-1.5 text-[9px] font-mono font-bold rounded-lg border uppercase tracking-wider ${risk.bg} ${risk.color}`}>
                {risk.text}
              </div>
            </div>

            {/* Circular Gauge */}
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
                    currentReport
                      ? currentReport.impact_score >= 81
                        ? "text-red-500"
                        : currentReport.impact_score >= 56
                        ? "text-orange-500"
                        : currentReport.impact_score >= 26
                        ? "text-yellow-500"
                        : "text-emerald-500"
                      : "text-neutral-800"
                  }`}
                  strokeWidth="10"
                  strokeDasharray="351.8"
                  strokeDashoffset={currentReport ? 351.8 - (351.8 * currentReport.impact_score) / 100 : 351.8}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold font-mono text-white">
                  {currentReport ? currentReport.impact_score : "0"}
                </span>
                <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">
                  Impact Score
                </span>
              </div>
            </div>

            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wide leading-relaxed">
              {currentReport
                ? `Calculated propagation across ${currentReport.affected_nodes.length} nodes.`
                : "Select a module above and run simulation to map regression risks."}
            </div>
          </Card>

          {/* Recommendations Checklist */}
          {currentReport && (
            <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                <Wrench className="size-4.5 text-zinc-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Refactoring Recommendations
                </h3>
              </div>

              <div className="space-y-4 text-xs leading-relaxed">
                {currentReport.recommendations.map((rec, idx) => (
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
          )}
        </div>
      </div>
      
    </div>
  );
}
