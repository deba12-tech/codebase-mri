"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Home,
  FolderGit,
  Cpu,
  AlertTriangle,
  BookOpen,
  GitMerge,
  FileText,
  Settings,
  Sliders,
  Layers,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface NavigationItem {
  name: string;
  href: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavigationItem[] = [
  { name: "Dashboard Command Center", href: "/dashboard", description: "Unified codebase overview and KPI metrics", icon: Home },
  { name: "Connected Repositories", href: "/dashboard/repositories", description: "Manage linked codebases", icon: FolderGit },
  { name: "Codebase Analysis", href: "/dashboard/analysis", description: "Verify syntax and AI intelligence", icon: Cpu },
  { name: "Dependency Graph", href: "/dashboard/graph", description: "Interactive structural map", icon: GitMerge },
  { name: "Architecture Layout", href: "/dashboard/architecture", description: "System component blueprints", icon: Layers },
  { name: "Learning Roadmap", href: "/dashboard/learning", description: "Developer codebase onboarding", icon: BookOpen },
  { name: "Technical Debt", href: "/dashboard/debt", description: "Calculated structural compromises", icon: AlertTriangle },
  { name: "Impact Simulator", href: "/dashboard/simulator", description: "Simulate architecture modifications", icon: Sliders },
  { name: "Reports", href: "/dashboard/reports", description: "Exportable audits and spreadsheets", icon: FileText },
  { name: "Settings", href: "/dashboard/settings", description: "Workspace preferences", icon: Settings },
];

export function SearchDialog({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredItems = navItems.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.description.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = useCallback((href: string) => {
    router.push(href);
    onClose();
    setQuery("");
  }, [router, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex].href);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, handleSelect]);


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="glass-panel border border-white/10 max-w-lg p-0 bg-neutral-950/95 overflow-hidden shadow-2xl rounded-xl">
        <DialogTitle className="sr-only">Search and navigate</DialogTitle>
        <div className="flex items-center border-b border-neutral-800/80 px-4 py-3 gap-2.5">
          <Search className="size-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a page or feature to navigate..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent border-0 outline-none text-sm text-white placeholder-zinc-500 focus:ring-0 focus:outline-none"
            autoFocus
          />
          <kbd className="hidden sm:inline-block bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-[10px] text-zinc-400 font-mono">
            ESC
          </kbd>
        </div>

        <div className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1">
          {filteredItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-zinc-500">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.href}
                  onClick={() => handleSelect(item.href)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all ${
                    isSelected
                      ? "bg-neutral-800/60 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <div className={`p-1.5 rounded-md ${
                    isSelected ? "bg-neutral-700 text-white" : "bg-neutral-900 text-zinc-400"
                  }`}>
                    <Icon className="size-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium text-white">{item.name}</div>
                    <div className="text-[10px] text-zinc-500 truncate mt-0.5">{item.description}</div>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] text-zinc-500 font-mono">↵ Enter</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
