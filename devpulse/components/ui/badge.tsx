import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={cn("rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-200", className)}>{children}</span>;
}
