import React from "react";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 glass-panel border border-white/5 rounded-2xl max-w-lg mx-auto my-8">
      <div className="p-4 bg-neutral-900/60 rounded-full border border-neutral-800 text-zinc-400 mb-5">
        <Icon className="size-8 text-zinc-400" />
      </div>
      <h3 className="text-lg font-semibold text-white tracking-tight">
        {title}
      </h3>
      <p className="text-zinc-500 text-xs mt-2 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="mt-6 bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium px-4 h-9 rounded-lg transition-all shadow-md active:scale-[0.98]"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
