import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="glass-panel border border-white/10 rounded-2xl p-8 max-w-md w-full text-center select-none">
        <div className="p-3 bg-neutral-900 border border-neutral-800 text-zinc-400 rounded-full w-fit mx-auto mb-5">
          <Compass className="size-6 text-zinc-400 animate-pulse" />
        </div>
        <h2 className="text-lg font-semibold text-white tracking-tight">
          404 - Route Lost
        </h2>
        <p className="text-zinc-500 text-xs mt-2 leading-relaxed">
          The requested module or routing endpoint does not exist in the architectural mapping of Codebase MRI.
        </p>
        <div className="mt-6">
          <Button
            render={<Link href="/dashboard" />}
            className="w-full bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 rounded-lg shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="size-4 text-neutral-950" />
            <span>Back to Dashboard</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
