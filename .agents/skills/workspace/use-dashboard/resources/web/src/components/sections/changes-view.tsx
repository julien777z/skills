import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { Pill } from "@dashboard/components/pill/pill";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Badge } from "@dashboard/components/ui/badge";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import { keyed } from "@dashboard/lib/keys";
import { CHANGE_TONES } from "@dashboard/lib/tones";
import type { Change, ChangeItem, ChangesSection, Label } from "@dashboard/types";

const CHANGE_LABELS: Record<Change, string> = { added: "Added", changed: "Changed", removed: "Removed" };

function ChangeBadge({ badge }: { badge: Label }) {
  return <Pill pill={{ label: badge.label, tone: useLabelTone(badge.label, badge.tone) }} />;
}

function ChangeRow({ item }: { item: ChangeItem }) {
  return (
    <Flex align="start" justify="between" gap="lg">
      <Stack gap="3xs">
        <Type as="p" size="sm" weight="medium">
          <Text value={item.name} />
          {item.badge && (
            <>
              {" "}
              <ChangeBadge badge={item.badge} />
            </>
          )}
        </Type>
        {item.detail && (
          <Type as="p" size="xs" tone="muted">
            <Text value={item.detail} />
          </Type>
        )}
      </Stack>
      {item.pill ? (
        <Type fixed>
          <ChangeBadge badge={item.pill} />
        </Type>
      ) : (
        item.change && <Badge tone={CHANGE_TONES[item.change]}>{CHANGE_LABELS[item.change]}</Badge>
      )}
    </Flex>
  );
}

export function ChangesView({ section }: { section: ChangesSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      <Stack separated="md">
        {keyed(section.items, (item) => item.name).map(({ key, item }) => (
          <ChangeRow key={key} item={item} />
        ))}
      </Stack>
    </SectionCard>
  );
}
