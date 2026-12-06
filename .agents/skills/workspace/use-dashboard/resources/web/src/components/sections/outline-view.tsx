import { Box } from "@dashboard/components/layout/box";
import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { Fold } from "@dashboard/components/section/fold";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { keyed } from "@dashboard/lib/keys";
import { SectionScope } from "@dashboard/lib/sections";
import type { OutlineSection } from "@dashboard/types";
import { useContext } from "react";

export function OutlineView({ section }: { section: OutlineSection }) {
  const scope = useContext(SectionScope);
  const total = section.groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <SectionCard title={section.title} count={total}>
      <Grid columns="groups" align="start" gap="lg">
        {keyed(section.groups, (group) => group.title).map(({ key, item: group, position: groupIndex }) => (
          <Box key={key} border="all" radius="lg" padding="md">
            <Box paddingBottom="3xs">
              <Type as="p" size="sm" weight="semibold">
                <Text value={group.title} />
              </Type>
            </Box>
            <Stack divided>
              {keyed(group.items, (item) => item.title).map(({ key: itemKey, item, position }) => (
                <Fold
                  key={itemKey}
                  look="row"
                  storageKey={`outline:${scope}:${section.title}:${groupIndex}:${position}`}
                  title={item.title}
                  lead={item.tone && <ToneDot tone={item.tone} />}
                >
                  <Type as="p" size="xs" leading="5" tone="muted">
                    <Text value={item.detail} />
                  </Type>
                </Fold>
              ))}
            </Stack>
          </Box>
        ))}
      </Grid>
    </SectionCard>
  );
}
