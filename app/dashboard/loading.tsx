import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="flex h-[300px] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2 select-none">
        <Loader2 className="size-6 animate-spin text-zinc-500" />
        <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
          Mapping Structure...
        </p>
      </div>
    </div>
  );
}
