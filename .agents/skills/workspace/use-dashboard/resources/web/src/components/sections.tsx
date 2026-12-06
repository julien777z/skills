import { ChevronRight, CircleCheck, CircleHelp, ExternalLink as ExternalIcon, TriangleAlert } from "lucide-react";
import * as React from "react";

import { Badge } from "@dashboard/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@dashboard/components/ui/collapsible";
import { CopyBlock } from "@dashboard/components/copy-block";
import { CountChip } from "@dashboard/components/count-chip";
import { DetailsDialog } from "@dashboard/components/details-dialog";
import { Fold } from "@dashboard/components/fold";
import { LinkChips } from "@dashboard/components/link-chip";
import { Paged } from "@dashboard/components/paged";
import { FilterBar, NoMatches } from "@dashboard/components/filter-bar";
import { Pill, useLabelTone, usePillLabels } from "@dashboard/components/pill";
import { decisionNote, SectionCard } from "@dashboard/components/section-card";
import { SectionLayout } from "@dashboard/components/section-layout";
import { SegmentedTabs } from "@dashboard/components/segmented-tabs";
import { KeepWhole, ScrollTable, Text, TextLink, WebLink, WithoutReferences } from "@dashboard/components/text";

const WHOLE_CELL_LINK = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/;

function CellText({ value }: { value: string }) {
  const link = WHOLE_CELL_LINK.exec(value.trim());

  if (!link) return <Text value={value} />;

  return (
    <TextLink href={link[2]}>
      <WithoutReferences>
        <Text value={link[1]} />
      </WithoutReferences>
    </TextLink>
  );
}
import { useEntryIcon } from "@dashboard/extensions";
import { useFilterHash, useTreeHash } from "@dashboard/hooks/use-filter-hash";
import { cellValue, distinctValues, entryValues, filterFields, isActive, matches, type FacetCell, type FilterEntry, type FilterField } from "@dashboard/lib/filters";
import { isWebUrl } from "@dashboard/lib/links";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { SectionScope } from "@dashboard/lib/storage";
import { CHANGE_TONES, TONE_BADGE, TONE_FILL, TONE_TEXT, toneBadge, type BadgeVariant } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type {
  BoardSection,
  Change,
  ChangesSection,
  Finding,
  FindingsSection,
  ImageSection,
  Label,
  LinkItem,
  LinksSection,
  NotesSection,
  OutlineItem,
  OutlineSection,
  QuestionsSection,
  Section,
  TableSection,
  TabsSection,
  Tone,
  TreeNode,
  TreeSection,
} from "@dashboard/types";

const DEFAULT_TREE_OPEN_DEPTH = 1;
const NARROW_CELL_LENGTH = 40;
const CHANGE_BADGES: Record<Change, { label: string; variant: BadgeVariant }> = {
  added: { label: "Added", variant: TONE_BADGE[CHANGE_TONES.added] },
  changed: { label: "Changed", variant: TONE_BADGE[CHANGE_TONES.changed] },
  removed: { label: "Removed", variant: TONE_BADGE[CHANGE_TONES.removed] },
};

function ToneDot({ tone }: { tone?: Tone }) {
  return <span className={cn("size-2 shrink-0 rounded-full", tone ? TONE_FILL[tone] : "bg-muted-foreground/50")} />;
}

