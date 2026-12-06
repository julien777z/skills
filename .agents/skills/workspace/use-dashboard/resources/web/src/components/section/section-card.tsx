import { Title } from "@radix-ui/react-dialog";
import type { LucideIcon } from "lucide-react";
import { type ReactNode, useContext } from "react";

import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { CountChip } from "@dashboard/components/section/count-chip";
import { Fold } from "@dashboard/components/section/fold";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Panel } from "@dashboard/components/ui/panel";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { useFoldHash } from "@dashboard/hooks/use-filter-hash";
import { InDialogContext, SectionOptionsContext } from "@dashboard/lib/sections";
import type { Tone } from "@dashboard/types";

function SectionTitle({ title, lead, chip, small }: { title: string; lead: ReactNode; chip: ReactNode; small: boolean }) {
  return (
    <Flex align="center" gap="sm">
      {lead}
      <Type size={small ? "sm" : "base"} weight="semibold" leading="none" tracking="tight">
        <Text value={title} />
      </Type>
      {chip}
    </Flex>
  );
}

export function SectionCard({
  title,
  count,
  total,
  countNote,
  tone,
  icon: Icon,
  small = false,
  children,
}: {
  title: string;
  count?: number;
  total?: number;
  countNote?: string;
  tone?: Tone;
  icon?: LucideIcon;
  small?: boolean;
  children: ReactNode;
}) {
  const { hideCount, collapsed, storageKey } = useContext(SectionOptionsContext);
  const inDialog = useContext(InDialogContext);
  const fold = useFoldHash(title, !collapsed);
  const lead = (
    <>
      {tone && <ToneDot tone={tone} />}
      {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" />}
    </>
  );
  const chip = count !== undefined && !hideCount && <CountChip count={count} total={total} note={countNote} />;

  if (inDialog) {
    return (
      <Stack gap="xl">
        <Box paddingRight="dialog">
          <Title asChild>
            <h2>
              <SectionTitle title={title} lead={lead} chip={chip} small={small} />
            </h2>
          </Title>
        </Box>
        {children}
      </Stack>
    );
  }

  if (!small) {
    return (
      <Panel>
        <Fold look="section" storageKey={`section:${storageKey}:${title}`} state={fold} title={title} lead={lead} trail={chip}>
          {children}
        </Fold>
      </Panel>
    );
  }

  return (
    <Panel>
      <Box padding="lg" paddingBottom="lg">
        <SectionTitle title={title} lead={lead} chip={chip} small />
      </Box>
      <Box paddingX="xl" paddingBottom="xl">
        {children}
      </Box>
    </Panel>
  );
}
