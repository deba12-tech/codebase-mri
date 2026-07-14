"use client";

import React, { useState } from "react";
import { Repository } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, GitFork, Trash2, Play, Calendar, ShieldCheck, Loader2 } from "lucide-react";
import Link from "next/link";

interface RepositoryCardProps {
  repository: Repository;
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>;
  onAnalyze: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function RepositoryCard({ repository, onDelete }: RepositoryCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete ${repository.repository_name}?`)) {
      setIsDeleting(true);
      const result = await onDelete(repository.id);
      if (!result.success) {
        alert(result.error ?? "Failed to delete repository.");
        setIsDeleting(false);
      }
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getLanguageColor = (lang: string | null) => {
    if (!lang) return "bg-zinc-655";
    const colors: Record<string, string> = {
      TypeScript: "bg-blue-500",
      JavaScript: "bg-yellow-500",
      Python: "bg-emerald-500",
      Go: "bg-cyan-500",
      Rust: "bg-orange-500",
      Java: "bg-red-500",
      PHP: "bg-purple-500",
      CSS: "bg-purple-400",
      HTML: "bg-orange-400",
    };
    return colors[lang] || "bg-blue-400";
  };

  return (
    <Card className="glass-card bg-neutral-900/20 border-neutral-800/80 hover:border-neutral-700/60 p-5 flex flex-col justify-between select-none">
      {/* Header (Owner/Repo Name and Status) */}
      <div className="space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="size-9 border border-neutral-800/60 rounded-lg bg-neutral-900 shrink-0">
              <AvatarImage src={repository.avatar || undefined} alt={repository.owner} />
              <AvatarFallback className="bg-neutral-800 text-white text-xs font-semibold rounded-lg uppercase">
                {repository.owner.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h4 className="text-xs font-mono text-zinc-550 tracking-tight truncate">
                {repository.owner}
              </h4>
              <Link href={`/dashboard/repositories/${repository.id}`} className="hover:underline">
                <h3 className="text-sm font-semibold text-white tracking-tight truncate mt-0.5">
                  {repository.repository_name}
                </h3>
              </Link>
            </div>
          </div>

          {/* Status Badge */}
          <div className="shrink-0">
            {repository.status === "pending" && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-medium bg-neutral-900 border border-neutral-800 text-zinc-450">
                <span className="size-1.5 rounded-full bg-zinc-500" />
                Pending
              </span>
            )}
            {repository.status === "analyzing" && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-medium bg-blue-950/40 border border-blue-900/40 text-blue-400">
                <span className="size-1.5 rounded-full bg-blue-400 animate-pulse" />
                Analyzing {repository.analysis_progress}%
              </span>
            )}
            {repository.status === "ready" && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-medium bg-emerald-950/40 border border-emerald-900/40 text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Completed
              </span>
            )}
            {repository.status === "error" && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-medium bg-red-950/40 border border-red-900/40 text-red-400">
                <span className="size-1.5 rounded-full bg-red-400" />
                Failed
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed min-h-[32px]">
          {repository.description || "No repository description provided."}
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {/* Languages, Stars, Forks, Dates */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-900/80 pt-4 text-[10px] text-zinc-500 font-mono">
          <div className="flex items-center gap-3">
            {repository.language && (
              <div className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${getLanguageColor(repository.language)}`} />
                <span>{repository.language}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Star className="size-3" />
              <span>{repository.stars}</span>
            </div>
            <div className="flex items-center gap-1">
              <GitFork className="size-3" />
              <span>{repository.forks}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Calendar className="size-3" />
            <span>{formatDate(repository.updated_at)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {repository.status === "ready" ? (
            <Link href={`/dashboard/repositories/${repository.id}`} className="flex-1">
              <Button
                className="w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-750 text-zinc-300 text-[10px] font-semibold h-8 rounded-lg flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="size-3.5 text-emerald-400" />
                <span>View DNA Overview</span>
              </Button>
            </Link>
          ) : (
            <Link href={`/dashboard/repositories/${repository.id}`} className="flex-1">
              <Button
                disabled={isDeleting}
                className="w-full bg-white hover:bg-zinc-200 text-neutral-950 text-[10px] font-semibold h-8 rounded-lg shadow transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
              >
                <Play className="size-3 fill-neutral-950" />
                <span>Run Analysis</span>
              </Button>
            </Link>
          )}

          <Button
            onClick={handleDelete}
            disabled={isDeleting}
            variant="outline"
            className="border-neutral-850 hover:border-red-900/40 hover:bg-red-950/20 text-zinc-400 hover:text-red-400 text-[10px] h-8 px-2 rounded-lg transition-all shrink-0 active:scale-[0.98]"
          >
            {isDeleting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
