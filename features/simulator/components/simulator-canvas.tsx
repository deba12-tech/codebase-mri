"use client";

import React, { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  Node,
  Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Layers, Terminal, Database, Shield, FolderGit, Cpu } from "lucide-react";
import { ArchitectureNode, ArchitectureLayerType } from "@/features/architecture/types";

// Custom Node for Simulator Graph
export function CustomSimulatorNode({
  data,
}: {
  data: {
    node: ArchitectureNode;
    isSelected: boolean;
    isAffected: boolean;
    isFaded: boolean;
  };
}) {
  const { node, isSelected, isAffected, isFaded } = data;
  const layer = node.layer;

  const getIcon = () => {
    switch (layer) {
      case "frontend":
        return <Layers className="size-3.5 text-blue-400" />;
      case "backend":
        return <Terminal className="size-3.5 text-indigo-400" />;
      case "database":
        return <Database className="size-3.5 text-purple-400" />;
      case "utilities":
        return <Shield className="size-3.5 text-teal-400" />;
      case "external":
        return <Cpu className="size-3.5 text-orange-400" />;
      default:
        return <FolderGit className="size-3.5 text-zinc-400" />;
    }
  };

  // Determine styling based on simulation state
  let borderClass = "border-white/5 hover:border-white/10";
  let pulseClass = "";

  if (isSelected) {
    borderClass = "border-blue-500 shadow-md shadow-blue-500/10 ring-1 ring-blue-500/20";
    pulseClass = "animate-pulse";
  } else if (isAffected) {
    borderClass = "border-red-500 shadow-md shadow-red-500/10 ring-1 ring-red-500/20";
  }

  return (
    <div
      className={`glass-panel p-3 bg-neutral-950/90 border rounded-xl flex items-center gap-3 min-w-[170px] shadow-lg transition-all ${borderClass} ${pulseClass}`}
      style={{ opacity: isFaded ? 0.35 : 1 }}
    >
      <Handle type="target" position={Position.Top} className="!w-1.5 !h-1.5 !bg-neutral-700 opacity-50" />
      
      <div className="p-1.5 bg-neutral-900 border border-neutral-850 rounded-lg shrink-0">
        {getIcon()}
      </div>
      <div className="min-w-0 pr-1">
        <h4 className="text-[10px] font-bold text-white truncate font-mono tracking-tight">
          {node.name}
        </h4>
        <p className="text-[8px] text-zinc-550 uppercase tracking-wide font-mono mt-0.5">
          {layer}
        </p>
      </div>

      <Handle type="source" position={Position.Bottom} className="!w-1.5 !h-1.5 !bg-neutral-700 opacity-50" />
    </div>
  );
}

const nodeTypes = {
  simulator: CustomSimulatorNode,
};

interface SimulatorCanvasProps {
  nodes: ArchitectureNode[];
  edges: any[];
  selectedNodeId: string | null;
  affectedNodeIds: string[];
  simulationActive: boolean;
  onSelectNode: (nodeId: string) => void;
}

export function SimulatorCanvas({
  nodes,
  edges,
  selectedNodeId,
  affectedNodeIds,
  simulationActive,
  onSelectNode,
}: SimulatorCanvasProps) {
  
  // Arrange layered nodes vertically
  const flowNodes: Node[] = useMemo(() => {
    const layerYPositions: Record<ArchitectureLayerType, number> = {
      frontend: 30,
      backend: 160,
      database: 290,
      external: 420,
      utilities: 160, // Side-utility spacing
    };

    return nodes.map((node) => {
      const sameLayer = nodes.filter((n) => n.layer === node.layer);
      const index = sameLayer.findIndex((n) => n.id === node.id);
      
      const widthPerNode = 210;
      let x = -((sameLayer.length - 1) * widthPerNode) / 2;
      x += index * widthPerNode;

      if (node.layer === "utilities") {
        x = 280 + index * 100;
      }

      const isSelected = selectedNodeId === node.id;
      const isAffected = affectedNodeIds.includes(node.id);
      // Fade if a simulation is active and the node is neither selected nor affected
      const isFaded = simulationActive && !isSelected && !isAffected;

      return {
        id: node.id,
        type: "simulator",
        position: { x, y: layerYPositions[node.layer] || 200 },
        data: { node, isSelected, isAffected, isFaded },
      };
    });
  }, [nodes, selectedNodeId, affectedNodeIds, simulationActive]);

  // Highlight and animate edges depending on simulation state
  const flowEdges: Edge[] = useMemo(() => {
    return edges.map((edge) => {
      const isSourceSelected = selectedNodeId === edge.source;
      const isTargetSelected = selectedNodeId === edge.target;
      const isSourceAffected = affectedNodeIds.includes(edge.source);
      const isTargetAffected = affectedNodeIds.includes(edge.target);

      // Edge is highlighted/active if connected to selected or affected nodes
      const isActive = (isSourceSelected || isTargetSelected) || (simulationActive && isSourceAffected && isTargetAffected);
      // Fade edge if simulation is running and it connects unrelated nodes
      const isFaded = simulationActive && !isActive;

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: isActive,
        style: {
          stroke: isActive ? "#ef4444" : isFaded ? "#18181b" : "#2e2e2e",
          strokeWidth: isActive ? 1.5 : 1,
          opacity: isFaded ? 0.2 : 1,
        },
      };
    });
  }, [edges, selectedNodeId, affectedNodeIds, simulationActive]);

  return (
    <div className="h-[360px] w-full bg-neutral-950/20 border border-neutral-900 rounded-2xl overflow-hidden relative select-none">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => onSelectNode(node.id)}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.5}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1f1f1f" gap={16} size={1} />
        <Controls className="!bg-neutral-900 !border-neutral-850 !shadow-none [&>button]:!bg-neutral-900 [&>button]:!border-b [&>button]:!border-neutral-850 [&>button]:!text-zinc-400 [&>button:hover]:!bg-neutral-800" />
      </ReactFlow>
    </div>
  );
}
