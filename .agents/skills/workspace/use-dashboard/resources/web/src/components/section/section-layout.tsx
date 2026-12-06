import { useContext } from "react";

import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { DashboardSection } from "@dashboard/components/section/dashboard-section";
import { InDialogContext, SectionRendererContext, SectionScope } from "@dashboard/lib/sections";
import type { PageLayout, Section } from "@dashboard/types";

function sectionRuns(sections: Section[], isWide: (section: Section) => boolean): Section[][] {
  const runs: Section[][] = [];

  for (const section of sections) {
    const last = runs[runs.length - 1];

    if (last && !isWide(section) && !isWide(last[0])) last.push(section);
    else runs.push([section]);
  }

  return runs;
}

export function SectionLayout({ sections, layout = "columns", scope = "" }: { sections: Section[]; layout?: PageLayout; scope?: string }) {
  const renderer = useContext(SectionRendererContext);
  const isWide = (section: Section) => Boolean(section.wide) || Boolean(renderer?.wide(section));
  const runs = layout === "rows" ? sections.map((section) => [section]) : sectionRuns(sections, isWide);

  return (
    <InDialogContext.Provider value={false}>
      <SectionScope.Provider value={scope}>
        <Stack gap="3xl">
          {runs.map((run, runIndex) => {
            if (run.length === 1) return <DashboardSection key={runIndex} section={run[0]} />;

            const weighted = run.some((section) => section.weight);

            return (
              <Grid
                key={runIndex}
                columns={weighted ? "weighted" : "sections"}
                weights={weighted ? run.map((section) => section.weight ?? 1) : undefined}
                align="start"
                gap="3xl"
              >
                {run.map((section, index) => (
                  <DashboardSection key={index} section={section} />
                ))}
              </Grid>
            );
          })}
        </Stack>
      </SectionScope.Provider>
    </InDialogContext.Provider>
  );
}
