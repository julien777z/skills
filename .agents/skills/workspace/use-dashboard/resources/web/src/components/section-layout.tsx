import * as React from "react";

import { InDialogContext, SectionOptionsContext } from "@dashboard/components/section-card";
import { SectionScope } from "@dashboard/lib/storage";
import { cn } from "@dashboard/lib/utils";
import type { PageLayout, Section } from "@dashboard/types";

export type SectionRenderer = {
  render: (section: Section) => React.ReactNode;
  wide: (section: Section) => boolean;
};

const Renderer = React.createContext<SectionRenderer | null>(null);

export function SectionRendererProvider({ renderer, children }: { renderer: SectionRenderer; children: React.ReactNode }) {
  return <Renderer.Provider value={renderer}>{children}</Renderer.Provider>;
}

function useSectionRenderer(): SectionRenderer {
  const renderer = React.useContext(Renderer);

  if (!renderer) throw new Error("A dashboard section renders inside a SectionRendererProvider");

  return renderer;
}

export function DashboardSection({ section }: { section: Section }) {
  const scope = React.useContext(SectionScope);
  const renderer = useSectionRenderer();

  return (
    <SectionOptionsContext.Provider
      value={{ hideCount: Boolean(section.hide_count), collapsed: section.collapsed, storageKey: scope }}
    >
      {renderer.render(section)}
    </SectionOptionsContext.Provider>
  );
}

function sectionRuns(sections: Section[], isWide: (section: Section) => boolean): Section[][] {
  const runs: Section[][] = [];

  for (const section of sections) {
    const last = runs[runs.length - 1];

    if (last && !isWide(section) && !isWide(last[0])) last.push(section);
    else runs.push([section]);
  }

  return runs;
}

export function SectionLayout({ sections, layout = "columns", scope = "" }: {
  sections: Section[];
  layout?: PageLayout;
  scope?: string;
}) {
  const renderer = useSectionRenderer();
  const isWide = (section: Section) => Boolean(section.wide) || renderer.wide(section);

  return (
    <InDialogContext.Provider value={false}>
      <SectionScope.Provider value={scope}>
        {layout === "rows" ? (
          <div className="space-y-6">
            {sections.map((section, index) => (
              <DashboardSection key={index} section={section} />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {sectionRuns(sections, isWide).map((run, runIndex) => {
              if (run.length === 1) return <DashboardSection key={runIndex} section={run[0]} />;

              const weighted = run.some((section) => section.weight);

              return (
                <div
                  key={runIndex}
                  className={cn(
                    "grid items-start gap-6",
                    weighted
                      ? "grid-cols-1 md:[grid-template-columns:var(--run-columns)]"
                      : "grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))]",
                  )}
                  style={
                    weighted
                      ? ({ "--run-columns": run.map((section) => `minmax(0,${section.weight ?? 1}fr)`).join(" ") } as React.CSSProperties)
                      : undefined
                  }
                >
                  {run.map((section, index) => (
                    <DashboardSection key={index} section={section} />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </SectionScope.Provider>
    </InDialogContext.Provider>
  );
}
