import { Grid } from "@dashboard/components/layout/grid";
import { Navbar } from "@dashboard/components/shell/navbar";
import { PageShell } from "@dashboard/components/shell/page-shell";
import { PageTabs } from "@dashboard/components/shell/page-tabs";
import { SubjectSidebar } from "@dashboard/components/shell/subject-sidebar";
import { useEntryIcon } from "@dashboard/hooks/use-entry-icon";
import { locationHref, pageIndex, pageTabs, useHashLocation } from "@dashboard/hooks/use-hash-location";
import { SpecProviders } from "@dashboard/spec/spec-providers";
import { SubjectView } from "@dashboard/spec/subject-view";
import type { Label, Sidebar } from "@dashboard/types";

type SidebarProps = { sidebar: Sidebar; updatedAt?: string; status?: Label; embedded?: boolean; hashPrefix?: string };

function SidebarContent({ sidebar, updatedAt, status, embedded = false, hashPrefix = "" }: SidebarProps) {
  const entryIcon = useEntryIcon();
  const location = useHashLocation(hashPrefix);
  const subjectIndex = Math.max(
    sidebar.items.findIndex((item) => item.title === location.subject),
    0,
  );
  const subject = sidebar.items[subjectIndex];
  const page = pageIndex(subject.pages, location.page);
  const tabs = pageTabs(subject.pages, hashPrefix, subject.title);
  const list = (
    <SubjectSidebar
      title={sidebar.title}
      subtitle={sidebar.subtitle}
      active={subjectIndex}
      items={sidebar.items.map((item) => ({
        title: item.title,
        href: locationHref(hashPrefix, item.title, item.pages[0].title),
        icon: entryIcon("subject", item, "md"),
        badge: item.badge,
      }))}
    />
  );
  const content = (
    <SubjectView
      key={subjectIndex}
      subject={subject}
      page={page}
      updatedAt={updatedAt}
      tabs={embedded && tabs.length > 1 ? <PageTabs tabs={tabs} active={page} /> : undefined}
    />
  );

  if (embedded) {
    return (
      <Grid columns="sidebar" gap="4xl">
        {list}
        {content}
      </Grid>
    );
  }

  return (
    <PageShell navbar={<Navbar tabs={tabs} active={page} status={status} wide />} sidebar={list}>
      {content}
    </PageShell>
  );
}

export function SidebarView(props: SidebarProps) {
  return (
    <SpecProviders>
      <SidebarContent {...props} />
    </SpecProviders>
  );
}
