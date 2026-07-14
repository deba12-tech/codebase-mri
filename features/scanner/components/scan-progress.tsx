"use client";

import React from "react";
import { ScannerProgressState } from "../types";
import { Loader2, CheckCircle2, AlertTriangle, Cpu, HardDrive, Library, FileCode } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ScanProgressProps {
  progressState: ScannerProgressState;
}

const stageConfigs = {
  idle: { text: "Scanner initialized. Ready to compile codebase DNA.", color: "text-zinc-500", icon: Cpu },
  reading: { text: "Downloading codebase directories and file indices...", color: "text-blue-400", icon: HardDrive },
  analyzing: { text: "Measuring directory depth and calculating lines of code...", color: "text-indigo-400", icon: FileCode },
  detecting: { text: "Scanning configurations for databases and styling frameworks...", color: "text-purple-400", icon: Library },
  building: { text: "Structuring repository dependency tree and final reports...", color: "text-teal-400", icon: Cpu },
  completed: { text: "Codebase analysis completed. Loading overview dashboard...", color: "text-emerald-400", icon: CheckCircle2 },
  failed: { text: "Analysis failed. Ensure branch exists and codebase is accessible.", color: "text-red-400", icon: AlertTriangle },
};

export function ScanProgress({ progressState }: ScanProgressProps) {
  const { stage, progress, error } = progressState;
  const current = stageConfigs[stage];
  const IconComponent = current.icon;

  return (
    <div className="max-w-md w-full glass-panel p-6 border-white/5 bg-neutral-950/40 rounded-2xl shadow-2xl space-y-6 select-none mx-auto">
      <div className="text-center space-y-2">
        <h3 className="text-base font-bold tracking-tight text-white">Repository Scanner</h3>
        <p className="text-xs text-zinc-500">Static architectural scanner & dependency analyzer.</p>
      </div>

      {/* Progress Track */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-[10px] font-mono tracking-wider text-zinc-500">
          <span className="uppercase">Scanning Codebase</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full bg-neutral-900 border border-neutral-800 rounded-full overflow-hidden relative">
          <motion.div
            className={`h-full rounded-full ${
              stage === "failed"
                ? "bg-red-500"
                : stage === "completed"
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-blue-500 via-purple-500 to-teal-400"
            }`}
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Step details box */}
      <div className="bg-neutral-900/30 border border-neutral-900 rounded-xl p-4 min-h-[80px] flex items-center gap-4">
        <div className={`p-2.5 bg-neutral-900 border border-neutral-850 rounded-lg shrink-0 ${current.color}`}>
          {stage !== "completed" && stage !== "failed" && stage !== "idle" ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <IconComponent className="size-5" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.p
              key={stage}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className={`text-xs font-medium leading-relaxed ${current.color}`}
            >
              {stage === "failed" && error ? error : current.text}
            </motion.p>
          </AnimatePresence>
          <p className="text-[9px] text-zinc-600 mt-1 font-mono uppercase tracking-wider">
            Engine State: {stage}
          </p>
        </div>
      </div>

      {/* Structured Checklist */}
      <div className="grid grid-cols-2 gap-3 text-[10px] font-mono border-t border-neutral-900/60 pt-4">
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-2 rounded-full ${progress >= 10 ? "bg-blue-500" : "bg-neutral-800"}`} />
          <span>Read Repository Tree</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-2 rounded-full ${progress >= 35 ? "bg-indigo-500" : "bg-neutral-800"}`} />
          <span>Calculate File Stats</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-2 rounded-full ${progress >= 65 ? "bg-purple-500" : "bg-neutral-800"}`} />
          <span>Detect Framework Stack</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500">
          <span className={`size-2 rounded-full ${progress >= 85 ? "bg-teal-400" : "bg-neutral-800"}`} />
          <span>Build Repository DNA</span>
        </div>
      </div>
    </div>
  );
}
