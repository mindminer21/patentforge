import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "outline" | "secondary" | "destructive" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        {
          "bg-slate-900 text-white": variant === "default",
          "border border-slate-300 text-slate-700": variant === "outline",
          "bg-slate-100 text-slate-700": variant === "secondary",
          "bg-red-100 text-red-700": variant === "destructive",
          "bg-yellow-100 text-yellow-700": variant === "warning",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
