"use client";

import React, { useState, useEffect, useCallback } from "react";
import { getRepositoriesAction } from "@/features/repositories/actions";
import {
  getAllReportsAction,
  deleteIntelligenceReportAction,
  deleteHealthReportAction,
  deleteImpactReportAction,
  CombinedReports,
} from "@/features/reports/actions";
import { Repository } from "@/features/repositories/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import {
  FileText,
  Cpu,
  Activity,
  Sliders,
  Download,
  Trash2,
  Search,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";

type TabType = "intelligence" | "health" | "impact";

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const circumference = 2 * Math.PI * 20;
  const offset = circumference - (circumference * score) / 100;
  return (
    <div className="relative size-12 flex items-center justify-center">
      <svg className="size-full -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="20" fill="none" stroke="#1a1a1a" strokeWidth="3" />
        <circle
          cx="22" cy="22" r="20"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[10px] font-bold font-mono text-white">{score}</span>
    </div>
  );
}

function RiskBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    low: "bg-emerald-950/40 border-emerald-900/40 text-emerald-400",
    medium: "bg-yellow-950/40 border-yellow-900/40 text-yellow-400",
    high: "bg-orange-950/40 border-orange-900/40 text-orange-400",
    critical: "bg-red-950/40 border-red-900/40 text-red-400",
  };
  return (
    <span className={`px-1.5 py-0.5 rounded border text-[8px] font-mono font-bold uppercase tracking-wider ${styles[level] || styles.medium}`}>
      {level}
    </span>
  );
}

