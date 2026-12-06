import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { CopyBlock } from "@dashboard/components/section/copy-block";
import { LinkChip } from "@dashboard/components/sections/link-chip";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { keyed } from "@dashboard/lib/keys";
import type { CopyText, LabeledLink } from "@dashboard/types";

export function ItemEvidence({ item }: { item: { context?: string | string[]; links?: LabeledLink[]; copy?: CopyText } }) {
  return (
    <>
      {typeof item.context === "string" && (
        <Type as="p" tone="muted">
          <Text value={item.context} />
        </Type>
      )}
      {Array.isArray(item.context) && (
        <Stack as="ul" marker="disc" indent="lg" gap="3xs">
          {keyed(item.context, (point) => point).map(({ key, item: point }) => (
            <Type key={key} as="li" tone="muted">
              <Text value={point} />
            </Type>
          ))}
        </Stack>
      )}
      {item.links && (
        <Flex wrap gap="xs">
          {item.links.map((link) => (
            <LinkChip key={link.url} link={link} />
          ))}
        </Flex>
      )}
      {item.copy && <CopyBlock copy={item.copy} />}
    </>
  );
}
