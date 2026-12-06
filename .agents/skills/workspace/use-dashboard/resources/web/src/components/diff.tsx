import { FileDiff } from "lucide-react";
import * as React from "react";

import { Badge } from "@dashboard/components/ui/badge";
import { CopyBlock } from "@dashboard/components/copy-block";
import { MarkdownBlockAttributes, MarkdownBody, type SourceLines } from "@dashboard/components/markdown";
import { useLabelTone } from "@dashboard/components/pill";
import { SectionCard } from "@dashboard/components/section-card";
import { SegmentedTabs } from "@dashboard/components/segmented-tabs";
import { Text, WebLink } from "@dashboard/components/text";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { SectionScope } from "@dashboard/lib/storage";
import { toneBadge } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { DiffItem, DiffLine, DiffSection, Label } from "@dashboard/types";

function DiffTag({ tag }: { tag: Label }) {
  return (
    <Badge variant={toneBadge(useLabelTone(tag.label, tag.tone))} data-label="">
      <Text value={tag.label} />
    </Badge>
  );
}

type DiffMode = "preview" | "diff";

const DIFF_MODES: { key: DiffMode; label: string }[] = [
  { key: "preview", label: "Preview" },
  { key: "diff", label: "Diff" },
];

function previewOf(item: DiffItem): { text: string; changed: ReadonlySet<number> } {
  const kept = item.lines.filter(
    (line): line is Extract<DiffLine, { text: string }> => line.marker !== "-" && line.marker !== "...",
  );

  return {
    text: kept.map((line) => line.text).join("\n"),
    changed: new Set(kept.flatMap((line, index) => (line.marker === "+" ? [index + 1] : []))),
  };
}

function useScrollToFirstChange() {
  const container = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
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
  const markChanged = React.useCallback(
    (lines: SourceLines) => {
      for (let line = lines.start; line <= lines.end; line += 1) {
        if (changed.has(line)) return { "data-change": "" };
      }

      return undefined;
    },
    [changed],
  );

  return (
    <div ref={container} className="relative max-h-[32rem] overflow-auto rounded-lg border px-4 py-3">
      <MarkdownBlockAttributes attributes={markChanged}>
        <MarkdownBody text={text} />
      </MarkdownBlockAttributes>
    </div>
  );
}

function MarkdownDiff({ item, storageKey, children }: { item: DiffItem; storageKey: string; children: React.ReactNode }) {
  const preview = React.useMemo(() => previewOf(item), [item]);
  const [mode, setMode] = useStoredState<DiffMode>("sessionStorage", storageKey, preview.text ? "preview" : "diff");

  return (
    <div className="space-y-3">
      <SegmentedTabs tabs={DIFF_MODES} active={mode} onSelect={setMode} />
      {mode === "preview" ? <MarkdownChangePreview text={preview.text} changed={preview.changed} /> : children}
    </div>
  );
}

function DiffLines({ item }: { item: DiffItem }) {
  const numbers = item.lines.flatMap((line) => ("number" in line && line.number !== undefined ? [line.number] : []));
  const width = Math.max(1, ...numbers.map((number) => String(number).length));
  const block = useScrollToFirstChange();

  return (
    <div
      ref={block}
      data-keep-scroll
      className="relative max-h-[32rem] overflow-auto rounded-lg border bg-muted/40 py-1.5 font-mono text-[12.5px] leading-5"
    >
      {item.lines.map((line, index) =>
        line.marker === "..." ? (
          <div key={index} className="select-none px-3 text-muted-foreground">
            ⋯
          </div>
        ) : (
          <div
            key={index}
            data-change={line.marker === "+" || line.marker === "-" ? "" : undefined}
            className={cn(
              "flex min-h-5 min-w-max whitespace-pre pr-4",
              line.marker === "+" && "bg-success/10",
              line.marker === "-" && "bg-destructive/10",
            )}
          >
            <span
              className={cn(
                "w-6 shrink-0 select-none text-center",
                line.marker === "+" && "text-success",
                line.marker === "-" && "text-destructive",
              )}
            >
              {line.marker === " " ? "" : line.marker}
            </span>
            {numbers.length > 0 && (
              <span className="shrink-0 select-none pr-3 text-right text-muted-foreground" style={{ width: `${width + 2}ch` }}>
                {line.number}
              </span>
            )}
            <span>{line.text}</span>
          </div>
        ),
      )}
    </div>
  );
}

function DiffBlock({ item, storageKey }: { item: DiffItem; storageKey: string }) {
  return (
    <div className="space-y-3">
      {(item.title || item.tag) && (
        <div className="flex flex-wrap items-center gap-2">
          <FileDiff className="size-4 shrink-0 text-muted-foreground" />
          {item.title && (
            <WebLink href={item.url} className="min-w-0 break-all font-mono text-sm font-medium">
              <Text value={item.title} />
            </WebLink>
          )}
          {item.tag && <DiffTag tag={item.tag} />}
        </div>
      )}
      {item.caption && (
        <p className="text-xs text-muted-foreground">
          <Text value={item.caption} />
        </p>
      )}
      {item.markdown ? (
        <MarkdownDiff item={item} storageKey={storageKey}>
          <DiffLines item={item} />
        </MarkdownDiff>
      ) : (
        <DiffLines item={item} />
      )}
      {item.detail && (
        <p className="text-sm leading-6 text-foreground/90">
          <Text value={item.detail} />
        </p>
      )}
      {item.copy && <CopyBlock copy={item.copy} />}
    </div>
  );
}

export function DiffView({ section }: { section: DiffSection }) {
  const scope = React.useContext(SectionScope);

  return (
    <SectionCard title={section.title} tone={section.tone} count={section.items.length}>
      <div className="divide-y [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 [&>*]:py-5">
        {section.items.map((item, index) => (
          <DiffBlock key={index} item={item} storageKey={`diff:${scope}:${section.title}:${index}`} />
        ))}
      </div>
    </SectionCard>
  );
}
