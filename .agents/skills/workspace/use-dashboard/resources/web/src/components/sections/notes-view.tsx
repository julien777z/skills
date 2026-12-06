import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import type { NotesSection } from "@dashboard/types";

export function NotesView({ section }: { section: NotesSection }) {
  return (
    <SectionCard title={section.title}>
      <Stack as="ul" marker="disc" indent="lg" gap="xs">
        {section.items.map((item, index) => (
          <Type key={index} as="li" size="sm">
            <Text value={item} />
          </Type>
        ))}
      </Stack>
    </SectionCard>
  );
}
