"use client";

import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="flex flex-col items-center gap-3 select-none">
        <Loader2 className="size-8 animate-spin text-white" />
        <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
          Loading Codebase MRI...
        </p>
      </div>
    </div>
  );
}
