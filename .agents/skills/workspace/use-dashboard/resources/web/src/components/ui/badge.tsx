import * as React from "react";
import { cva } from "class-variance-authority";

import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 [&_svg]:size-3 [&_svg]:shrink-0",
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  outline?: boolean;
}

function Badge({ className, tone = "neutral", outline = false, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants(), outline ? "text-foreground" : ["border-transparent", TONES[tone].badge], className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
