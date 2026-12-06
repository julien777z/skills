import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@dashboard/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive/15 text-destructive",
        warning: "border-transparent bg-warning/15 text-warning",
        success: "border-transparent bg-success/15 text-success",
        info: "border-transparent bg-info/15 text-info",
        done: "border-transparent bg-done/15 text-done",
        "tone-sky": "border-transparent bg-tone-sky/15 text-tone-sky",
        "tone-fuchsia": "border-transparent bg-tone-fuchsia/15 text-tone-fuchsia",
        "tone-cyan": "border-transparent bg-tone-cyan/15 text-tone-cyan",
        "tone-teal": "border-transparent bg-tone-teal/15 text-tone-teal",
        "tone-lime": "border-transparent bg-tone-lime/15 text-tone-lime",
        "tone-yellow": "border-transparent bg-tone-yellow/15 text-tone-yellow",
        "tone-brown": "border-transparent bg-tone-brown/15 text-tone-brown",
        "tone-olive": "border-transparent bg-tone-olive/15 text-tone-olive",
        "tone-indigo": "border-transparent bg-tone-indigo/15 text-tone-indigo",
        "tone-plum": "border-transparent bg-tone-plum/15 text-tone-plum",
        "tone-forest": "border-transparent bg-tone-forest/15 text-tone-forest",
        "tone-violet": "border-transparent bg-tone-violet/15 text-tone-violet",
        "tone-magenta": "border-transparent bg-tone-magenta/15 text-tone-magenta",
        "tone-tan": "border-transparent bg-tone-tan/15 text-tone-tan",
        "tone-slate": "border-transparent bg-tone-slate/15 text-tone-slate",
        outline: "text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
