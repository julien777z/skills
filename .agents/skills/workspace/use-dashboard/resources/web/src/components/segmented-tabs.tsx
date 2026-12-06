import * as React from "react";

import { cn } from "@dashboard/lib/utils";

export const SEGMENTED_TABS_CLASS = "max-w-full items-center rounded-lg bg-muted p-1 text-muted-foreground";

export function segmentedTabClass(selected: boolean): string {
  return cn(
    "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors hover:text-foreground",
    selected && "bg-background text-foreground shadow-sm",
  );
}

export function SegmentedTabs<Key extends string | number>({ tabs, active, onSelect, className }: {
  tabs: { key: Key; label: React.ReactNode }[];
  active: Key;
  onSelect: (key: Key) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("inline-flex h-9 gap-1", SEGMENTED_TABS_CLASS, className)}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={tab.key === active}
          onClick={() => onSelect(tab.key)}
          className={segmentedTabClass(tab.key === active)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
