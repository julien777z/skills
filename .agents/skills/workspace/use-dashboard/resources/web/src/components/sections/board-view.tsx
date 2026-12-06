import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { CountChip } from "@dashboard/components/section/count-chip";
import { Paged } from "@dashboard/components/section/paged";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { Badge } from "@dashboard/components/ui/badge";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { keyed } from "@dashboard/lib/keys";
import type { BoardCard, BoardSection } from "@dashboard/types";

function Card({ card }: { card: BoardCard }) {
  return (
    <Box border="all" radius="md" surface="card" padding="md">
      <Stack gap="2xs">
        <Type as="p" size="sm" weight="medium">
          <WebLink href={card.url} look="plain">
            <Text value={card.title} />
          </WebLink>
        </Type>
        {card.detail && (
          <Type as="p" size="xs" tone="muted">
            <Text value={card.detail} />
          </Type>
        )}
        {(card.tag || card.meta) && (
          <Box paddingTop="3xs">
            <Flex wrap align="center" justify="between" gap="sm">
              {card.tag ? (
                <Badge outline quiet>
                  <Text value={card.tag} />
                </Badge>
              ) : (
                <span />
              )}
              {card.meta && (
                <Type size="xs" tabular tone="muted">
                  <Text value={card.meta} />
                </Type>
              )}
            </Flex>
          </Box>
        )}
      </Stack>
    </Box>
  );
}

export function BoardView({ section }: { section: BoardSection }) {
  const total = section.columns.reduce((sum, column) => sum + column.items.length, 0);

  return (
    <SectionCard title={section.title} count={total}>
      <Grid columns="cards" align="start" gap="lg">
        {keyed(section.columns, (column) => column.title).map(({ key, item: column }) => (
          <Box key={key} border="all" radius="lg" surface="muted" padding="md">
            <Flex direction="column" gap="sm">
              <Flex align="center" gap="sm">
                <ToneDot tone={column.tone} />
                <Type size="sm" weight="medium" grow>
                  <Text value={column.title} />
                </Type>
                <CountChip count={column.items.length} />
              </Flex>
              {column.items.length ? (
                <Paged items={column.items} pageSize={column.page_size} label={column.title}>
                  {(cards) => keyed(cards, (card) => card.title).map(({ key: cardKey, item }) => <Card key={cardKey} card={item} />)}
                </Paged>
              ) : (
                <Box border="dashed" radius="md" paddingX="md" paddingY="xl">
                  <Type as="p" size="xs" tone="muted" align="center">
                    Nothing here.
                  </Type>
                </Box>
              )}
            </Flex>
          </Box>
        ))}
      </Grid>
    </SectionCard>
  );
}
