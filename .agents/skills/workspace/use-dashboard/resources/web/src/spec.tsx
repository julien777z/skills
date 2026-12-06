import * as React from "react";

import { DiagramView } from "@dashboard/components/diagram";
import { DiffView } from "@dashboard/components/diff";
import { MarkdownView } from "@dashboard/components/markdown";
import { PillsProvider } from "@dashboard/components/pill";
import { PULL_REQUEST_EXTENSION, PullRequestsProvider } from "@dashboard/components/pull-request";
import { SectionLayout, SectionRendererProvider, type SectionRenderer } from "@dashboard/components/section-layout";
import {
  BoardView,
  ChangesView,
  FindingsView,
  ImageView,
  LinksView,
  NotesView,
  OutlineView,
  QuestionsView,
  TableView,
  TabsView,
  TreeView,
} from "@dashboard/components/sections";
import { ChartView } from "@dashboard/components/chart";
import { TimelineView } from "@dashboard/components/timeline";
import { Navbar, PageShell, PageTabs, SubjectSidebar, type NavTab } from "@dashboard/components/shell";
import { HeadingBlock, Metrics, ProgressCard } from "@dashboard/components/summary";
import { ReferencesProvider } from "@dashboard/components/text";
import { ExtensionProvider, useEntryIcon } from "@dashboard/extensions";
import { locationHref, pageIndex, useHashLocation } from "@dashboard/hooks/use-hash-location";
import type { DashboardSpec, Label, PageLayout, PagesDashboard, Section, Sidebar, Subject } from "@dashboard/types";

const WIDE_SECTIONS: ReadonlySet<Section["type"]> = new Set(["board", "table", "diagram", "image", "outline", "diff", "markdown", "tabs", "tree", "timeline"]);

function renderSection(section: Section): React.ReactNode {
  switch (section.type) {
    case "board":
      return <BoardView section={section} />;
    case "questions":
      return <QuestionsView section={section} />;
    case "findings":
      return <FindingsView section={section} />;
    case "links":
      return <LinksView section={section} />;
    case "table":
      return <TableView section={section} />;
    case "notes":
      return <NotesView section={section} />;
    case "changes":
      return <ChangesView section={section} />;
    case "outline":
      return <OutlineView section={section} />;
    case "diagram":
      return <DiagramView section={section} />;
    case "image":
      return <ImageView section={section} />;
    case "diff":
      return <DiffView section={section} />;
    case "markdown":
      return <MarkdownView section={section} />;
    case "tabs":
      return <TabsView section={section} />;
    case "tree":
      return <TreeView section={section} />;
    case "timeline":
      return <TimelineView section={section} />;
    case "chart":
      return <ChartView section={section} />;
  }
}

const SECTION_RENDERER: SectionRenderer = {
  render: renderSection,
  wide: (section) => WIDE_SECTIONS.has(section.type),
};

function SpecProviders({ children }: { children: React.ReactNode }) {
  return (
    <SectionRendererProvider renderer={SECTION_RENDERER}>
      <ExtensionProvider extension={PULL_REQUEST_EXTENSION}>{children}</ExtensionProvider>
    </SectionRendererProvider>
  );
}

export function SpecSections({ sections, layout, scope }: { sections: Section[]; layout?: PageLayout; scope?: string }) {
  return (
    <SpecProviders>
      <SectionLayout sections={sections} layout={layout} scope={scope} />
    </SpecProviders>
  );
}

function pageTabs(subject: Subject, prefix: string, subjectName: string | null): NavTab[] {
  return subject.pages.map((page) => ({
    title: page.title,
    href: locationHref(prefix, subjectName, page.title),
    disabled: page.disabled,
    status: page.status,
    highlight: page.highlight,
  }));
}

export function SubjectView({ subject, page, updatedAt, tabs }: {
  subject: Subject;
  page: number;
  updatedAt?: string;
  tabs?: React.ReactNode;
}) {
  const current = subject.pages[page];
  const scope = `${subject.title}/${page}`;
  const sections = <SpecSections key={page} sections={current.sections} layout={current.layout} scope={scope} />;

  return (
    <SpecProviders>
      <ReferencesProvider references={subject.references}>
        <div className="min-w-0 space-y-6">
          <HeadingBlock heading={subject.heading ?? { title: subject.title }} updatedAt={updatedAt} />
          {tabs}
          {page === 0 && subject.progress && <ProgressCard progress={subject.progress} />}
          {page === 0 && subject.metrics && <Metrics metrics={subject.metrics} />}
          {current.aside ? (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
              {sections}
              <aside className="min-w-0 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
                <SpecSections key={`${page}:aside`} sections={current.aside} layout="rows" scope={`${scope}/aside`} />
              </aside>
            </div>
          ) : (
            sections
          )}
        </div>
      </ReferencesProvider>
    </SpecProviders>
  );
}

type SidebarProps = {
  sidebar: Sidebar;
  updatedAt?: string;
  status?: Label;
  embedded?: boolean;
  hashPrefix?: string;
};

export function SidebarView(props: SidebarProps) {
  return (
    <SpecProviders>
      <SidebarContent {...props} />
    </SpecProviders>
  );
}

function SidebarContent({ sidebar, updatedAt, status, embedded = false, hashPrefix = "" }: SidebarProps) {
  const entryIcon = useEntryIcon();
  const location = useHashLocation(hashPrefix);
  const subjectIndex = Math.max(
    sidebar.items.findIndex((item) => item.title === location.subject),
    0,
  );
  const subject = sidebar.items[subjectIndex];
  const page = pageIndex(subject.pages, location.page);
  const tabs = pageTabs(subject, hashPrefix, subject.title);
  const list = (
    <SubjectSidebar
      title={sidebar.title}
      subtitle={sidebar.subtitle}
      active={subjectIndex}
      items={sidebar.items.map((item) => ({
        title: item.title,
        href: locationHref(hashPrefix, item.title, item.pages[0].title),
        icon: entryIcon("subject", item, "size-4"),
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
      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {list}
        {content}
      </div>
    );
  }

  return (
    <PageShell navbar={<Navbar tabs={tabs} active={page} status={status} wide />} sidebar={list}>
      {content}
    </PageShell>
  );
}

function PagesView({ spec }: { spec: PagesDashboard }) {
  const location = useHashLocation();
  const subject: Subject = {
    title: spec.title,
    heading: spec.heading,
    progress: spec.progress,
    metrics: spec.metrics,
    pages: spec.pages,
  };
  const page = pageIndex(subject.pages, location.page);
  const tabs = pageTabs(subject, "", null);

  return (
    <PageShell navbar={<Navbar tabs={tabs} active={page} status={spec.status} />}>
      <SubjectView subject={subject} page={page} updatedAt={spec.updated_at} />
    </PageShell>
  );
}

export function SpecDashboard({ spec }: { spec: DashboardSpec }) {
  return (
    <PillsProvider pills={spec.pills}>
      <PullRequestsProvider pullRequests={spec.pull_requests}>
        <ReferencesProvider references={spec.references}>
          {spec.sidebar ? (
            <SidebarView sidebar={spec.sidebar} updatedAt={spec.updated_at} status={spec.status} />
          ) : (
            <PagesView spec={spec} />
          )}
        </ReferencesProvider>
      </PullRequestsProvider>
    </PillsProvider>
  );
}
