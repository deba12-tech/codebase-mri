import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { IntelligenceReport } from "@/features/intelligence/types";
import { HealthFinding, HealthReport } from "../types";

function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const cleanIndex = Math.min(i, sizes.length - 1);
  return parseFloat((bytes / Math.pow(k, cleanIndex)).toFixed(1)) + " " + sizes[cleanIndex];
}

export function diagnoseSoftwareHealth(
  scan: ScanResult,
  map: ArchitectureMap,
  report: IntelligenceReport | null,
  license: string | null
): {
  overallScore: number;
  architectureScore: number;
  complexityScore: number;
  dependencyScore: number;
  maintainabilityScore: number;
  riskScore: number;
  findings: HealthFinding[];
  recommendations: string[];
} {
  const stats = scan.statistics;
  const nodes = map.nodes;
  const edges = map.edges;

  const findings: HealthFinding[] = [];
  const recommendations: string[] = [];

  // ==========================================
  // 1. Architecture Score (Max 100)
  // ==========================================
  let architectureScore = 100;
  
  // Deduct for utilities module bloat
  const utilsCount = nodes.filter((n) => n.layer === "utilities").length;
  architectureScore -= Math.min(utilsCount * 3, 15);

  // Deduct if codebase lacks clear layering
  const activeLayersCount = new Set(nodes.map((n) => n.layer)).size;
  if (activeLayersCount < 3) {
    architectureScore -= 15;
    findings.push({
      title: "Insufficient Layer Separation",
      severity: "high",
      category: "architecture",
      location: "Root Directories",
      description: `Only ${activeLayersCount} architectural layers were detected. Clean codebases benefit from separating Client, API, and DB layers.`,
      recommendation: "Re-organize codebase directories into explicit frontend components, backend services, and database schemas.",
    });
  }

  // Deduct for highly-coupled modules
  const couplingCount = edges.filter((e) => e.relationship === "uses").length;
  architectureScore -= Math.min(couplingCount * 4, 20);

  // Check individual modules coupling
  nodes.forEach((node) => {
    if (node.type === "module") {
      const outgoingEdges = edges.filter((e) => e.source === node.id).length;
      if (outgoingEdges > 3) {
        findings.push({
          title: `Highly Coupled Module: ${node.name}`,
          severity: "high",
          category: "architecture",
          location: node.path || node.name,
          description: `The module ${node.name} has outgoing links to ${outgoingEdges} other layers, increasing regression risk during changes.`,
          recommendation: `Decouple ${node.name} dependencies by utilizing interface abstractions or custom events.`,
        });
      }
    }
  });

  architectureScore = Math.max(30, architectureScore);

  // ==========================================
  // 2. Complexity Score (Max 100)
  // ==========================================
  let complexityScore = 100;

  // Deduct for large files (> 100KB)
  const largeFiles = stats.largestFiles?.filter((f) => f.size > 100 * 1024) || [];
  complexityScore -= Math.min(largeFiles.length * 5, 25);

  largeFiles.forEach((file) => {
    const isMajor = file.size > 200 * 1024;
    findings.push({
      title: `${isMajor ? "Critical" : "Large"} Source File Detected`,
      severity: isMajor ? "high" : "medium",
      category: "complexity",
      location: file.path,
      description: `The source file ${file.path.split("/").pop()} size is ${formatBytes(file.size)}. Giant files are difficult to review and maintain.`,
      recommendation: `Refactor ${file.path} by breaking down functions and splitting them into smaller modules.`,
    });
  });

  // Deduct for deep directory nesting
  if (stats.maxDepth > 4) {
    const nestingDeficit = (stats.maxDepth - 4) * 8;
    complexityScore -= Math.min(nestingDeficit, 24);
    findings.push({
      title: "Deep Directory Nesting",
      severity: "medium",
      category: "complexity",
      location: "File Tree",
      description: `Maximum directory nesting extends to a depth of ${stats.maxDepth} layers, complicating imports and file lookups.`,
      recommendation: "Flatten folder paths to keep imports short and clean.",
    });
  }

  // Deduct for general file counts bloat
  const fileBloatDeduction = Math.floor(stats.totalFiles / 25);
  complexityScore -= Math.min(fileBloatDeduction, 15);

  complexityScore = Math.max(30, complexityScore);

  // ==========================================
  // 3. Dependency Score (Max 100)
  // ==========================================
  let dependencyScore = 100;
  
  const depCount = Object.keys(scan.dependencies || {}).length;
  if (depCount > 30) {
    const depDeficit = (depCount - 30) * 1;
    dependencyScore -= Math.min(depDeficit, 30);
    findings.push({
      title: "High Dependency Footprint",
      severity: depCount > 50 ? "medium" : "low",
      category: "dependency",
      location: scan.package_manager || "manifest",
      description: `The project imports ${depCount} external packages. A large dependency web increases the risk of supply-chain attacks.`,
      recommendation: "Prune unused dependency packages regularly using dependency tree audits.",
    });
  }

  if (!scan.package_manager) {
    dependencyScore -= 10;
  }

  dependencyScore = Math.max(30, dependencyScore);

  // ==========================================
  // 4. Maintainability Score (Max 100)
  // ==========================================
  // Average of Architecture and Complexity, penalizing for file size bloat
  let maintainabilityScore = Math.round((architectureScore + complexityScore) / 2);
  const midFilesCount = stats.largestFiles?.filter((f) => f.size > 50 * 1024).length || 0;
  maintainabilityScore -= Math.min(midFilesCount * 1, 10);
  
  maintainabilityScore = Math.max(30, maintainabilityScore);

  // ==========================================
  // 5. Risk Score (Max 100, where 100 is excellent/safe)
  // ==========================================
  let riskScore = 100;

  // Deduct for high risk modules from report
  if (report) {
    const highRiskModules = report.module_insights.filter((m) => m.risk === "high").length;
    riskScore -= Math.min(highRiskModules * 15, 45);
  } else {
    // Fallback: Heuristics based on node stats
    const highCoupledModules = nodes.filter((n) => n.type === "module" && n.importance >= 4).length;
    riskScore -= Math.min(highCoupledModules * 15, 45);
  }

  // Deduct for huge files > 150KB
  const massiveFilesCount = stats.largestFiles?.filter((f) => f.size > 150 * 1024).length || 0;
  riskScore -= Math.min(massiveFilesCount * 10, 30);

  // Missing license warning
  if (!license) {
    riskScore -= 10;
    findings.push({
      title: "Unlicensed Codebase Connection",
      severity: "low",
      category: "risk",
      location: "Root",
      description: "No software license (SPDX format) was detected in the project configuration.",
      recommendation: "Create a LICENSE file (e.g. MIT, Apache-2.0) in the root directory to define usage permissions.",
    });
  }

  riskScore = Math.max(30, riskScore);

  // ==========================================
  // 6. Overall Health Score (Weighted average)
  // ==========================================
  const overallScore = Math.round(
    0.25 * architectureScore +
    0.25 * complexityScore +
    0.15 * dependencyScore +
    0.20 * maintainabilityScore +
    0.15 * riskScore
  );

  // Compile recommendation list (Top 4 findings recommendations)
  const sortedFindings = [...findings].sort((a, b) => {
    const severityWeight = { high: 3, medium: 2, low: 1 };
    return severityWeight[b.severity] - severityWeight[a.severity];
  });

  const uniqueRecs = Array.from(new Set(sortedFindings.map((f) => f.recommendation)));
  const finalRecommendations = uniqueRecs.slice(0, 4);

  if (finalRecommendations.length === 0) {
    finalRecommendations.push("Maintain current code standards and perform periodic dependency scans.");
  }

  return {
    overallScore,
    architectureScore,
    complexityScore,
    dependencyScore,
    maintainabilityScore,
    riskScore,
    findings: sortedFindings,
    recommendations: finalRecommendations,
  };
}
