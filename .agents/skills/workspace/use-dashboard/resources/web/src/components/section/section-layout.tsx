import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { DashboardSection } from "@dashboard/components/section/dashboard-section";
import { keyed } from "@dashboard/lib/keys";
import { InDialogContext, SectionRendererContext, SectionScope } from "@dashboard/lib/sections";
import type { PageLayout, Section } from "@dashboard/types";
import { useContext } from "react";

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
          {keyed(runs, (run) => run.map((section) => section.title).join("\n")).map(({ key, item: run }) => {
            if (run.length === 1) return <DashboardSection key={key} section={run[0]} />;

            const weighted = run.some((section) => section.weight);

            return (
              <Grid
                key={key}
                columns={weighted ? "weighted" : "sections"}
                weights={weighted ? run.map((section) => section.weight ?? 1) : undefined}
                align="start"
                gap="3xl"
              >
                {keyed(run, (section) => section.title).map(({ key: sectionKey, item }) => (
                  <DashboardSection key={sectionKey} section={item} />
                ))}
              </Grid>
            );
          })}
        </Stack>
      </SectionScope.Provider>
    </InDialogContext.Provider>
  );
}
