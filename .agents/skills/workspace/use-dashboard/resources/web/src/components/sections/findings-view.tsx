import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { ItemEvidence } from "@dashboard/components/sections/item-evidence";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { keyed } from "@dashboard/lib/keys";
import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Finding, FindingsSection } from "@dashboard/types";
import { CircleCheck, TriangleAlert } from "lucide-react";

function FindingItem({ item }: { item: Finding }) {
  const resolved = item.tone === "good" || item.tone === "done";
  const Icon = resolved ? CircleCheck : TriangleAlert;
  const tone = item.tone ?? "muted";

  return (
    <Flex gap="lg">
      <Icon className={cn("mt-0.5 size-4 shrink-0", item.tone ? TONES[item.tone].text : "text-muted-foreground")} />
      <Type hidden>{resolved ? "Resolved" : "Issue"}</Type>
      <Type as="div" size="sm" grow>
        <Stack gap="xs">
          <Flex wrap align="start" justify="between" gap="lg" rowGap="none">
            <Type as="p" weight="medium" shrinkable>
              <Text value={item.title} />
            </Type>
            {item.meta && (
              <Type size="xs" weight="medium" tone={tone}>
                <Text value={item.meta} />
              </Type>
            )}
          </Flex>
          <ItemEvidence item={item} />
        </Stack>
      </Type>
    </Flex>
  );
}

export function FindingsView({ section }: { section: FindingsSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      <Stack gap="xl">
        {keyed(section.items, (item) => item.title).map(({ key, item }) => (
          <FindingItem key={key} item={item} />
        ))}
      </Stack>
    </SectionCard>
  );
}
