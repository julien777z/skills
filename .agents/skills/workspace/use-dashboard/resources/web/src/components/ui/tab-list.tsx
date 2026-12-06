import type { ReactNode } from "react";

export function TabList({ navigation = false, label, children }: { navigation?: boolean; label?: string; children: ReactNode }) {
  const Tag = navigation ? "nav" : "div";

  return (
    <Tag
      role={navigation ? undefined : "tablist"}
      aria-label={label}
      className="inline-flex h-9 max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-1 text-muted-foreground"
    >
      {children}
    </Tag>
  );
}
