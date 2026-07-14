"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service if needed
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="glass-panel border border-white/10 rounded-2xl p-8 max-w-md w-full text-center">
        <div className="p-3 bg-red-950/40 border border-red-900/40 text-red-400 rounded-full w-fit mx-auto mb-5 select-none">
          <AlertTriangle className="size-6 text-red-400" />
        </div>
        <h2 className="text-lg font-semibold text-white tracking-tight select-none">
          System Exception
        </h2>
        <p className="text-zinc-500 text-xs mt-2 leading-relaxed select-none">
          An unexpected error occurred while resolving your codebase diagnostics.
        </p>
        
        <div className="bg-neutral-900 border border-neutral-850 rounded-lg p-3 text-[10px] text-zinc-500 font-mono text-left my-5 overflow-auto max-h-[100px] select-text">
          {error.message || "Unhandled route runtime failure."}
        </div>

        <Button
          onClick={() => reset()}
          className="w-full bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 rounded-lg shadow-md transition-all active:scale-[0.98]"
        >
          Reset Application State
        </Button>
      </div>
    </div>
  );
}
