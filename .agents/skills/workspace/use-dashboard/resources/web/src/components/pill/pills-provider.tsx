import { type ReactNode, useMemo } from "react";

import { Pill } from "@dashboard/components/pill/pill";
import { InlineBadgesProvider } from "@dashboard/components/text/inline-badges-provider";
import { LabelTones } from "@dashboard/lib/pills";
import type { Label } from "@dashboard/types";

export function PillsProvider({ pills, children }: { pills?: Label[]; children: ReactNode }) {
  const badges = useMemo(() => new Map((pills ?? []).map((pill) => [pill.label, <Pill key={pill.label} pill={pill} />])), [pills]);
  const tones = useMemo(() => new Map((pills ?? []).map((pill) => [pill.label, pill.tone])), [pills]);

  return (
    <LabelTones.Provider value={tones}>
      <InlineBadgesProvider badges={badges}>{children}</InlineBadgesProvider>
    </LabelTones.Provider>
  );
}
