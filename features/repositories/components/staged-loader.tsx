"use client";

import React from "react";
import { ImportState } from "../types";
import { Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface StagedLoaderProps {
  stage: ImportState["stage"];
  progress: number;
  error: string | null;
}

const stageDetails = {
  idle: { text: "Awaiting URL submission...", color: "text-zinc-500" },
  connecting: { text: "Establishing secure connection to GitHub REST API...", color: "text-blue-400" },
  fetching: { text: "Downloading codebase metadata and parameters...", color: "text-indigo-400" },
  saving: { text: "Writing repository record to Supabase cluster...", color: "text-purple-400" },
  preparing: { text: "Configuring diagnostic workspace environments...", color: "text-teal-400" },
  success: { text: "Repository successfully linked! Redirecting...", color: "text-emerald-400" },
  error: { text: "Process interrupted by validation errors.", color: "text-red-400" },
};

export function StagedLoader({ stage, progress, error }: StagedLoaderProps) {
  const current = stageDetails[stage];

  return (
    <div className="space-y-6 select-none">
      {/* Progress Track */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-[10px] font-mono tracking-wider text-zinc-500">
          <span className="uppercase">Import Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full bg-neutral-900 border border-neutral-800/80 rounded-full overflow-hidden relative">
          <motion.div
            className={`h-full rounded-full ${
              stage === "error"
                ? "bg-red-500"
                : stage === "success"
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-blue-500 via-purple-500 to-teal-400"
            }`}
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Stage Status Display */}
      <div className="glass-panel p-4 border-white/5 bg-neutral-900/30 rounded-xl min-h-[72px] flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.p
              key={stage}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className={`text-xs font-medium truncate ${current.color}`}
            >
              {stage === "error" && error ? error : current.text}
            </motion.p>
          </AnimatePresence>
          <p className="text-[10px] text-zinc-500 mt-1 font-mono uppercase tracking-wider">
            Stage: {stage}
          </p>
        </div>

        <div className="shrink-0">
          {stage === "success" ? (
            <div className="p-1 bg-emerald-950/40 border border-emerald-900/40 rounded-lg text-emerald-400">
              <CheckCircle2 className="size-5" />
            </div>
          ) : stage === "error" ? (
            <div className="p-1 bg-red-950/40 border border-red-900/40 rounded-lg text-red-400">
              <AlertTriangle className="size-5" />
            </div>
          ) : stage !== "idle" ? (
            <Loader2 className="size-5 text-zinc-400 animate-spin" />
          ) : null}
        </div>
      </div>

      {/* Visual Checklist */}
      <div className="grid grid-cols-2 gap-2.5 text-[10px] font-mono">
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-1.5 rounded-full ${progress >= 10 ? "bg-blue-500 animate-pulse" : "bg-neutral-800"}`} />
          <span>Handshake APIs</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-1.5 rounded-full ${progress >= 40 ? "bg-indigo-500 animate-pulse" : "bg-neutral-800"}`} />
          <span>Extract Params</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-1.5 rounded-full ${progress >= 70 ? "bg-purple-500 animate-pulse" : "bg-neutral-800"}`} />
          <span>Supabase Write</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-1.5 rounded-full ${progress >= 90 ? "bg-teal-400 animate-pulse" : "bg-neutral-800"}`} />
          <span>Config Scanner</span>
        </div>
      </div>
    </div>
  );
}
