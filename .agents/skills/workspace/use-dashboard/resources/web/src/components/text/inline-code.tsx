import { type ReactNode, useContext } from "react";

import { BreakAtSeparators } from "@dashboard/components/text/break-at-separators";
import { LinkedBadges, PlainBadges, Segmented } from "@dashboard/lib/references";

export function InlineCode({ value, children }: { value: string; children: ReactNode }) {
  const plain = useContext(PlainBadges);
  const linked = useContext(LinkedBadges);
  const badge = plain.get(value) ?? linked.get(value);

  if (badge) return <>{badge}</>;

  return (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] wrap-normal break-keep">
      <Segmented.Provider value>
        <BreakAtSeparators full={value}>{children}</BreakAtSeparators>
      </Segmented.Provider>
    </code>
  );
}
