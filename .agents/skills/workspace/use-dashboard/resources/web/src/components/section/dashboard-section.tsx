import { useContext } from "react";

import { SectionOptionsContext, SectionRendererContext, SectionScope } from "@dashboard/lib/sections";
import type { Section } from "@dashboard/types";

export function DashboardSection({ section }: { section: Section }) {
  const scope = useContext(SectionScope);
  const renderer = useContext(SectionRendererContext);

  if (!renderer) throw new Error("A dashboard section renders inside a section renderer provider");

  return (
    <SectionOptionsContext.Provider value={{ hideCount: Boolean(section.hide_count), collapsed: section.collapsed, storageKey: scope }}>
      {renderer.render(section)}
    </SectionOptionsContext.Provider>
  );
}