export function BoardView({ section }: { section: BoardSection }) {
  const total = section.columns.reduce((sum, column) => sum + column.items.length, 0);

  return (
    <SectionCard title={section.title} count={total}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] items-start gap-3">
        {section.columns.map((column, columnIndex) => (
          <div key={columnIndex} className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ToneDot tone={column.tone} />
              <span className="min-w-0 flex-1">
                <Text value={column.title} />
              </span>
              <CountChip count={column.items.length} />
            </div>
            {column.items.length ? (
              <Paged items={column.items} pageSize={column.page_size} label={column.title}>
                {(cards, start) => cards.map((card, offset) => (
                <div key={start + offset} className="space-y-1 rounded-md border bg-card p-3 shadow-sm">
                  <p className="text-sm font-medium">
                    <WebLink href={card.url}>
                      <Text value={card.title} />
                    </WebLink>
                  </p>
                  {card.detail && (
                    <p className="text-xs text-muted-foreground">
                      <Text value={card.detail} />
                    </p>
                  )}
                  {(card.tag || card.meta) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {card.tag ? (
                        <Badge variant="outline" className="font-normal">
                          <Text value={card.tag} />
                        </Badge>
                      ) : (
                        <span />
                      )}
                      {card.meta && (
                        <span className="text-xs tabular-nums text-muted-foreground">
                          <Text value={card.meta} />
                        </span>
                      )}
                    </div>
                  )}
                </div>
                ))}
              </Paged>
            ) : (
              <p className="rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
                Nothing here.
              </p>
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function QuestionsView({ section }: { section: QuestionsSection }) {
  return (
    <SectionCard
      title={section.title}
      count={section.items.length}
      countNote={decisionNote(section.items.filter((item) => item.status === "open").length)}
    >
      <Paged items={section.items} pageSize={section.page_size} label={section.title}>
      {(items, start) => (
      <div className="space-y-4">
        {items.map((item, offset) => {
          const index = start + offset;
          const open = item.status === "open";
          const settled = item.status === "settled";

          return (
            <div key={index} className="flex gap-3">
              {open ? (
                <CircleHelp className="mt-0.5 size-4 shrink-0 text-warning" />
              ) : (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
              )}
              <div className="min-w-0 flex-1 space-y-1.5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-x-3">
                  <p className="min-w-0 font-medium">
                    <Text value={item.question} />
                  </p>
                  {item.meta && (
                    <span className="text-xs tabular-nums text-muted-foreground">
                      <Text value={item.meta} />
                    </span>
                  )}
                </div>
                {open ? (
                  <p className="text-xs font-medium text-warning">Waiting on you</p>
                ) : (
                  <span className="sr-only">{settled ? "Approved" : "Answered"}</span>
                )}
                {open ? (
                  <>
                    <ItemEvidence item={item} />
                    <Choices options={item.options} recommendation={item.recommendation} question={item.question} />
                  </>
                ) : (
                  <>
                    {item.recommendation && (
                      <p>
                        <span className="font-medium">Approved: </span>
                        <Text value={item.recommendation} />
                      </p>
                    )}
                    <ItemEvidence item={item} />
                  </>
                )}
                {item.answer && (
                  <p className="border-l-2 pl-3 text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {settled ? "Recommended: " : "Your answer: "}
                    </span>
                    <Text value={item.answer} />
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
      </Paged>
    </SectionCard>
  );
}

const RECOMMENDED: Label = { label: "Recommended", tone: "accent" };

function Choices({ options, recommendation, question }: { options?: string[]; recommendation?: string; question: string }) {
  const listed = options ?? [];
  const separate = recommendation && recommendation !== question && !listed.includes(recommendation);
  const choice = (text: string, index: number) => (
    <li key={index} className={cn(text !== recommendation && "text-muted-foreground")}>
      <Text value={text} />
      {text === recommendation && (
        <>
          {" "}
          <Pill pill={RECOMMENDED} />
        </>
      )}
    </li>
  );

  return (
    <>
      {listed.length > 0 && (
        <ol className="list-decimal space-y-0.5 pl-5" data-choices="">
          {listed.map(choice)}
        </ol>
      )}
      {separate && recommendation && (
        <ul className="list-disc space-y-0.5 pl-5" data-choices="">
          {choice(recommendation, 0)}
        </ul>
      )}
    </>
  );
}

function ItemEvidence({ item }: { item: { context?: string | string[]; links?: Finding["links"]; copy?: Finding["copy"] } }) {
  return (
    <>
      {typeof item.context === "string" && (
        <p className="text-muted-foreground">
          <Text value={item.context} />
        </p>
      )}
      {Array.isArray(item.context) && (
        <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
          {item.context.map((point, index) => (
            <li key={index}>
              <Text value={point} />
            </li>
          ))}
        </ul>
      )}
      {item.links && (
        <div className="flex flex-wrap gap-1.5">
          <LinkChips links={item.links} />
        </div>
      )}
      {item.copy && <CopyBlock copy={item.copy} />}
    </>
  );
}

export function FindingsView({ section }: { section: FindingsSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      <div className="space-y-4">
        {section.items.map((item, index) => {
          const resolved = item.tone === "good" || item.tone === "done";
          const Icon = resolved ? CircleCheck : TriangleAlert;
          const toneText = item.tone ? TONE_TEXT[item.tone] : "text-muted-foreground";

          return (
            <div key={index} className="flex gap-3">
              <Icon className={cn("mt-0.5 size-4 shrink-0", toneText)} />
              <span className="sr-only">{resolved ? "Resolved" : "Issue"}</span>
              <div className="min-w-0 flex-1 space-y-1.5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-x-3">
                  <p className="min-w-0 font-medium">
                    <Text value={item.title} />
                  </p>
                  {item.meta && (
                    <span className={cn("text-xs font-medium", toneText)}>
                      <Text value={item.meta} />
                    </span>
                  )}
                </div>
                <ItemEvidence item={item} />
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function LinkIcon({ item }: { item: LinkItem }) {
  return useEntryIcon()("link", item, "size-4") || <ExternalIcon className="size-4 shrink-0 text-muted-foreground" />;
}

function LinkMeta({ item }: { item: LinkItem }) {
  return (
    <WithoutReferences>
      {item.detail && (
        <span className="max-w-64 text-right text-xs text-muted-foreground">
          <Text value={item.detail} />
        </span>
      )}
      {item.status && <LinkStatus status={item.status} tone={item.tone} />}
    </WithoutReferences>
  );
}

function LinkStatus({ status, tone }: { status: string; tone?: Tone }) {
  return (
    <Badge variant={toneBadge(useLabelTone(status, tone))} data-label="" className="shrink-0">
      <Text value={status} />
    </Badge>
  );
}

function LinkLabel({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("min-w-0 break-words pr-4", className)}>
      <WithoutReferences>
        <Text value={label} />
      </WithoutReferences>
    </span>
  );
}

function LinkRow({ item }: { item: LinkItem }) {
  const className = "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent";
  const content = (
    <>
      <LinkIcon item={item} />
      <LinkLabel label={item.label} className={cn("flex-1 group-hover:underline", isWebUrl(item.url) && "font-medium text-link")} />
      <LinkMeta item={item} />
    </>
  );

  return isWebUrl(item.url) ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

function LinkOutline({ item }: { item: LinkItem }) {
  return (
    <>
      <span className="flex h-6 items-center">
        <LinkIcon item={item} />
      </span>
      <div className="min-w-0 space-y-1">
        <div className="flex min-h-6 items-center leading-6">
          {isWebUrl(item.url) ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 font-medium text-link hover:underline">
              <LinkLabel label={item.label} />
            </a>
          ) : (
            <LinkLabel label={item.label} />
          )}
        </div>
        {item.items && (
          <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
            {item.items.map((entry, index) => (
              <li key={index} className="leading-6">
                <Text value={entry} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex min-h-6 items-start justify-end gap-2.5 leading-6">
        <LinkMeta item={item} />
      </div>
    </>
  );
}

export function LinksView({ section }: { section: LinksSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      {section.items.some((item) => item.items) ? (
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 gap-y-3 text-sm">
          {section.items.map((item, index) => (
            <LinkOutline key={index} item={item} />
          ))}
        </div>
      ) : (
        <div className="-mx-2 space-y-0.5">
          {section.items.map((item, index) => (
            <LinkRow key={index} item={item} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function sectionTexts(value: unknown, texts: string[] = []): string[] {
  if (typeof value === "string") {
    texts.push(value.trim());
  } else if (Array.isArray(value)) {
    value.forEach((entry) => sectionTexts(entry, texts));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, entry]) => {
      if (key !== "type" && key !== "title" && key !== "tone") {
        sectionTexts(entry, texts);
      }
    });
  }

  return texts;
}

function addsToRow(detail: Section | null | undefined, row: string[]): detail is Section {
  if (!detail) {
    return false;
  }

  const cells = new Set(row.map((cell) => cell.trim()));

  return sectionTexts(detail).some((text) => text !== "" && !cells.has(text));
}

function isSelecting(): boolean {
  const selection = window.getSelection();

  return selection !== null && !selection.isCollapsed && selection.toString().trim() !== "";
}

function DetailsRow({ sections, scopeKey, label, children }: {
  sections: Section[];
  scopeKey: string;
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <DetailsDialog sections={sections} scopeKey={scopeKey} open={open} onOpenChange={setOpen}>
      <tr
        tabIndex={0}
        aria-label={label.split("`").join("")}
        aria-haspopup="dialog"
        className="cursor-pointer border-b last:border-0 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
        onClick={(event) => {
          if (isSelecting() || (event.target as HTMLElement).closest("a, button")) {
            return;
          }

          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {children}
      </tr>
    </DetailsDialog>
  );
}

function narrowColumns(section: TableSection): boolean[] {
  return section.columns.map((column, index) =>
    [column, ...section.rows.map((row) => row[index] ?? "")].every((cell) => cell.split("`").join("").length <= NARROW_CELL_LENGTH),
  );
}

function TableRow({ section, index, narrow }: { section: TableSection; index: number; narrow: boolean[] }) {
  const row = section.rows[index];
  const cells = row.map((cell, cellIndex) => (
    <td
      key={cellIndex}
      className={cn("px-3 py-2 align-top", cellIndex === 0 && "font-medium", narrow[cellIndex] ? "w-px whitespace-nowrap" : "min-w-[14rem]")}
    >
      {narrow[cellIndex] ? (
        <KeepWhole>
          <CellText value={cell} />
        </KeepWhole>
      ) : (
        <CellText value={cell} />
      )}
    </td>
  ));
  const detail = section.details?.[index];
  const sections = addsToRow(detail, row) ? [detail] : [];

  return sections.length ? (
    <DetailsRow sections={sections} scopeKey={`${section.title}:${index}`} label={row[0] ?? ""}>
      {cells}
    </DetailsRow>
  ) : (
    <tr className="border-b last:border-0">{cells}</tr>
  );
}

const FILTERED_SEARCH_LENGTH = 10;

function useSectionFilters(
  title: string,
  cells: Record<string, FacetCell[]>,
  declared: TableSection["filters"],
  texts: string[],
  items?: number[],
) {
  const labels = usePillLabels();
  const fields = React.useMemo(() => filterFields(cells, declared, labels), [cells, declared, labels]);
  const entries = React.useMemo<FilterEntry[]>(
    () =>
      texts.map((text, index) => ({
        fields: Object.fromEntries(fields.map((field: FilterField) => [field.name, entryValues(cells[field.name]?.[index], field.pill)])),
        text: text.toLowerCase(),
        item: items?.[index],
      })),
    [cells, fields, texts, items],
  );
  const [state, setState] = useFilterHash(title, fields);
  const facets = React.useMemo(
    () => fields.filter((field) => distinctValues(entries, field.name) > 1 || (state.values[field.name] ?? []).length > 0),
    [entries, fields, state],
  );
  const listed = items ? new Set(items.filter((item) => item >= 0)).size : texts.length;
  const shown = facets.length > 0 || (declared !== false && listed > FILTERED_SEARCH_LENGTH);
  const active = shown && isActive(state);
  const visible = React.useMemo(
    () => entries.flatMap((entry, index) => (!active || matches(entry, state, fields) ? [index] : [])),
    [active, entries, fields, state],
  );
  const bar = shown ? <FilterBar label={title} fields={facets} entries={entries} state={state} onChange={setState} /> : null;

  return { bar, active, visible };
}

export function TableView({ section }: { section: TableSection }) {
  const narrow = React.useMemo(() => narrowColumns(section), [section]);
  const cells = React.useMemo(
    () => Object.fromEntries(section.columns.map((column, index) => [column, section.rows.map((row) => row[index] ?? "")])),
    [section],
  );
  const texts = React.useMemo(() => section.rows.map((row) => row.map(cellValue).join(" ")), [section]);
  const { bar, active, visible } = useSectionFilters(section.title, cells, section.filters, texts);

  return (
    <SectionCard
      title={section.title}
      count={visible.length}
      total={active ? section.rows.length : undefined}
      countNote={section.decisions ? decisionNote(section.open_rows?.length ?? 0) : undefined}
    >
      {bar}
      {active && visible.length === 0 && <NoMatches />}
      <Paged items={visible} pageSize={section.page_size} label={section.title}>
      {(rows) => (
      <ScrollTable>
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            {section.columns.map((column, index) => (
              <th key={index} className={cn("px-3 pb-2 font-medium", narrow[index] && "w-px whitespace-nowrap")}>
                <Text value={column} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((index) => (
            <TableRow key={index} section={section} index={index} narrow={narrow} />
          ))}
        </tbody>
      </ScrollTable>
      )}
      </Paged>
    </SectionCard>
  );
}

export function NotesView({ section }: { section: NotesSection }) {
  return (
    <SectionCard title={section.title}>
      <ul className="list-disc space-y-1.5 pl-5 text-sm">
        {section.items.map((item, index) => (
          <li key={index}>
            <Text value={item} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export function ImageView({ section }: { section: ImageSection }) {
  return (
    <SectionCard title={section.title}>
      <figure className="space-y-2">
        <img src={section.src} alt={section.alt} className="mx-auto h-auto max-w-full rounded-md border bg-white" />
        {section.caption && (
          <figcaption className="text-sm text-muted-foreground">
            <Text value={section.caption} />
          </figcaption>
        )}
      </figure>
    </SectionCard>
  );
}

function ChangeBadge({ badge }: { badge: Label }) {
  return <Pill pill={{ label: badge.label, tone: useLabelTone(badge.label, badge.tone) }} />;
}

export function ChangesView({ section }: { section: ChangesSection }) {
  return (
    <SectionCard title={section.title} count={section.items.length}>
      <div className="divide-y">
        {section.items.map((item, index) => (
          <div key={index} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-medium">
                <Text value={item.name} />
                {item.badge && (
                  <>
                    {" "}
                    <ChangeBadge badge={item.badge} />
                  </>
                )}
              </p>
              {item.detail && (
                <p className="text-xs text-muted-foreground">
                  <Text value={item.detail} />
                </p>
              )}
            </div>
            {item.pill ? (
              <span className="shrink-0">
                <ChangeBadge badge={item.pill} />
              </span>
            ) : (
              item.change && (
                <Badge variant={CHANGE_BADGES[item.change].variant} className="shrink-0">
                  {CHANGE_BADGES[item.change].label}
                </Badge>
              )
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function OutlineEntry({ item, storageKey }: { item: OutlineItem; storageKey: string }) {
  return (
    <Fold
      storageKey={storageKey}
      triggerClassName="py-2"
      title={item.title}
      lead={item.tone && <ToneDot tone={item.tone} />}
    >
      <p className="pb-2 pl-6 text-xs leading-5 text-muted-foreground">
        <Text value={item.detail} />
      </p>
    </Fold>
  );
}

export function TabsView({ section }: { section: TabsSection }) {
  const scope = React.useContext(SectionScope);
  const initial = section.active ?? section.tabs[0].title;
  const key = `tabs:${scope}:${section.title}:${initial}`;
  const [stored, setStored] = useStoredState("sessionStorage", key, initial);
  const indexOf = (title: string) => section.tabs.findIndex((tab) => tab.title === title);
  const active = [indexOf(stored), indexOf(initial)].find((index) => index >= 0) ?? 0;
  const current = section.tabs[active];

  return (
    <SectionCard title={section.title}>
      <div className="space-y-5">
        <SegmentedTabs
          className="overflow-x-auto"
          active={active}
          onSelect={(index) => setStored(section.tabs[index].title)}
          tabs={section.tabs.map((tab, index) => ({
            key: index,
            label: (
              <>
                <WithoutReferences>
                  <Text value={tab.title} />
                </WithoutReferences>
                {tab.badge && <Pill pill={tab.badge} />}
              </>
            ),
          }))}
        />
        <SectionLayout key={active} sections={current.sections} scope={`${key}:${active}`} />
      </div>
    </SectionCard>
  );
}

type TreeFilter = { shown: Set<string>; active: boolean };

const TreeFilterContext = React.createContext<TreeFilter>({ shown: new Set(), active: false });
const TreeOpenContext = React.createContext<[Set<string>, (path: string) => void]>([new Set(), () => undefined]);

function TreeBranch({ nodes, path, openDepth, storageKey }: {
  nodes: TreeNode[];
  path: number[];
  openDepth: number;
  storageKey: string;
}) {
  const filter = React.useContext(TreeFilterContext);
  const leaves = path.length > 0 && nodes.every((node) => !node.children);

  return (
    <ul
      className={cn(
        leaves ? "space-y-0.5" : "space-y-1.5",
        path.length > 0 && (leaves ? "ml-2 mt-1 border-l pl-2" : "ml-2 mt-1.5 border-l pl-4"),
      )}
      data-leaves={leaves ? "" : undefined}
    >
      {nodes.map((node, index) =>
        filter.active && !filter.shown.has([...path, index].join(".")) ? null : (
          <TreeEntry key={index} node={node} path={[...path, index]} openDepth={openDepth} storageKey={storageKey} bullet={leaves} />
        ),
      )}
    </ul>
  );
}

function TreeEntry({ node, path, openDepth, storageKey, bullet }: {
  node: TreeNode;
  path: number[];
  openDepth: number;
  storageKey: string;
  bullet: boolean;
}) {
  if (!node.children) {
    return bullet ? (
      <li className="ml-4 list-disc text-xs text-muted-foreground marker:text-muted-foreground/70" data-leaf="">
        <TreeRow node={node} leaf />
      </li>
    ) : (
      <li>
        <TreeRow node={node}>
          <span className="size-4 shrink-0" />
        </TreeRow>
      </li>
    );
  }

  return (
    <TreeBranchEntry
      node={node}
      nodes={node.children}
      path={path}
      openDepth={openDepth}
      storageKey={storageKey}
    />
  );
}

function TreeBranchEntry({ node, nodes, path, openDepth, storageKey }: {
  node: TreeNode;
  nodes: TreeNode[];
  path: number[];
  openDepth: number;
  storageKey: string;
}) {
  const [toggled, toggle] = React.useContext(TreeOpenContext);
  const pathKey = path.join(".");
  const stored = path.length <= openDepth !== toggled.has(pathKey);
  const setOpen = (next: boolean) => next !== stored && toggle(pathKey);
  const filter = React.useContext(TreeFilterContext);
  const [override, setOverride] = React.useState<boolean | null>(null);

  React.useEffect(() => setOverride(null), [filter]);

  const open = filter.active ? (override ?? true) : stored;
  const change = (next: boolean) => (filter.active ? setOverride(next) : setOpen(next));

  return (
    <Collapsible asChild open={open} onOpenChange={change}>
      <li>
        <TreeRow node={node}>
          <CollapsibleTrigger
            aria-label={`Toggle ${node.label.split("`").join("")}`}
            className="group mt-0.5 shrink-0 rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronRight className="size-4 transition-transform group-data-[state=open]:rotate-90" />
          </CollapsibleTrigger>
        </TreeRow>
        <CollapsibleContent>
          <TreeBranch nodes={nodes} path={path} openDepth={openDepth} storageKey={storageKey} />
        </CollapsibleContent>
      </li>
    </Collapsible>
  );
}

function TreeRow({ node, children, leaf }: { node: TreeNode; children?: React.ReactNode; leaf?: boolean }) {
  return (
    <div className={cn("flex items-start gap-2", leaf ? "text-xs leading-5 text-muted-foreground" : "text-sm")}>
      {children}
      {node.tone && (
        <span className="flex h-5 items-center">
          <ToneDot tone={node.tone} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p>
          <span className={cn(node.children && "font-medium", node.struck && "line-through")}>
            {node.url ? (
              <TextLink href={node.url}>
                <Text value={node.label} />
              </TextLink>
            ) : (
              <Text value={node.label} />
            )}
          </span>
          {node.meta && (
            <span className="text-xs tabular-nums text-muted-foreground">
              {" "}
              <Text value={node.meta} />
            </span>
          )}
        </p>
        {node.note && (
          <p className="text-[11px] font-normal leading-4 text-muted-foreground">
            <Text value={node.note} />
          </p>
        )}
        {node.detail && (
          <p className="text-xs text-muted-foreground">
            <LeadLabelText value={node.detail} />
          </p>
        )}
      </div>
    </div>
  );
}

const LEAD_LABEL = /^([A-Z][a-z]+(?: [a-z]+)?:)(\s+)/;

function LeadLabelText({ value }: { value: string }) {
  const match = LEAD_LABEL.exec(value);

  if (!match) {
    return <Text value={value} />;
  }

  return (
    <>
      <strong className="font-semibold text-foreground/80">{match[1]}</strong>
      {match[2]}
      <Text value={value.slice(match[0].length)} />
    </>
  );
}

function flattenTree(nodes: TreeNode[], path: number[] = []): { node: TreeNode; path: number[] }[] {
  return nodes.flatMap((node, index) => [
    { node, path: [...path, index] },
    ...flattenTree(node.children ?? [], [...path, index]),
  ]);
}

function listedItems(flat: { node: TreeNode; path: number[] }[]): number[] {
  const faceted = flat.some(({ node }) => node.facets && Object.keys(node.facets).length);
  const keys = flat.map(({ path }) => path.join("."));
  const owner = new Map<string, number>();

  return flat.map(({ node, path }, index) => {
    const inherited = path.slice(0, -1).map((_, depth) => owner.get(path.slice(0, depth + 1).join("."))).find((item) => item !== undefined);

    if (inherited !== undefined) return inherited;

    const listed = faceted ? Boolean(node.facets && Object.keys(node.facets).length) : !node.children?.length;

    if (!listed) return -1;

    owner.set(keys[index], index);

    return index;
  });
}

export function TreeView({ section }: { section: TreeSection }) {
  const scope = React.useContext(SectionScope);
  const flat = React.useMemo(() => flattenTree(section.items), [section]);
  const cells = React.useMemo(() => {
    const names = [...new Set(flat.flatMap(({ node }) => Object.keys(node.facets ?? {})))];

    return Object.fromEntries(names.map((name) => [name, flat.map(({ node }) => node.facets?.[name] ?? "—")]));
  }, [flat]);
  const texts = React.useMemo(
    () => flat.map(({ node }) => [node.label, node.note, node.meta, node.detail].filter(Boolean).map((text) => cellValue(text ?? "")).join(" ")),
    [flat],
  );
  const items = React.useMemo(() => listedItems(flat), [flat]);
  const { bar, active, visible } = useSectionFilters(section.title, cells, section.filters, texts, items);
  const listed = React.useMemo(() => [...new Set(items.filter((item) => item >= 0))], [items]);
  const matched = React.useMemo(() => new Set(visible.map((index) => items[index]).filter((item) => item >= 0)), [items, visible]);
  const filter = React.useMemo<TreeFilter>(() => {
    const shown = new Set<string>();

    visible.forEach((index) => {
      const path = flat[index].path;

      path.forEach((_, depth) => shown.add(path.slice(0, depth + 1).join(".")));
    });

    return { shown, active };
  }, [active, flat, visible]);
  const opened = useTreeHash(section.title);

  return (
    <SectionCard
      title={section.title}
      count={active ? matched.size : listed.length}
      total={active ? listed.length : undefined}
    >
      {bar}
      {active && visible.length === 0 && <NoMatches />}
      <TreeFilterContext.Provider value={filter}>
        <TreeOpenContext.Provider value={opened}>
          <TreeBranch
            nodes={section.items}
            path={[]}
            openDepth={section.open_all ? Infinity : (section.open_depth ?? DEFAULT_TREE_OPEN_DEPTH)}
            storageKey={`tree:${scope}:${section.title}`}
          />
        </TreeOpenContext.Provider>
      </TreeFilterContext.Provider>
    </SectionCard>
  );
}

export function OutlineView({ section }: { section: OutlineSection }) {
  const scope = React.useContext(SectionScope);
  const total = section.groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <SectionCard title={section.title} count={total}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] items-start gap-3">
        {section.groups.map((group, groupIndex) => (
          <div key={groupIndex} className="rounded-lg border p-3">
            <p className="mb-1 text-sm font-semibold">
              <Text value={group.title} />
            </p>
            <div className="divide-y">
              {group.items.map((item, index) => (
                <OutlineEntry
                  key={index}
                  item={item}
                  storageKey={`outline:${scope}:${section.title}:${groupIndex}:${index}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
