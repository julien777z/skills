import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";

const tabVariants = cva("inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium", {
  variants: {
    look: {
      bar: "relative h-9 text-muted-foreground transition-colors after:absolute hover:text-foreground",
      segmented: "h-7 transition-colors hover:text-foreground",
    },
    selected: { true: "", false: "" },
    highlight: { true: "", false: "" },
    disabled: { true: "cursor-not-allowed text-muted-foreground/50 hover:text-muted-foreground/50", false: "" },
  },
  compoundVariants: [
    {
      look: "bar",
      selected: true,
      className: "text-foreground after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground",
    },
    { look: "bar", highlight: true, className: "text-foreground" },
    { look: "segmented", selected: true, className: "bg-background text-foreground shadow-sm" },
    { look: "segmented", selected: false, highlight: true, className: "bg-foreground/[0.07] hover:bg-foreground/11" },
  ],
  defaultVariants: { selected: false, highlight: false, disabled: false },
});

export type TabProps = VariantProps<typeof tabVariants> & {
  href?: string;
  onSelect?: () => void;
  disabledReason?: string;
  children: ReactNode;
};

export function Tab({ look, selected, highlight, href, onSelect, disabledReason, children }: TabProps) {
  if (disabledReason) {
    return (
      <span aria-disabled="true" title={disabledReason} className={cn(tabVariants({ look, disabled: true }))}>
        <Lock className="size-3.5" />
        {children}
      </span>
    );
  }

  if (href !== undefined) {
    return (
      <a href={href} aria-current={selected ? "page" : undefined} className={cn(tabVariants({ look, selected, highlight }))}>
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      role="tab"
      aria-selected={Boolean(selected)}
      onClick={onSelect}
      className={cn(tabVariants({ look, selected, highlight }))}
    >
      {children}
    </button>
  );
}
