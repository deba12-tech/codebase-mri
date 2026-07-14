import { ScanResult } from "@/features/scanner/types";
import { ArchitectureMap } from "@/features/architecture/types";
import { HealthReport } from "@/features/health/types";
import { SimulationType, RiskLevel, ImpactReport } from "../types";

export interface SimulationResult {
  impactScore: number;
  riskLevel: RiskLevel;
  affectedNodes: string[];
  affectedFiles: string[];
  recommendations: string[];
}

export function simulateImpact(
  targetNodeId: string,
  simulationType: SimulationType,
  scan: ScanResult,
  map: ArchitectureMap,
  healthReport: HealthReport | null
): SimulationResult {
  const nodes = map.nodes;
  const edges = map.edges;

  // Find target node details
  const targetNode = nodes.find((n) => n.id === targetNodeId);
  const targetName = targetNode ? targetNode.name : targetNodeId;
  const targetPath = targetNode?.path || "";

  // 1. Direct dependencies (outgoing: targetNode depends on them)
  const directOutgoingEdges = edges.filter((e) => e.source === targetNodeId);
  const directOutgoingNodeIds = directOutgoingEdges.map((e) => e.target);

  // 2. Direct incoming (incoming: they depend on targetNode)
  const directIncomingEdges = edges.filter((e) => e.target === targetNodeId);
  const directIncomingNodeIds = directIncomingEdges.map((e) => e.source);

  // 3. Transitive affected nodes (BFS traversal upstream)
  const transitiveAffectedSet = new Set<string>();
  const queue: string[] = [...directIncomingNodeIds];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (!transitiveAffectedSet.has(current) && current !== targetNodeId) {
      transitiveAffectedSet.add(current);
      // Find what depends on current
      const upstream = edges.filter((e) => e.target === current).map((e) => e.source);
      queue.push(...upstream);
    }
  }

  const transitiveAffectedNodeIds = Array.from(transitiveAffectedSet);

  // Resolve node names for readability
  const getNodeName = (id: string) => nodes.find((n) => n.id === id)?.name || id;

  // 4. Affected files calculation
  // Find all files belonging to targetNode path
  const targetFiles = targetPath
    ? scan.file_tree
        .filter((f) => f.type === "file" && f.path.startsWith(targetPath))
        .map((f) => f.path)
    : [];

  const affectedFilesSet = new Set<string>(targetFiles);

  // For modify or delete, transitive files are affected too (sample up to 3 per module to avoid bloat)
  if (simulationType === "modify" || simulationType === "delete") {
    transitiveAffectedNodeIds.forEach((nodeId) => {
      const node = nodes.find((n) => n.id === nodeId);
      const nodePath = node?.path;
      if (nodePath) {
        const nodeFiles = scan.file_tree
          .filter((f) => f.type === "file" && f.path.startsWith(nodePath))
          .map((f) => f.path);
        // Add first 3 files
        nodeFiles.slice(0, 3).forEach((f) => affectedFilesSet.add(f));
      }
    });
  }

  const affectedFiles = Array.from(affectedFilesSet);

  // 5. Factors & Impact Score calculations
  const incomingCount = directIncomingNodeIds.length;
  const outgoingCount = directOutgoingNodeIds.length;
  const transitiveCount = transitiveAffectedNodeIds.length;

  // Layer Importance Factor
  let layerImportance = 12;
  if (targetNode) {
    if (targetNode.layer === "database") layerImportance = 25;
    else if (targetNode.layer === "backend") layerImportance = 18;
    else if (targetNode.layer === "frontend") layerImportance = 10;
  }

  // Module Risk Factor (from health report)
  let riskFactor = 5;
  if (healthReport) {
    const matchingFinding = healthReport.findings.find(
      (f) => f.location.includes(targetName) || targetPath.includes(f.location)
    );
    if (matchingFinding) {
      if (matchingFinding.severity === "high") riskFactor = 20;
      else if (matchingFinding.severity === "medium") riskFactor = 12;
    }
  } else if (targetNode && targetNode.importance >= 4) {
    riskFactor = 18;
  }

  // File Complexity Factor
  const fileComplexity = Math.min(15, Math.floor(targetFiles.length / 5));

  // Compute total base score
  let baseScore =
    incomingCount * 12 +
    outgoingCount * 5 +
    transitiveCount * 8 +
    layerImportance +
    riskFactor +
    fileComplexity;

  // Simulate modifier based on type
  if (simulationType === "delete") {
    baseScore *= 1.3; // Deletion is highest impact
  } else if (simulationType === "replace") {
    baseScore *= 1.1; // Replacement is high impact but lower than deletion
  }

  const impactScore = Math.min(100, Math.max(10, Math.round(baseScore)));

  // Risk Level mapping
  let riskLevel: RiskLevel = "low";
  if (impactScore >= 81) riskLevel = "critical";
  else if (impactScore >= 56) riskLevel = "high";
  else if (impactScore >= 26) riskLevel = "medium";

  // 6. Generate affected nodes & recommendations lists
  const affectedNodes = [targetNodeId];
  const recommendations: string[] = [];

  if (simulationType === "modify") {
    transitiveAffectedNodeIds.forEach((nId) => affectedNodes.push(nId));
    
    recommendations.push(
      `Ensure changes to interface signatures in ${targetName} are backwards-compatible.`
    );
    if (transitiveCount > 0) {
      const sampleDependents = transitiveAffectedNodeIds.slice(0, 2).map(getNodeName).join(" and ");
      recommendations.push(
        `Schedule comprehensive regression test runs in dependent modules like ${sampleDependents}.`
      );
    }
    recommendations.push(
      `Verify client layout imports matching ${targetName} references remain intact.`
    );
  } else if (simulationType === "delete") {
    transitiveAffectedNodeIds.forEach((nId) => affectedNodes.push(nId));

    recommendations.push(
      `Safe deletion requires deprecating ${targetName} interface signatures first and warning teams.`
    );
    if (incomingCount > 0) {
      const sampleIncoming = directIncomingNodeIds.slice(0, 2).map(getNodeName).join(", ");
      recommendations.push(
        `Refactor upstream direct dependencies (${sampleIncoming}) to route operations around ${targetName}.`
      );
    }
    recommendations.push(
      `Audit package manager lockfiles to prune external modules that were exclusively used by ${targetName}.`
    );
  } else {
    // Replace
    directIncomingNodeIds.forEach((nId) => affectedNodes.push(nId));
    directOutgoingNodeIds.forEach((nId) => affectedNodes.push(nId));

    recommendations.push(
      `Implement replacement module matching exactly the public exports of ${targetName} to prevent compilation regressions.`
    );
    if (outgoingCount > 0) {
      const sampleOutgoing = directOutgoingNodeIds.slice(0, 2).map(getNodeName).join(", ");
      recommendations.push(
        `Verify replacement module properly integrates outbound adapters to target services: ${sampleOutgoing}.`
      );
    }
  }

  return {
    impactScore,
    riskLevel,
    affectedNodes,
    affectedFiles,
    recommendations,
  };
}
