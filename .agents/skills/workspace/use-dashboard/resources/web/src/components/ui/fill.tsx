import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";

const fillVariants = cva("", {
  variants: {
    shape: {
      swatch: "size-2.5 shrink-0 rounded-sm",
      dot: "size-1.5 rounded-full bg-current",
      track: "mt-1 block h-2 overflow-hidden rounded-full bg-muted",
      meter: "flex h-2.5 overflow-hidden rounded-full bg-secondary",
      segments: "flex h-2.5 gap-1",
      bar: "block h-full rounded-full transition-[width] duration-500",
      segment: "h-full rounded-sm",
      span: "absolute top-1.5 h-5 rounded-[3px] outline-hidden ring-offset-1 ring-offset-card transition-opacity focus-visible:ring-2 focus-visible:ring-ring",
    },
  },
});

export type FillProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "style" | "color"> &
  VariantProps<typeof fillVariants> & {
    tone?: Tone;
    color?: string;
    empty?: "secondary" | "series";
    width?: string;
    left?: string;
    grow?: number;
    minWidth?: string | number;
    children?: ReactNode;
  };

export function Fill({ shape, tone, color, empty, width, left, grow, minWidth, ...props }: FillProps) {
  const toneFill = tone
    ? TONES[tone].fill
    : empty === "secondary"
      ? "bg-secondary"
      : empty === "series"
        ? "bg-[hsl(var(--series-1))]"
        : undefined;

  return (
    <span
      className={cn(fillVariants({ shape }), toneFill)}
      style={{ backgroundColor: color, width, left, minWidth, ...(grow !== undefined && { flexGrow: grow, flexBasis: 0 }) }}
      {...props}
    />
  );
}
