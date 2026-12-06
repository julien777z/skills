import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const HATCH = "repeating-linear-gradient(135deg, hsl(var(--border)) 0 2px, transparent 2px 7px)";

const trackVariants = cva("", {
  variants: {
    kind: {
      gap: "flex shrink-0 items-center justify-center border-x border-dashed px-1",
      span: "relative min-w-0",
      lane: "relative h-8 border-border/60 border-l",
      axis: "relative h-5",
      "dated-axis": "relative h-9",
    },
  },
});

export type TrackProps = VariantProps<typeof trackVariants> & { width?: string; grow?: number; hatched?: boolean; children?: ReactNode };

export function Track({ kind, width, grow, hatched = false, children }: TrackProps) {
  return (
    <div
      className={cn(trackVariants({ kind }))}
      style={{ width, backgroundImage: hatched ? HATCH : undefined, ...(grow !== undefined && { flexGrow: grow, flexBasis: 0 }) }}
    >
      {children}
    </div>
  );
}
