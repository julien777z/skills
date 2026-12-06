import { PillsProvider } from "@dashboard/components/pill/pills-provider";
import { PullRequestsProvider } from "@dashboard/components/pull-request/pull-requests-provider";
import { Navbar } from "@dashboard/components/shell/navbar";
import { PageShell } from "@dashboard/components/shell/page-shell";
import { ReferencesProvider } from "@dashboard/components/text/references-provider";
import { pageIndex, pageTabs, useHashLocation } from "@dashboard/hooks/use-hash-location";
import { SidebarView } from "@dashboard/spec/sidebar-view";
import { SubjectView } from "@dashboard/spec/subject-view";
import type { DashboardSpec, PagesDashboard, Subject } from "@dashboard/types";

function PagesView({ spec }: { spec: PagesDashboard }) {
  const location = useHashLocation();
  const subject: Subject = { title: spec.title, heading: spec.heading, progress: spec.progress, metrics: spec.metrics, pages: spec.pages };
  const page = pageIndex(subject.pages, location.page);
  const tabs = pageTabs(subject.pages, "", null);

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
