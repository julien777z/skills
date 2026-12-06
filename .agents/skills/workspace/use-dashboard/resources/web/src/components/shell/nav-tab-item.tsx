import { Flex } from "@dashboard/components/layout/flex";
import { CountChip } from "@dashboard/components/section/count-chip";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { Tab } from "@dashboard/components/ui/tab";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import type { Label, NavTab } from "@dashboard/types";

function TabStatus({ status }: { status: Label }) {
  const tone = useLabelTone(status.label, status.tone);

  return (
    <Flex as="span" align="center" title={status.label.split("`").join("")}>
      <ToneDot tone={tone} />
      <Type hidden>
        <WithoutReferences>
          <Text value={status.label} />
        </WithoutReferences>
      </Type>
    </Flex>
  );
}

export function NavTabItem({ tab, active, look }: { tab: NavTab; active: boolean; look: "bar" | "segmented" }) {
  return (
    <Tab look={look} href={tab.href} selected={active} highlight={tab.highlight} disabledReason={tab.disabled}>
      <WithoutReferences>
        <Text value={tab.title} />
      </WithoutReferences>
      {tab.status && <TabStatus status={tab.status} />}
      {!tab.disabled && tab.count ? <CountChip count={tab.count} /> : null}
    </Tab>
  );
}
