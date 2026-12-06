import { ExtensionProvider } from "@dashboard/components/extension-provider";
import { BoardView } from "@dashboard/components/sections/board-view";
import { ChangesView } from "@dashboard/components/sections/changes-view";
import { ChartView } from "@dashboard/components/sections/chart-view";
import { DiagramView } from "@dashboard/components/sections/diagram-view";
import { DiffView } from "@dashboard/components/sections/diff-view";
import { FindingsView } from "@dashboard/components/sections/findings-view";
import { FlowsView } from "@dashboard/components/sections/flows-view";
import { ImageView } from "@dashboard/components/sections/image-view";
import { LinksView } from "@dashboard/components/sections/links-view";
import { MarkdownView } from "@dashboard/components/sections/markdown-view";
import { NotesView } from "@dashboard/components/sections/notes-view";
import { OutlineView } from "@dashboard/components/sections/outline-view";
import { QuestionsView } from "@dashboard/components/sections/questions-view";
import { TableView } from "@dashboard/components/sections/table-view";
import { TabsView } from "@dashboard/components/sections/tabs-view";
import { TimelineView } from "@dashboard/components/sections/timeline-view";
import { TreeView } from "@dashboard/components/sections/tree-view";
import { PULL_REQUEST_EXTENSION } from "@dashboard/lib/pull-requests";
import { type SectionRenderer, SectionRendererContext } from "@dashboard/lib/sections";
import type { Section } from "@dashboard/types";
import type { ReactNode } from "react";

const WIDE_SECTIONS: ReadonlySet<Section["type"]> = new Set([
  "board",
  "table",
  "diagram",
  "image",
  "outline",
  "diff",
  "markdown",
  "tabs",
  "tree",
  "timeline",
  "flows",
]);

function renderSection(section: Section): ReactNode {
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
    case "flows":
      return <FlowsView section={section} />;
  }
}

const SECTION_RENDERER: SectionRenderer = {
  render: renderSection,
  wide: (section) => WIDE_SECTIONS.has(section.type),
};

export function SpecProviders({ children }: { children: ReactNode }) {
  return (
    <SectionRendererContext.Provider value={SECTION_RENDERER}>
      <ExtensionProvider extension={PULL_REQUEST_EXTENSION}>{children}</ExtensionProvider>
    </SectionRendererContext.Provider>
  );
}
