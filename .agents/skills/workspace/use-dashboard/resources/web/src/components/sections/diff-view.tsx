import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { MarkdownBody } from "@dashboard/components/markdown/markdown-body";
import { CopyBlock } from "@dashboard/components/section/copy-block";
import { SectionCard } from "@dashboard/components/section/section-card";
import { SegmentedTabs } from "@dashboard/components/section/segmented-tabs";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { Badge } from "@dashboard/components/ui/badge";
import { DiffRow } from "@dashboard/components/ui/diff-row";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { keyed } from "@dashboard/lib/keys";
import { BlockAttributesContext, type SourceLines } from "@dashboard/lib/markdown";
import { SectionScope } from "@dashboard/lib/sections";
import type { DiffItem, DiffLine, DiffSection, Label } from "@dashboard/types";
import { FileDiff } from "lucide-react";
import { type ReactNode, useCallback, useContext, useLayoutEffect, useMemo, useRef } from "react";

type DiffMode = "preview" | "diff";

const DIFF_MODES: { key: DiffMode; label: string }[] = [
  { key: "preview", label: "Preview" },
  { key: "diff", label: "Diff" },
];

function DiffTag({ tag }: { tag: Label }) {
  return (
    <Badge tone={useLabelTone(tag.label, tag.tone)} data-label="">
      <Text value={tag.label} />
    </Badge>
  );
}

function previewOf(item: DiffItem): { text: string; changed: ReadonlySet<number> } {
  const kept = item.lines.filter((line): line is Extract<DiffLine, { text: string }> => line.marker !== "-" && line.marker !== "...");

  return {
    text: kept.map((line) => line.text).join("\n"),
    changed: new Set(kept.flatMap((line, index) => (line.marker === "+" ? [index + 1] : []))),
  };
}

function useScrollToFirstChange() {
  const container = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = container.current;
    const firstChange = element?.querySelector<HTMLElement>("[data-change]");

    if (element && firstChange) {
      const offset = firstChange.getBoundingClientRect().top - element.getBoundingClientRect().top;

      element.scrollTop = element.scrollTop + offset - element.clientHeight / 3;
    }
  }, []);

  return container;
}

function MarkdownChangePreview({ text, changed }: { text: string; changed: ReadonlySet<number> }) {
  const container = useScrollToFirstChange();
  const markChanged = useCallback(
    (lines: SourceLines) => {
      for (let line = lines.start; line <= lines.end; line += 1) {
        if (changed.has(line)) return { "data-change": "" };
      }

      return undefined;
    },
    [changed],
  );

  return (
    <Box ref={container} radius="lg" border="all" overflow="auto" maxHeight="panel" paddingX="lg" paddingY="lg">
      <BlockAttributesContext.Provider value={markChanged}>
        <MarkdownBody text={text} />
      </BlockAttributesContext.Provider>
    </Box>
  );
}

function MarkdownDiff({ item, storageKey, children }: { item: DiffItem; storageKey: string; children: ReactNode }) {
  const preview = useMemo(() => previewOf(item), [item]);
  const [mode, setMode] = useStoredState<DiffMode>("sessionStorage", storageKey, preview.text ? "preview" : "diff");

  return (
    <Stack gap="lg">
      <SegmentedTabs tabs={DIFF_MODES} active={mode} onSelect={setMode} />
      {mode === "preview" ? <MarkdownChangePreview text={preview.text} changed={preview.changed} /> : children}
    </Stack>
  );
}

function DiffLines({ item }: { item: DiffItem }) {
  const numbers = item.lines.flatMap((line) => ("number" in line && line.number !== undefined ? [line.number] : []));
  const width = numbers.length ? Math.max(1, ...numbers.map((number) => String(number).length)) : undefined;
  const block = useScrollToFirstChange();

  return (
    <Box ref={block} data-keep-scroll radius="lg" border="all" surface="code" overflow="auto" maxHeight="panel" paddingY="xs">
      <Type as="div" mono size="code" leading="5">
        {keyed(item.lines, (line) => (line.marker === "..." ? "..." : `${line.marker}${line.number ?? ""} ${line.text}`)).map(
          ({ key, item: line }) =>
            line.marker === "..." ? (
              <Box key={key} paddingX="md">
                <Type tone="muted" select="none">
                  ⋯
                </Type>
              </Box>
            ) : (
              <DiffRow key={key} marker={line.marker} number={line.number} numberWidth={width} text={line.text} />
            ),
        )}
      </Type>
    </Box>
  );
}

function DiffBlock({ item, storageKey }: { item: DiffItem; storageKey: string }) {
  return (
    <Stack gap="lg">
      {(item.title || item.tag) && (
        <Flex wrap align="center" gap="sm">
          <FileDiff className="size-4 shrink-0 text-muted-foreground" />
          {item.title && (
            <Type mono size="sm" weight="medium" wrap="break-all" shrinkable>
              <WebLink href={item.url} look="plain">
                <Text value={item.title} />
              </WebLink>
            </Type>
          )}
          {item.tag && <DiffTag tag={item.tag} />}
        </Flex>
      )}
      {item.caption && (
        <Type as="p" size="xs" tone="muted">
          <Text value={item.caption} />
        </Type>
      )}
      {item.markdown ? (
        <MarkdownDiff item={item} storageKey={storageKey}>
          <DiffLines item={item} />
        </MarkdownDiff>
      ) : (
        <DiffLines item={item} />
      )}
      {item.detail && (
        <Type as="p" size="sm" leading="6" tone="soft">
          <Text value={item.detail} />
        </Type>
      )}
      {item.copy && <CopyBlock copy={item.copy} />}
    </Stack>
  );
}

export function DiffView({ section }: { section: DiffSection }) {
  const scope = useContext(SectionScope);

  return (
    <SectionCard title={section.title} tone={section.tone} count={section.items.length}>
      <Stack separated="xl">
        {keyed(section.items, (item) => item.title ?? item.caption ?? "").map(({ key, item, position }) => (
          <DiffBlock key={key} item={item} storageKey={`diff:${scope}:${section.title}:${position}`} />
        ))}
      </Stack>
    </SectionCard>
  );
}
