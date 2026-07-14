"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Folder, Layers, Sliders, Cpu, Activity, Settings } from "lucide-react";

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!isOpen) return null;

  const items = [
    { name: "Go to Dashboard", path: "/dashboard", icon: Activity },
    { name: "View Connected Repositories", path: "/dashboard/repositories", icon: Folder },
    { name: "View Architecture blueprints", path: "/dashboard/architecture", icon: Layers },
    { name: "View Technical Debt MRI", path: "/dashboard/debt", icon: Activity },
    { name: "View AI Codebase Intelligence", path: "/dashboard/analysis", icon: Cpu },
    { name: "Open Impact Simulator", path: "/dashboard/simulator", icon: Sliders },
    { name: "Configure Settings", path: "/dashboard/settings", icon: Settings },
  ];

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleNavigate = (path: string) => {
    router.push(path);
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-28 px-4 select-none">
      <div className="w-full max-w-lg bg-neutral-950 border border-neutral-850 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 border-b border-neutral-900 h-12">
          <Search className="size-4 text-zinc-550 shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Search commands, tools, or pages... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder-zinc-550 focus:outline-none"
          />
        </div>

        {/* Results List */}
        <div className="p-2 max-h-72 overflow-y-auto">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleNavigate(item.path)}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-neutral-900/60 transition-all flex items-center gap-3 text-xs select-none"
                >
                  <Icon className="size-4 text-zinc-500 shrink-0" />
                  <span>{item.name}</span>
                </button>
              );
            })
          ) : (
            <div className="p-4 text-center text-xs text-zinc-500 font-mono">
              No pages or commands matching search criteria.
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-neutral-900 bg-neutral-950/40 text-[9px] font-mono text-zinc-650 flex justify-between uppercase tracking-wider">
          <span>Navigate: ↵ Enter</span>
          <span>Close: Esc</span>
        </div>
      </div>
    </div>
  );
}
