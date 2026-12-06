import * as React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@dashboard/components/ui/card";
import { DialogTitle } from "@dashboard/components/ui/dialog";
import { CountChip } from "@dashboard/components/count-chip";
import { Fold } from "@dashboard/components/fold";
import { Text } from "@dashboard/components/text";
import { TONE_FILL } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import { useFoldHash } from "@dashboard/hooks/use-filter-hash";
import type { Tone } from "@dashboard/types";

export type SectionOptions = { hideCount: boolean; collapsed?: boolean; storageKey: string };

export const SectionOptionsContext = React.createContext<SectionOptions>({ hideCount: false, storageKey: "" });

export const InDialogContext = React.createContext(false);

export function decisionNote(open: number): string {
  return open === 0 ? "all resolved" : `${open} open`;
}

export function SectionCard({ title, count, total, countNote, tone, icon: Icon, small, className, children }: {
  title: string;
  count?: number;
  total?: number;
  countNote?: string;
  tone?: Tone;
  icon?: React.ComponentType<{ className?: string }>;
  small?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { hideCount, collapsed, storageKey } = React.useContext(SectionOptionsContext);
  const inDialog = React.useContext(InDialogContext);
  const fold = useFoldHash(title, !collapsed);
  const lead = (
    <>
      {tone && <span className={cn("size-2 shrink-0 rounded-full", TONE_FILL[tone])} />}
      {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
    </>
  );
  const titleSize = small ? "text-sm" : "text-base";
  const chip = count !== undefined && !hideCount && <CountChip count={count} total={total} note={countNote} />;

  if (inDialog) {
    return (
      <div className={cn("min-w-0 space-y-4", className)}>
        <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
          <DialogTitle className={cn("flex items-center gap-2", titleSize)}>
            {lead}
            <span>
              <Text value={title} />
            </span>
            {chip}
          </DialogTitle>
        </div>
        {children}
      </div>
    );
  }

  if (!small) {
    return (
      <Card className={cn("min-w-0", className)}>
        <Fold
          storageKey={`section:${storageKey}:${title}`}
          state={fold}
          title={title}
          lead={lead}
          trail={chip}
          triggerClassName={cn("p-5 pb-3 font-semibold", titleSize)}
        >
          <CardContent>{children}</CardContent>
        </Fold>
      </Card>
    );
  }

  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
        <CardTitle className={cn("flex items-center gap-2", titleSize)}>
          {lead}
          <span>
            <Text value={title} />
          </span>
          {chip}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
