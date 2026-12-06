import type { ReactNode } from "react";

import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { HeadingBlock } from "@dashboard/components/summary/heading-block";
import { Metrics } from "@dashboard/components/summary/metrics";
import { ProgressCard } from "@dashboard/components/summary/progress-card";
import { ReferencesProvider } from "@dashboard/components/text/references-provider";
import { SpecProviders } from "@dashboard/spec/spec-providers";
import { SpecSections } from "@dashboard/spec/spec-sections";
import type { Subject } from "@dashboard/types";

export function SubjectView({ subject, page, updatedAt, tabs }: { subject: Subject; page: number; updatedAt?: string; tabs?: ReactNode }) {
  const current = subject.pages[page];
  const scope = `${subject.title}/${page}`;
  const sections = <SpecSections key={page} sections={current.sections} layout={current.layout} scope={scope} />;

  return (
    <SpecProviders>
      <ReferencesProvider references={subject.references}>
        <Stack gap="3xl">
          <HeadingBlock heading={subject.heading ?? { title: subject.title }} updatedAt={updatedAt} />
          {tabs}
          {page === 0 && subject.progress && <ProgressCard progress={subject.progress} />}
          {page === 0 && subject.metrics && <Metrics metrics={subject.metrics} />}
          {current.aside ? (
            <Grid columns="aside" align="start" gap="3xl">
              {sections}
              <aside className="min-w-0 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
                <SpecSections key={`${page}:aside`} sections={current.aside} layout="rows" scope={`${scope}/aside`} />
              </aside>
            </Grid>
          ) : (
            sections
          )}
        </Stack>
      </ReferencesProvider>
    </SpecProviders>
  );
}
