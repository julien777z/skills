import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@dashboard/lib/utils";

const panelVariants = cva("min-w-0 rounded-xl border bg-card text-card-foreground shadow-xs", {
  variants: { padding: { none: "", content: "p-5" } },
  defaultVariants: { padding: "none" },
});

export type PanelProps = VariantProps<typeof panelVariants> & { children: ReactNode };

export function Panel({ padding, children }: PanelProps) {
  return <div className={cn(panelVariants({ padding }))}>{children}</div>;
}
