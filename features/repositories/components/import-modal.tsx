"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { githubUrlSchema } from "../validation";
import { useImportRepository } from "../hooks/use-repositories";
import { StagedLoader } from "./staged-loader";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle, Plus, Info } from "lucide-react";

const schema = z.object({
  url: githubUrlSchema,
});

type FormValues = z.infer<typeof schema>;

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ImportModal({ isOpen, onClose, onSuccess }: ImportModalProps) {
  const { stage, progress, error, importRepository, reset } = useImportRepository(() => {
    onSuccess();
    onClose();
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset: resetForm,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      url: "",
    },
  });

  // Reset states when modal closes or opens
  useEffect(() => {
    if (!isOpen) {
      reset();
      resetForm();
    }
  }, [isOpen, reset, resetForm]);

  const onSubmit = (values: FormValues) => {
    importRepository(values.url);
  };

  const handleQuickImport = (url: string) => {
    setValue("url", url);
  };

  const isImporting = stage !== "idle" && stage !== "error" && stage !== "success";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isImporting && onClose()}>
      <DialogContent className="glass-panel border border-white/10 max-w-md p-6 bg-neutral-950/95 shadow-2xl rounded-2xl text-white">
        <DialogHeader className="pb-4 select-none">
          <DialogTitle className="text-lg font-semibold text-white tracking-tight">
            Import GitHub Repository
          </DialogTitle>
          <DialogDescription className="text-zinc-400 text-xs mt-1">
            Provide the URL of a public repository to fetch details and configure scanning.
          </DialogDescription>
        </DialogHeader>

        {stage === "idle" || stage === "error" ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {stage === "error" && error && (
              <div className="flex items-start gap-2.5 bg-red-950/40 border border-red-900/40 p-3 rounded-lg text-xs text-red-400">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="repo-url" className="text-zinc-300 text-xs font-medium select-none">
                GitHub Repository URL
              </Label>
              <Input
                id="repo-url"
                type="text"
                placeholder="https://github.com/owner/repo"
                className="glass-input h-9 px-3 text-sm text-white"
                {...register("url")}
                disabled={isImporting}
              />
              {errors.url && (
                <span className="text-red-400 text-[10px] mt-0.5">{errors.url.message}</span>
              )}
            </div>

            {/* Quick Link Templates */}
            <div className="bg-neutral-900/40 border border-neutral-900 rounded-xl p-3 select-none">
              <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-500 flex items-center gap-1 mb-2">
                <Info className="size-3 text-zinc-600" />
                <span>Sample Repositories</span>
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickImport("https://github.com/vercel/next.js")}
                  className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 text-zinc-300 px-2 py-1 rounded transition-all"
                >
                  next.js
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickImport("https://github.com/facebook/react")}
                  className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 text-zinc-300 px-2 py-1 rounded transition-all"
                >
                  react
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickImport("https://github.com/microsoft/vscode")}
                  className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 text-zinc-300 px-2 py-1 rounded transition-all"
                >
                  vscode
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 select-none">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isImporting}
                className="hover:bg-neutral-900 text-zinc-400 hover:text-white text-xs h-9 px-4 rounded-lg transition-all"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isImporting}
                className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 px-4 rounded-lg transition-all shadow-md active:scale-[0.98] flex items-center gap-1.5"
              >
                <Plus className="size-4 text-neutral-950" />
                <span>Link Repository</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="py-4">
            <StagedLoader stage={stage} progress={progress} error={error} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
