import { Lock } from "lucide-react";
import * as React from "react";

import { CountChip } from "@dashboard/components/count-chip";
import { useLabelTone } from "@dashboard/components/pill";
import { SEGMENTED_TABS_CLASS, segmentedTabClass } from "@dashboard/components/segmented-tabs";
import { Text, WithoutReferences } from "@dashboard/components/text";
import { Badge } from "@dashboard/components/ui/badge";
import { TONE_FILL, TONE_TEXT, toneBadge } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Label } from "@dashboard/types";

export type NavTab = { title: string; href: string; count?: number; disabled?: string; status?: Label; highlight?: boolean };

const HIGHLIGHT_TAB = "bg-foreground/[0.07] hover:bg-foreground/[0.11]";

export type SidebarEntry = {
  title: string;
  href: string;
  icon?: React.ReactNode;
  badge?: Label;
};

export function StatusBadge({ status, className }: { status: Label; className?: string }) {
  return (
    <Badge
      variant={toneBadge(useLabelTone(status.label, status.tone))}
      data-label=""
      className={cn("shrink-0 rounded-full px-2.5 py-1", className)}
    >
      <span className="size-1.5 rounded-full bg-current" />
      <Text value={status.label} />
    </Badge>
  );
}

export function Navbar({ tabs, active, status, brand, trailing, wide }: {
  tabs: NavTab[];
  active: number;
  status?: Label;
  brand?: React.ReactNode;
  trailing?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className={cn("mx-auto flex min-h-14 flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 sm:px-6", wide ? "max-w-7xl" : "max-w-6xl")}>
        {brand}
        <nav className="flex min-w-0 flex-wrap items-center gap-1">
          {tabs.map((tab, index) =>
            tab.disabled ? (
              <DisabledTab key={index} tab={tab} className="flex h-9 rounded-md px-3" />
            ) : (
              <a
                key={index}
                href={tab.href}
                aria-current={index === active ? "page" : undefined}
                className={cn(
                  "relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors after:absolute hover:text-foreground",
                  index === active &&
                    "text-foreground after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground",
                  tab.highlight && "text-foreground",
                )}
              >
                <WithoutReferences>
                  <Text value={tab.title} />
                </WithoutReferences>
                <TabStatus status={tab.status} />
                {tab.count ? <CountChip count={tab.count} /> : null}
              </a>
            ),
          )}
        </nav>
        {(trailing || status) && (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {trailing}
            {status && <StatusBadge status={status} />}
          </div>
        )}
      </div>
    </header>
  );
}

function SidebarBadge({ badge }: { badge: Label }) {
  const tone = useLabelTone(badge.label, badge.tone);

  return (
    <span data-label="" className={cn("shrink-0 text-xs tabular-nums", tone ? TONE_TEXT[tone] : "text-muted-foreground")}>
      <WithoutReferences>
        <Text value={badge.label} />
      </WithoutReferences>
    </span>
  );
}

function TabStatus({ status }: { status?: Label }) {
  const tone = useLabelTone(status?.label ?? "", status?.tone);

  if (!status) return null;

  return (
    <span title={status.label.split("`").join("")} className="flex items-center">
      <span className={cn("size-2 rounded-full", tone ? TONE_FILL[tone] : "bg-muted-foreground/50")} />
      <span className="sr-only">
        <WithoutReferences>
          <Text value={status.label} />
        </WithoutReferences>
      </span>
    </span>
  );
}

function DisabledTab({ tab, className }: { tab: NavTab; className?: string }) {
  return (
    <span
      aria-disabled="true"
      title={tab.disabled}
      className={cn(
        "inline-flex cursor-not-allowed items-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted-foreground/50",
        className,
      )}
    >
      <Lock className="size-3.5" />
      <WithoutReferences>
        <Text value={tab.title} />
      </WithoutReferences>
      <TabStatus status={tab.status} />
    </span>
  );
}

export function PageTabs({ tabs, active }: { tabs: NavTab[]; active: number }) {
  return (
    <nav className={cn("inline-flex h-9 overflow-x-auto", SEGMENTED_TABS_CLASS)}>
      {tabs.map((tab, index) => tab.disabled ? (
        <DisabledTab key={index} tab={tab} className="h-7 rounded-md px-3" />
      ) : (
        <a
          key={index}
          href={tab.href}
          aria-current={index === active ? "page" : undefined}
          className={cn(segmentedTabClass(index === active), tab.highlight && index !== active && HIGHLIGHT_TAB)}
        >
          <WithoutReferences>
            <Text value={tab.title} />
          </WithoutReferences>
          <TabStatus status={tab.status} />
          {tab.count ? <CountChip count={tab.count} /> : null}
        </a>
      ))}
    </nav>
  );
}

export function SubjectSidebar({ title, subtitle, items, active }: {
  title: string;
  subtitle?: string;
  items: SidebarEntry[];
  active: number;
}) {
  return (
    <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
      <div className="space-y-0.5 px-2 pb-3">
        <p className="text-sm font-semibold">
          <Text value={title} />
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground">
            <Text value={subtitle} />
          </p>
        )}
      </div>
      <nav className="space-y-0.5">
        {items.map((item, index) => (
          <a
            key={index}
            href={item.href}
            aria-current={index === active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              index === active && "bg-accent font-medium text-foreground",
            )}
          >
            {item.icon || <span className="size-4 shrink-0" />}
            <span className="min-w-0 flex-1 truncate pr-4" title={item.title}>
              <WithoutReferences>
                <Text value={item.title} />
              </WithoutReferences>
            </span>
            {item.badge && <SidebarBadge badge={item.badge} />}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export function PageShell({ navbar, sidebar, children }: {
  navbar?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {navbar}
      {sidebar ? (
        <main className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
          {sidebar}
          {children}
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      )}
    </div>
  );
}
