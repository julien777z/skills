import * as React from "react";

import { InlineBadgesProvider, Text, WithoutReferences } from "@dashboard/components/text";
import { Badge } from "@dashboard/components/ui/badge";
import { toneBadge } from "@dashboard/lib/tones";
import type { Label, Tone } from "@dashboard/types";

export function Pill({ pill }: { pill: Label }) {
  return (
    <Badge
      variant={toneBadge(pill.tone)}
      data-pill=""
      className="inline-block shrink-0 whitespace-nowrap rounded px-1 py-0.5 align-middle text-[0.85em] leading-none"
    >
      <WithoutReferences>
        <Text value={pill.label} />
      </WithoutReferences>
    </Badge>
  );
}

export function PillsProvider({ pills, children }: { pills?: Label[]; children: React.ReactNode }) {
  const badges = React.useMemo(() => new Map((pills ?? []).map((pill) => [pill.label, <Pill pill={pill} />])), [pills]);
  const tones = React.useMemo(() => new Map((pills ?? []).map((pill) => [pill.label, pill.tone])), [pills]);

  return (
    <LabelTones.Provider value={tones}>
      <InlineBadgesProvider badges={badges}>{children}</InlineBadgesProvider>
    </LabelTones.Provider>
  );
}

const LabelTones = React.createContext<Map<string, Tone | undefined>>(new Map());

export function usePillLabels(): Map<string, Tone | undefined> {
  return React.useContext(LabelTones);
}

export function useLabelTone(label: string, tone?: Tone): Tone | undefined {
  const tones = React.useContext(LabelTones);

  return tones.has(label.split("`").join("")) ? tones.get(label.split("`").join("")) : tone;
}
