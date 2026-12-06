import { Stack } from "@dashboard/components/layout/stack";
import { DetailsDialog } from "@dashboard/components/section/details-dialog";
import { NoMatches } from "@dashboard/components/section/no-matches";
import { Paged } from "@dashboard/components/section/paged";
import { SectionCard } from "@dashboard/components/section/section-card";
import { ScrollTable } from "@dashboard/components/table/scroll-table";
import { TableCell } from "@dashboard/components/table/table-cell";
import { TableRow } from "@dashboard/components/table/table-row";
import { Text } from "@dashboard/components/text/text";
import { WebLink } from "@dashboard/components/text/web-link";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { useSectionFilters } from "@dashboard/hooks/use-section-filters";
import { cellValue } from "@dashboard/lib/filters";
import { keyed } from "@dashboard/lib/keys";
import { Unbroken } from "@dashboard/lib/references";
import { decisionNote } from "@dashboard/lib/sections";
import type { Section, TableSection } from "@dashboard/types";
import { type ReactNode, useMemo, useState } from "react";

const WHOLE_CELL_LINK = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/;
const NARROW_CELL_LENGTH = 40;

function CellText({ value }: { value: string }) {
  const link = WHOLE_CELL_LINK.exec(value.trim());

  if (!link) return <Text value={value} />;

  return (
    <WebLink href={link[2]}>
      <WithoutReferences>
        <Text value={link[1]} />
      </WithoutReferences>
    </WebLink>
  );
}

function sectionTexts(value: unknown, texts: string[] = []): string[] {
  if (typeof value === "string") {
    texts.push(value.trim());
  } else if (Array.isArray(value)) {
    for (const entry of value) sectionTexts(entry, texts);
  } else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      if (key !== "type" && key !== "title" && key !== "tone") sectionTexts(entry, texts);
    }
  }

  return texts;
}

function addsToRow(detail: Section | null | undefined, row: string[]): detail is Section {
  if (!detail) return false;

  const cells = new Set(row.map((cell) => cell.trim()));

  return sectionTexts(detail).some((text) => text !== "" && !cells.has(text));
}

function isSelecting(): boolean {
  const selection = window.getSelection();

  return selection !== null && !selection.isCollapsed && selection.toString().trim() !== "";
}

function DetailsRow({
  sections,
  scopeKey,
  label,
  children,
}: {
  sections: Section[];
  scopeKey: string;
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <DetailsDialog sections={sections} scopeKey={scopeKey} open={open} onOpenChange={setOpen}>
      <TableRow
        kind="interactive"
        tabIndex={0}
        aria-label={label.split("`").join("")}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (isSelecting() || (event.target as HTMLElement).closest("a, button")) return;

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
      </TableRow>
    </DetailsDialog>
  );
}

function narrowColumns(section: TableSection): boolean[] {
  return section.columns.map((column, index) =>
    [column, ...section.rows.map((row) => row[index] ?? "")].every((cell) => cell.split("`").join("").length <= NARROW_CELL_LENGTH),
  );
}

function BodyRow({ section, index, narrow }: { section: TableSection; index: number; narrow: boolean[] }) {
  const row = section.rows[index];
  const cells = keyed(section.columns, (column) => column).map(({ key, position }) => (
    <TableCell key={key} strong={position === 0} width={narrow[position] ? "content" : "wide"}>
      <Unbroken.Provider value={narrow[position]}>
        <CellText value={row[position] ?? ""} />
      </Unbroken.Provider>
    </TableCell>
  ));
  const detail = section.details?.[index];

  return addsToRow(detail, row) ? (
    <DetailsRow sections={[detail]} scopeKey={`${section.title}:${index}`} label={row[0] ?? ""}>
      {cells}
    </DetailsRow>
  ) : (
    <TableRow>{cells}</TableRow>
  );
}

export function TableView({ section }: { section: TableSection }) {
  const narrow = useMemo(() => narrowColumns(section), [section]);
  const cells = useMemo(
    () => Object.fromEntries(section.columns.map((column, index) => [column, section.rows.map((row) => row[index] ?? "")])),
    [section],
  );
  const texts = useMemo(() => section.rows.map((row) => row.map(cellValue).join(" ")), [section]);
  const { bar, active, visible } = useSectionFilters(section.title, cells, section.filters, texts);

  return (
    <SectionCard
      title={section.title}
      count={visible.length}
      total={active ? section.rows.length : undefined}
      countNote={section.decisions ? decisionNote(section.open_rows?.length ?? 0) : undefined}
    >
      <Stack gap="lg">
        {bar}
        {active && visible.length === 0 && <NoMatches />}
        <div>
          <Paged items={visible} pageSize={section.page_size} label={section.title}>
            {(rows) => (
              <ScrollTable>
                <thead>
                  <TableRow kind="head">
                    {keyed(section.columns, (column) => column).map(({ key, item: column, position }) => (
                      <TableCell key={key} kind="head" width={narrow[position] ? "content" : "auto"}>
                        <Text value={column} />
                      </TableCell>
                    ))}
                  </TableRow>
                </thead>
                <tbody>
                  {rows.map((index) => (
                    <BodyRow key={index} section={section} index={index} narrow={narrow} />
                  ))}
                </tbody>
              </ScrollTable>
            )}
          </Paged>
        </div>
      </Stack>
    </SectionCard>
  );
}
