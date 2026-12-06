import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { FramedImage } from "@dashboard/components/ui/framed-image";
import type { ImageSection } from "@dashboard/types";

export function ImageView({ section }: { section: ImageSection }) {
  return (
    <SectionCard title={section.title}>
      <Stack as="figure" gap="sm">
        <FramedImage src={section.src} alt={section.alt} />
        {section.caption && (
          <Type as="figcaption" size="sm" tone="muted">
            <Text value={section.caption} />
          </Type>
        )}
      </Stack>
    </SectionCard>
  );
}
