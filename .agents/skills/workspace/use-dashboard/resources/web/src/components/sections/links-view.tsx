import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { Badge } from "@dashboard/components/ui/badge";
import { RowLink } from "@dashboard/components/ui/row-link";
import { useEntryIcon } from "@dashboard/hooks/use-entry-icon";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import { keyed } from "@dashboard/lib/keys";
import { isWebUrl } from "@dashboard/lib/links";
import type { LinkItem, LinksSection, Tone } from "@dashboard/types";
import { ExternalLink } from "lucide-react";

function LinkIcon({ item }: { item: LinkItem }) {
  return useEntryIcon()("link", item, "md") || <ExternalLink className="size-4 shrink-0 text-muted-foreground" />;
}

function LinkStatus({ status, tone }: { status: string; tone?: Tone }) {
  return (
    <Badge tone={useLabelTone(status, tone)} data-label="">
      <Text value={status} />
    </Badge>
  );
}

function LinkMeta({ item }: { item: LinkItem }) {
  return (
    <WithoutReferences>
      {item.detail && (
        <Type size="xs" tone="muted" align="right" measure="detail">
          <Text value={item.detail} />
        </Type>
      )}
      {item.status && <LinkStatus status={item.status} tone={item.tone} />}
    </WithoutReferences>
  );
}

function LinkLabel({ label }: { label: string }) {
  return (
    <WithoutReferences>
      <Text value={label} />
    </WithoutReferences>
  );
}

function LinkRow({ item }: { item: LinkItem }) {
  const web = isWebUrl(item.url);

  return (
    <RowLink href={item.url}>
      <LinkIcon item={item} />
      <Type grow wrap="words" gutter="sm" groupHover weight={web ? "medium" : undefined} tone={web ? "link" : "inherit"}>
        <LinkLabel label={item.label} />
      </Type>
      <LinkMeta item={item} />
    </RowLink>
  );
}

function LinkOutline({ item }: { item: LinkItem }) {
  return (
    <>
      <Flex height="6" align="center">
        <LinkIcon item={item} />
      </Flex>
      <Stack gap="2xs">
        <Flex height="line-6" align="center">
          <Type shrinkable wrap="words" gutter="sm">
            <WebLink href={item.url}>
              <LinkLabel label={item.label} />
            </WebLink>
          </Type>
        </Flex>
        {item.items && (
          <Stack as="ul" marker="disc" indent="md" gap="3xs">
            {keyed(item.items, (entry) => entry).map(({ key, item: entry }) => (
              <Type key={key} as="li" tone="muted" leading="6">
                <Text value={entry} />
              </Type>
            ))}
          </Stack>
        )}
      </Stack>
      <Flex height="line-6" align="start" justify="end" gap="md">
        <LinkMeta item={item} />
      </Flex>
    </>
  );
}

export function LinksView({ section }: { section: LinksSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      {section.items.some((item) => item.items) ? (
        <Type as="div" size="sm">
          <Grid columns="outline" gapX="md" gapY="lg">
            {keyed(section.items, (item) => `${item.label} ${item.url}`).map(({ key, item }) => (
              <LinkOutline key={key} item={item} />
            ))}
          </Grid>
        </Type>
      ) : (
        <Box bleed="sm">
          <Stack gap="3xs">
            {keyed(section.items, (item) => `${item.label} ${item.url}`).map(({ key, item }) => (
              <LinkRow key={key} item={item} />
            ))}
          </Stack>
        </Box>
      )}
    </SectionCard>
  );
}
