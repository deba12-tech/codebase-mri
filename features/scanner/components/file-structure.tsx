"use client";

import React, { useState } from "react";
import { FileTreeNode } from "../types";
import { Folder, FolderOpen, File, ChevronRight, ChevronDown, FileCode, Terminal, FileSpreadsheet } from "lucide-react";
import { Card } from "@/components/ui/card";

interface FileStructureProps {
  tree: FileTreeNode[];
}

function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null) return "";
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const cleanIndex = Math.min(i, sizes.length - 1);
  return parseFloat((bytes / Math.pow(k, cleanIndex)).toFixed(1)) + " " + sizes[cleanIndex];
}

function FileNode({ node, depth }: { node: FileTreeNode; depth: number }) {
  const [isOpen, setIsOpen] = useState(depth < 1); // Expand first level folders by default
  const isDir = node.type === "dir";

  const handleToggle = () => {
    if (isDir) setIsOpen((prev) => !prev);
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    const configFiles = ["package.json", "go.mod", "requirements.txt", "composer.json", "pom.xml", "tsconfig.json"];
    
    if (configFiles.includes(filename.toLowerCase())) {
      return <Terminal className="size-3.5 text-yellow-500 shrink-0" />;
    }

    const codeExts = ["ts", "tsx", "js", "jsx", "py", "go", "rs", "java", "php", "cs", "cpp", "c", "rb"];
    if (ext && codeExts.includes(ext)) {
      return <FileCode className="size-3.5 text-blue-400 shrink-0" />;
    }

    if (ext === "md" || ext === "txt") {
      return <FileSpreadsheet className="size-3.5 text-zinc-400 shrink-0" />;
    }

    return <File className="size-3.5 text-zinc-500 shrink-0" />;
  };

  return (
    <div className="space-y-1">
      {/* Node Row */}
      <div
        onClick={handleToggle}
        style={{ paddingLeft: `${depth * 14}px` }}
        className={`flex items-center justify-between py-1.5 px-2.5 rounded-md text-[11px] font-mono transition-all select-none cursor-pointer ${
          isDir ? "hover:bg-neutral-900/60 text-zinc-300" : "hover:bg-neutral-900/30 text-zinc-400"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3.5 shrink-0 flex items-center justify-center">
            {isDir ? (
              isOpen ? (
                <ChevronDown className="size-3 text-zinc-500" />
              ) : (
                <ChevronRight className="size-3 text-zinc-500" />
              )
            ) : null}
          </span>

          {isDir ? (
            isOpen ? (
              <FolderOpen className="size-3.5 text-blue-400 shrink-0" />
            ) : (
              <Folder className="size-3.5 text-blue-500 shrink-0" />
            )
          ) : (
            getFileIcon(node.name)
          )}

          <span className="truncate" title={node.path}>
            {node.name}
          </span>
        </div>

        {!isDir && node.size !== undefined && (
          <span className="text-[9px] text-zinc-600 font-mono pl-3 shrink-0">
            {formatBytes(node.size)}
          </span>
        )}
      </div>

      {/* Children list */}
      {isDir && isOpen && node.children && node.children.length > 0 && (
        <div className="relative">
          {/* Vertical indentation line */}
          <div
            style={{ left: `${depth * 14 + 14}px` }}
            className="absolute top-0 bottom-0 w-[1px] bg-neutral-900/80"
          />
          <div className="space-y-0.5">
            {node.children.map((child) => (
              <FileNode key={child.path} node={child} depth={depth + 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function FileStructure({ tree }: FileStructureProps) {
  return (
    <Card className="glass-card bg-neutral-900/10 border-neutral-800/80 p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
        <FolderOpen className="size-4 text-zinc-400" />
        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
          Interactive File tree Browser
        </h3>
      </div>
      <div className="max-h-[350px] overflow-y-auto pr-1 space-y-0.5">
        {tree && tree.length > 0 ? (
          tree.map((node) => <FileNode key={node.path} node={node} depth={0} />)
        ) : (
          <p className="text-xs text-zinc-550 italic">No directory nodes scanned.</p>
        )}
      </div>
    </Card>
  );
}
