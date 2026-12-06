import { Stack } from "@dashboard/components/layout/stack";
import { MarkdownBody } from "@dashboard/components/markdown/markdown-body";
import { Fold } from "@dashboard/components/section/fold";
import { SectionCard } from "@dashboard/components/section/section-card";
import { SegmentedTabs } from "@dashboard/components/section/segmented-tabs";
import { CodeBlock } from "@dashboard/components/ui/code-block";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { keyed } from "@dashboard/lib/keys";
import { SectionScope } from "@dashboard/lib/sections";
import type { MarkdownSection } from "@dashboard/types";
import { useContext } from "react";

type MarkdownMode = "markdown" | "preview";

const MARKDOWN_MODES: { key: MarkdownMode; label: string }[] = [
  { key: "preview", label: "Preview" },
  { key: "markdown", label: "Markdown" },
];

function MarkdownSource({ text, storageKey }: { text: string; storageKey: string }) {
  const [mode, setMode] = useStoredState<MarkdownMode>("sessionStorage", storageKey, "preview");

  return (
    <Stack gap="lg">
      <SegmentedTabs tabs={MARKDOWN_MODES} active={mode} onSelect={setMode} />
      {mode === "markdown" ? <CodeBlock wrap>{text}</CodeBlock> : <MarkdownBody text={text} />}
    </Stack>
  );
}

function MarkdownDocument({ text, storageKey, source }: { text: string; storageKey: string; source?: boolean }) {
  return source ? <MarkdownSource text={text} storageKey={storageKey} /> : <MarkdownBody text={text} />;
}

export function MarkdownView({ section }: { section: MarkdownSection }) {
  const scope = useContext(SectionScope);

  return (
    <SectionCard title={section.title}>
      <Stack gap="lg">
        {section.text && <MarkdownDocument text={section.text} source={section.source} storageKey={`markdown:${scope}:${section.title}`} />}
        {keyed(section.folds ?? [], (fold) => fold.title).map(({ key, item: fold, position }) => (
          <Fold key={key} look="framed" storageKey={`fold:${scope}:${section.title}:${position}`} title={fold.title}>
            <MarkdownDocument text={fold.text} source={section.source} storageKey={`markdown:${scope}:${section.title}:${position}`} />
          </Fold>
        ))}
      </Stack>
    </SectionCard>
  );
}