export default function ReportsPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");

  const [reports, setReports] = useState<CombinedReports | null>(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabType>("intelligence");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIntel, setExpandedIntel] = useState(false);
  const [expandedHealth, setExpandedHealth] = useState(false);
  const [expandedImpact, setExpandedImpact] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Load repositories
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

  // Load reports when repo changes
  const loadReports = useCallback(async (repoId: string) => {
    setReportsLoading(true);
    setReportsError(null);
    const res = await getAllReportsAction(repoId);
    if (res.success && res.reports) {
      setReports(res.reports);
    } else {
      setReportsError(res.error ?? "Failed to load reports.");
    }
    setReportsLoading(false);
  }, []);

  useEffect(() => {
    if (!selectedRepoId) return;
    loadReports(selectedRepoId);
  }, [selectedRepoId, loadReports]);

  const downloadJSON = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteIntelligence = async () => {
    if (!selectedRepoId || !confirm("Delete the intelligence report? This cannot be undone.")) return;
    setDeleting("intelligence");
    await deleteIntelligenceReportAction(selectedRepoId);
    await loadReports(selectedRepoId);
    setDeleting(null);
  };

  const handleDeleteHealth = async () => {
    if (!selectedRepoId || !confirm("Delete the health report? This cannot be undone.")) return;
    setDeleting("health");
    await deleteHealthReportAction(selectedRepoId);
    await loadReports(selectedRepoId);
    setDeleting(null);
  };

  const handleDeleteImpact = async (id: string) => {
    if (!confirm("Delete this simulation report? This cannot be undone.")) return;
    setDeleting(id);
    await deleteImpactReportAction(id);
    await loadReports(selectedRepoId);
    setDeleting(null);
  };

  const filteredImpact = (reports?.impact ?? []).filter(
    (r) =>
      r.target_node.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.simulation_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.risk_level.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const TABS: { id: TabType; label: string; icon: React.ReactNode; count: number | null }[] = [
    {
      id: "intelligence",
      label: "Intelligence",
      icon: <Cpu className="size-3.5" />,
      count: reports?.intelligence ? 1 : 0,
    },
    {
      id: "health",
      label: "Health MRI",
      icon: <Activity className="size-3.5" />,
      count: reports?.health ? 1 : 0,
    },
    {
      id: "impact",
      label: "Impact Simulations",
      icon: <Sliders className="size-3.5" />,
      count: reports?.impact.length ?? 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-neutral-900 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <FileText className="size-6 text-zinc-400" />
            Reports Center
          </h1>
          <p className="text-zinc-500 text-xs mt-1">
            View, filter, export, and manage intelligence, health, and impact simulation reports.
          </p>
        </div>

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
        </div>
      </div>

      {/* Error Banner */}
      {reportsError && (
        <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{reportsError}</span>
        </div>
      )}

      {reposLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full bg-neutral-900/50 rounded-xl" />
          <Skeleton className="h-64 w-full bg-neutral-900/50 rounded-2xl" />
        </div>
      ) : repositories.length === 0 ? (
        <div className="py-12">
          <EmptyState
            icon={FileText}
            title="No repositories linked"
            description="Import a GitHub repository, run a scan, and generate reports to view them here."
            actionLabel="Import repository"
            onAction={() => {}}
          />
        </div>
      ) : (
        <>
          {/* Tab Bar */}
          <div className="flex items-center gap-2 border-b border-neutral-900 pb-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all -mb-px ${
                  activeTab === tab.id
                    ? "border-white text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                      activeTab === tab.id
                        ? "bg-neutral-800 text-white"
                        : "bg-neutral-900 text-zinc-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {reportsLoading ? (
            <div className="space-y-4 pt-2">
              <Skeleton className="h-32 w-full bg-neutral-900/50 rounded-2xl" />
              <Skeleton className="h-24 w-full bg-neutral-900/50 rounded-2xl" />
            </div>
          ) : (
            <div className="pt-2">

              {/* ─── INTELLIGENCE TAB ─── */}
              {activeTab === "intelligence" && (
                <div className="space-y-4">
                  {!reports?.intelligence ? (
                    <div className="py-10 text-center">
                      <Cpu className="size-8 text-zinc-700 mx-auto mb-3" />
                      <p className="text-sm font-medium text-zinc-400">No intelligence report generated yet</p>
                      <p className="text-xs text-zinc-600 mt-1">
                        Run the AI analysis pipeline from the Codebase Intelligence page.
                      </p>
                    </div>
                  ) : (
                    <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 rounded-2xl space-y-4">
                      {/* Report Header */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Cpu className="size-4 text-blue-400" />
                            <h3 className="text-sm font-bold text-white">Intelligence Analysis Report</h3>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-mono">
                            Generated: {formatDate(reports.intelligence.created_at)}
                          </p>
                          <p className="text-[10px] text-zinc-500 font-mono">
                            Last Updated: {formatDate(reports.intelligence.updated_at)}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            onClick={() =>
                              downloadJSON(reports.intelligence, `intelligence-report-${selectedRepoId}.json`)
                            }
                            variant="outline"
                            className="border-neutral-800 hover:bg-neutral-900 text-zinc-400 hover:text-white text-[10px] h-7 px-2.5 rounded-lg flex items-center gap-1.5"
                          >
                            <Download className="size-3" />
                            Export JSON
                          </Button>
                          <Button
                            onClick={handleDeleteIntelligence}
                            disabled={deleting === "intelligence"}
                            variant="outline"
                            className="border-red-900/40 hover:bg-red-950/40 text-red-500 hover:text-red-400 text-[10px] h-7 px-2.5 rounded-lg flex items-center gap-1.5"
                          >
                            <Trash2 className="size-3" />
                            Delete
                          </Button>
                        </div>
                      </div>

                      {/* Summary */}
                      <div className="border border-neutral-900 rounded-xl p-4 space-y-3">
                        <h4 className="text-[10px] font-mono uppercase text-zinc-500">Project Summary</h4>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {reports.intelligence.summary.purpose}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {reports.intelligence.summary.techStack.map((tech) => (
                            <span key={tech} className="px-2 py-0.5 bg-neutral-900 border border-neutral-850 text-zinc-450 text-[9px] font-mono rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                        <p className="text-[10px] text-zinc-500 font-mono">
                          Architecture: {reports.intelligence.summary.architectureStyle}
                        </p>
                      </div>

                      {/* Expandable Details */}
                      <button
                        onClick={() => setExpandedIntel(!expandedIntel)}
                        className="flex items-center gap-2 text-[10px] text-zinc-400 hover:text-white font-mono transition-colors"
                      >
                        {expandedIntel ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                        {expandedIntel ? "Collapse" : "View full report"} ({reports.intelligence.module_insights.length} module insights, {reports.intelligence.recommendations.refactoringSuggestions.length} refactoring suggestions)
                      </button>

                      {expandedIntel && (
                        <div className="space-y-4 border-t border-neutral-900 pt-4">
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-mono uppercase text-zinc-500">Module Insights</h4>
                            {reports.intelligence.module_insights.slice(0, 5).map((insight, i) => (
                              <div key={i} className="border border-neutral-900 rounded-xl p-3 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono font-bold text-white">{insight.name}</span>
                                  <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                                    insight.risk === "high" ? "bg-red-950/40 border-red-900/40 text-red-400" :
                                    insight.risk === "medium" ? "bg-yellow-950/40 border-yellow-900/40 text-yellow-400" :
                                    "bg-emerald-950/40 border-emerald-900/40 text-emerald-400"
                                  }`}>{insight.risk}</span>
                                </div>
                                <p className="text-[10px] text-zinc-400">{insight.purpose}</p>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-[10px] font-mono uppercase text-zinc-500">Refactoring Suggestions</h4>
                            {reports.intelligence.recommendations.refactoringSuggestions.map((s, i) => (
                              <div key={i} className="flex gap-2 text-[10px] text-zinc-350">
                                <span className="text-zinc-600 font-mono shrink-0">0{i + 1}.</span>
                                {s}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </Card>
                  )}
                </div>
              )}

              {/* ─── HEALTH TAB ─── */}
              {activeTab === "health" && (
                <div className="space-y-4">
                  {!reports?.health ? (
                    <div className="py-10 text-center">
                      <Activity className="size-8 text-zinc-700 mx-auto mb-3" />
                      <p className="text-sm font-medium text-zinc-400">No health report generated yet</p>
                      <p className="text-xs text-zinc-600 mt-1">
                        Run the Software Health MRI from the Technical Debt page.
                      </p>
                    </div>
                  ) : (
                    <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 rounded-2xl space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Activity className="size-4 text-emerald-400" />
                            <h3 className="text-sm font-bold text-white">Software Health MRI Report</h3>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-mono">
                            Generated: {formatDate(reports.health.created_at)}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            onClick={() =>
                              downloadJSON(reports.health, `health-report-${selectedRepoId}.json`)
                            }
                            variant="outline"
                            className="border-neutral-800 hover:bg-neutral-900 text-zinc-400 hover:text-white text-[10px] h-7 px-2.5 rounded-lg flex items-center gap-1.5"
                          >
                            <Download className="size-3" />
                            Export JSON
                          </Button>
                          <Button
                            onClick={handleDeleteHealth}
                            disabled={deleting === "health"}
                            variant="outline"
                            className="border-red-900/40 hover:bg-red-950/40 text-red-500 hover:text-red-400 text-[10px] h-7 px-2.5 rounded-lg flex items-center gap-1.5"
                          >
                            <Trash2 className="size-3" />
                            Delete
                          </Button>
                        </div>
                      </div>

                      {/* Score Grid */}
                      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                        {[
                          { label: "Overall", value: reports.health.overall_score, color: "#22c55e" },
                          { label: "Architecture", value: reports.health.architecture_score, color: "#3b82f6" },
                          { label: "Complexity", value: reports.health.complexity_score, color: "#8b5cf6" },
                          { label: "Dependencies", value: reports.health.dependency_score, color: "#f59e0b" },
                          { label: "Maintainability", value: reports.health.maintainability_score, color: "#06b6d4" },
                          { label: "Risk", value: reports.health.risk_score, color: "#ef4444" },
                        ].map((s) => (
                          <div key={s.label} className="flex flex-col items-center gap-2">
                            <ScoreRing score={s.value} color={s.color} />
                            <span className="text-[9px] font-mono text-zinc-500 text-center">{s.label}</span>
                          </div>
                        ))}
                      </div>

                      {/* Expandable Findings */}
                      <button
                        onClick={() => setExpandedHealth(!expandedHealth)}
                        className="flex items-center gap-2 text-[10px] text-zinc-400 hover:text-white font-mono transition-colors"
                      >
                        {expandedHealth ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                        {expandedHealth ? "Collapse" : "View findings"} ({reports.health.findings.length} findings, {reports.health.recommendations.length} recommendations)
                      </button>

                      {expandedHealth && (
                        <div className="space-y-4 border-t border-neutral-900 pt-4">
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-mono uppercase text-zinc-500">Diagnostic Findings</h4>
                            {reports.health.findings.map((f, i) => (
                              <div key={i} className="border border-neutral-900 rounded-xl p-3 space-y-1">
                                <div className="flex items-center gap-2">
                                  {f.severity === "high" ? (
                                    <XCircle className="size-3 text-red-400 shrink-0" />
                                  ) : (
                                    <AlertTriangle className="size-3 text-yellow-400 shrink-0" />
                                  )}
                                  <span className="text-[10px] font-mono font-bold text-white">{f.title}</span>
                                </div>
                                <p className="text-[10px] text-zinc-400">{f.description}</p>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-mono uppercase text-zinc-500">Recommendations</h4>
                            {reports.health.recommendations.map((r, i) => (
                              <div key={i} className="flex gap-2 text-[10px] text-zinc-350">
                                <CheckCircle className="size-3 text-emerald-500 shrink-0 mt-0.5" />
                                {r}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </Card>
                  )}
                </div>
              )}

              {/* ─── IMPACT TAB ─── */}
              {activeTab === "impact" && (
                <div className="space-y-4">
                  {/* Search Bar */}
                  {(reports?.impact?.length ?? 0) > 0 && (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-zinc-500" />
                      <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by module name, type, or risk..."
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-850 hover:border-neutral-700 text-xs text-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-white/20 placeholder-zinc-600"
                      />
                    </div>
                  )}

                  {filteredImpact.length === 0 ? (
                    <div className="py-10 text-center">
                      <Sliders className="size-8 text-zinc-700 mx-auto mb-3" />
                      <p className="text-sm font-medium text-zinc-400">
                        {(reports?.impact?.length ?? 0) > 0 ? "No results match your search" : "No simulations run yet"}
                      </p>
                      <p className="text-xs text-zinc-600 mt-1">
                        {(reports?.impact?.length ?? 0) > 0
                          ? "Try a different search term."
                          : "Run impact simulations from the Impact Simulator page."}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredImpact.map((report) => (
                        <Card
                          key={report.id}
                          className="glass-card bg-neutral-900/10 border-neutral-800/80 p-4 rounded-xl space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-mono font-bold text-white truncate">
                                  {report.target_node}
                                </span>
                                <span className="text-[8px] font-mono uppercase px-1.5 py-0.5 bg-neutral-900 border border-neutral-850 rounded text-zinc-500">
                                  {report.simulation_type}
                                </span>
                                <RiskBadge level={report.risk_level} />
                              </div>
                              <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-500">
                                <span>Impact: <strong className="text-zinc-300">{report.impact_score}/100</strong></span>
                                <span>Affected: <strong className="text-zinc-300">{report.affected_nodes.length} modules</strong></span>
                                <span>Files: <strong className="text-zinc-300">{report.affected_files.length}</strong></span>
                              </div>
                              <p className="text-[10px] text-zinc-600 font-mono">
                                {formatDate(report.created_at)}
                              </p>
                            </div>

                            <div className="flex gap-2 shrink-0">
                              <button
                                onClick={() => setExpandedImpact(expandedImpact === report.id ? null : report.id)}
                                className="text-[10px] text-zinc-500 hover:text-white font-mono flex items-center gap-1 transition-colors"
                              >
                                {expandedImpact === report.id ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                                Details
                              </button>
                              <button
                                onClick={() => downloadJSON(report, `impact-${report.target_node}-${report.simulation_type}.json`)}
                                className="text-[10px] text-zinc-500 hover:text-white font-mono flex items-center gap-1 transition-colors"
                              >
                                <Download className="size-3" />
                                JSON
                              </button>
                              <button
                                onClick={() => handleDeleteImpact(report.id)}
                                disabled={deleting === report.id}
                                className="text-[10px] text-red-600 hover:text-red-400 font-mono flex items-center gap-1 transition-colors"
                              >
                                <Trash2 className="size-3" />
                                Delete
                              </button>
                            </div>
                          </div>

                          {expandedImpact === report.id && (
                            <div className="border-t border-neutral-900 pt-3 space-y-3">
                              {report.affected_nodes.length > 0 && (
                                <div>
                                  <p className="text-[9px] font-mono text-zinc-600 uppercase mb-1.5">Affected Modules</p>
                                  <div className="flex flex-wrap gap-1">
                                    {report.affected_nodes.map((n, i) => (
                                      <span key={i} className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-850 text-zinc-450 text-[9px] font-mono rounded">
                                        {n}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {report.recommendations.length > 0 && (
                                <div>
                                  <p className="text-[9px] font-mono text-zinc-600 uppercase mb-1.5">Recommendations</p>
                                  {report.recommendations.map((r, i) => (
                                    <div key={i} className="flex gap-2 text-[10px] text-zinc-350 mt-1">
                                      <span className="text-zinc-600 font-mono shrink-0">→</span>
                                      {r}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
