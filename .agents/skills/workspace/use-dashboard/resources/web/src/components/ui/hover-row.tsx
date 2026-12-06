import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@dashboard/lib/utils";

const rowVariants = cva("text-left text-sm", {
  variants: {
    layout: {
      block: "block w-full rounded-md px-2 py-1.5 transition-opacity",
      lane: "flex min-h-8 w-full min-w-0 items-center gap-2 px-2 py-1",
    },
    active: { true: "bg-muted/50" },
    dimmed: { true: "opacity-30" },
    interactive: { true: "group cursor-pointer rounded-md hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-hidden" },
  },
});

export type HoverRowProps = Omit<VariantProps<typeof rowVariants>, "interactive"> & {
  onActivate?: () => void;
  onOpen?: () => void;
  children: ReactNode;
};

export function HoverRow({ layout, active, dimmed, onActivate, onOpen, children }: HoverRowProps) {
  if (onOpen) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        className={cn(rowVariants({ layout, active, dimmed, interactive: true }))}
        onPointerEnter={onActivate}
        onFocus={onActivate}
        onClick={onOpen}
      >
        {children}
      </button>
    );
  }

  return (
    <div className={cn(rowVariants({ layout, active, dimmed }))} onPointerEnter={onActivate}>
      {children}
    </div>
  );
}
