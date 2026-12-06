import { Box } from "@dashboard/components/layout/box";
import { Stack } from "@dashboard/components/layout/stack";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { SideLink } from "@dashboard/components/ui/side-link";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import { keyed } from "@dashboard/lib/keys";
import type { Label, SidebarEntry } from "@dashboard/types";

function SidebarBadge({ badge }: { badge: Label }) {
  return (
    <Type size="xs" tabular fixed tone={useLabelTone(badge.label, badge.tone) ?? "muted"} data-label="">
      <WithoutReferences>
        <Text value={badge.label} />
      </WithoutReferences>
    </Type>
  );
}

function SidebarLink({ item, active }: { item: SidebarEntry; active: boolean }) {
  return (
    <SideLink href={item.href} active={active}>
      {item.icon || <Box spacer="icon" />}
      <Type grow truncate gutter="sm" title={item.title}>
        <WithoutReferences>
          <Text value={item.title} />
        </WithoutReferences>
      </Type>
      {item.badge && <SidebarBadge badge={item.badge} />}
    </SideLink>
  );
}

export function SubjectSidebar({
  title,
  subtitle,
  items,
  active,
}: {
  title: string;
  subtitle?: string;
  items: SidebarEntry[];
  active: number;
}) {
  return (
    <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
      <Box paddingX="sm" paddingBottom="lg">
        <Stack gap="3xs">
          <Type as="p" size="sm" weight="semibold">
            <Text value={title} />
          </Type>
          {subtitle && (
            <Type as="p" size="xs" tone="muted">
              <Text value={subtitle} />
            </Type>
          )}
        </Stack>
      </Box>
      <Stack as="nav" gap="3xs">
        {keyed(items, (item) => item.href).map(({ key, item, position }) => (
          <SidebarLink key={key} item={item} active={position === active} />
        ))}
      </Stack>
    </aside>
  );
}
