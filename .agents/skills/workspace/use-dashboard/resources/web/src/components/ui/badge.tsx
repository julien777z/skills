import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

const badgeVariants = cva("shrink-0 border transition-colors [&_svg]:shrink-0", {
  variants: {
    shape: {
      label: "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium [&_svg]:size-3",
      status: "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium [&_svg]:size-3",
      pill: "inline-block whitespace-nowrap rounded px-1 py-0.5 align-middle text-[0.85em] leading-none font-medium",
      reference:
        "inline-flex items-center gap-1 rounded px-1 py-0.5 align-text-bottom font-mono text-[0.85em] font-medium leading-none [&_svg]:size-3.5",
    },
    outline: { true: "text-foreground", false: "border-transparent" },
    linked: { true: "text-link" },
    quiet: { true: "font-normal" },
    interactive: { true: "hover:bg-accent" },
  },
  defaultVariants: { shape: "label", outline: false },
});

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "style"> &
  VariantProps<typeof badgeVariants> & { tone?: Tone };

export function Badge({ tone = "neutral", shape, outline, linked, quiet, interactive, ...props }: BadgeProps) {
  return (
    <span
      data-badge=""
      className={cn(badgeVariants({ shape, outline, linked, quiet, interactive }), !outline && TONES[tone].badge)}
      {...props}
    />
  );
}
