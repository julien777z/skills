import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { keyed } from "@dashboard/lib/keys";
import type { NotesSection } from "@dashboard/types";

export function NotesView({ section }: { section: NotesSection }) {
  return (
    <SectionCard title={section.title}>
      <Stack as="ul" marker="disc" indent="lg" gap="xs">
        {keyed(section.items, (item) => item).map(({ key, item }) => (
          <Type key={key} as="li" size="sm">
            <Text value={item} />
          </Type>
        ))}
      </Stack>
    </SectionCard>
  );
}
