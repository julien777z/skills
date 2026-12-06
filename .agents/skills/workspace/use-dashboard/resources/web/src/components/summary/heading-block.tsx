import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { useEntryIcon } from "@dashboard/hooks/use-entry-icon";
import type { Heading } from "@dashboard/types";

export function HeadingBlock({ heading, updatedAt }: { heading: Heading; updatedAt?: string }) {
  const entryIcon = useEntryIcon();

  return (
    <Stack gap="xs">
      <Flex as="h1" align="start" gap="md">
        {entryIcon("heading", heading, "lg")}
        <Type size="2xl" weight="semibold" tracking="tight" shrinkable>
          <WebLink href={heading.url} look="plain">
            <Text value={heading.title} />
          </WebLink>
        </Type>
      </Flex>
      {(heading.notice || heading.subtitle) && (
        <Flex as="p" wrap align="center" gap="sm">
          {heading.notice && (
            <Type size="sm" weight="semibold" tone={heading.notice.tone ?? "foreground"} shrinkable>
              <Text value={heading.notice.label} />
            </Type>
          )}
          {heading.notice && heading.subtitle && (
            <Type size="sm" tone="muted" aria-hidden>
              ·
            </Type>
          )}
          {heading.subtitle && (
            <Type size="sm" tone="muted" shrinkable>
              <Text value={heading.subtitle} />
            </Type>
          )}
        </Flex>
      )}
      {updatedAt && (
        <Type as="p" size="xs" tone="muted">
          Updated {new Date(updatedAt).toLocaleString()}
        </Type>
      )}
    </Stack>
  );
}
