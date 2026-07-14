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
  NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Layers, Terminal, Database, Shield, FolderGit, Cpu } from "lucide-react";
import { ArchitectureNode, ArchitectureLayerType } from "../types";

// Custom Node Component
export function CustomArchitectureNode({ data }: { data: { node: ArchitectureNode; isSelected: boolean } }) {
  const { node, isSelected } = data;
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

  return (
    <div
      className={`glass-panel p-3 bg-neutral-950/90 border rounded-xl flex items-center gap-3 min-w-[170px] shadow-lg transition-all ${
        isSelected
          ? "border-white/40 ring-1 ring-white/10 shadow-white/5"
          : "border-white/5 hover:border-white/10"
      }`}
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
  architecture: CustomArchitectureNode,
};

interface ArchitectureCanvasProps {
  nodes: ArchitectureNode[];
  edges: any[];
  selectedNodeId: string | null;
  onSelectNode: (node: ArchitectureNode | null) => void;
}

export function ArchitectureCanvas({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: ArchitectureCanvasProps) {
  // Deterministic vertical-layered layout positioning
  const flowNodes: Node[] = useMemo(() => {
    const layerYPositions: Record<ArchitectureLayerType, number> = {
      frontend: 30,
      backend: 160,
      database: 290,
      external: 420,
      utilities: 160, // Place utilities on the side
    };

    return nodes.map((node) => {
      const sameLayer = nodes.filter((n) => n.layer === node.layer);
      const index = sameLayer.findIndex((n) => n.id === node.id);
      
      const widthPerNode = 210;
      let x = -((sameLayer.length - 1) * widthPerNode) / 2;
      x += index * widthPerNode;

      // Offset utilities to the right side
      if (node.layer === "utilities") {
        x = 280 + index * 100;
      }

      return {
        id: node.id,
        type: "architecture",
        position: { x, y: layerYPositions[node.layer] || 200 },
        data: { node, isSelected: selectedNodeId === node.id },
      };
    });
  }, [nodes, selectedNodeId]);

  // Style connections, highlighting them if connected to the selected node
  const flowEdges: Edge[] = useMemo(() => {
    return edges.map((edge) => {
      const isConnected = selectedNodeId === edge.source || selectedNodeId === edge.target;
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: edge.animated || isConnected,
        style: {
          stroke: isConnected ? "#ffffff" : "#2e2e2e",
          strokeWidth: isConnected ? 1.5 : 1,
        },
      };
    });
  }, [edges, selectedNodeId]);

  const handleNodeClick: NodeMouseHandler = (event, node) => {
    const origNode = nodes.find((n) => n.id === node.id);
    if (origNode) {
      onSelectNode(origNode);
    }
  };

  const handlePaneClick = () => {
    onSelectNode(null);
  };

  return (
    <div className="h-[480px] w-full bg-neutral-950/20 border border-neutral-900 rounded-2xl overflow-hidden relative">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        fitView
        fitViewOptions={{ padding: 0.3 }}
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
