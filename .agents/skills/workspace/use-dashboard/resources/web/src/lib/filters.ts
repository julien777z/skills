import type { FilterSpec } from "@dashboard/types";

export type FilterKind = "values" | "range";

export type FilterField = { name: string; kind: FilterKind; pill: boolean };

export type FilterEntry = { fields: Record<string, string[]>; text: string; item?: number };

export type FilterState = { values: Record<string, string[]>; ranges: Record<string, [string, string]>; query: string };

export const EMPTY_FILTERS: FilterState = { values: {}, ranges: {}, query: "" };

const PLACEHOLDERS = new Set(["—", "–", "-", "n/a", "none", "(none)", "empty", "nil", "null", "tbd"]);
const PILL = /^(?:`[^`]+`\s*)+$/;
const PILL_LABEL = /`([^`]+)`/g;
const LINK = /\[([^\]]+)\]\([^)]+\)/g;
const NUMBER = /^[-+]?\d+(?:\.\d+)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}/;

export function cellValue(cell: string): string {
  return cell.replace(LINK, "$1").split("`").join("").trim();
}

function isPlaceholder(cell: string): boolean {
  const text = cell.trim();

  return !text.startsWith("`") && PLACEHOLDERS.has(text.toLowerCase());
}

function pillLabels(cell: string, labels: ReadonlyMap<string, unknown>): string[] | null {
  if (!PILL.test(cell.trim())) return null;

  const found = [...cell.matchAll(PILL_LABEL)].map((match) => match[1]);

  return found.every((label) => labels.has(label)) ? found : null;
}

export type FacetCell = string | string[];

function pillCells(cells: FacetCell[], labels: ReadonlyMap<string, unknown>): string[] | null {
  const filled = cells.flat().filter((cell) => !isPlaceholder(cell));
  const found = filled.map((cell) => pillLabels(cell, labels));

  return filled.length && found.every(Boolean) ? (found as string[][]).flat() : null;
}

export function filterFields(
  cells: Record<string, FacetCell[]>,
  declared: FilterSpec[] | false | undefined,
  labels: ReadonlyMap<string, unknown>,
): FilterField[] {
  const listed = new Map((Array.isArray(declared) ? declared : []).map((filter) => [filter.field, filter.kind ?? "values"]));

  return [...listed].flatMap(([name, kind]) =>
    name in cells ? [{ name, kind, pill: pillCells(cells[name], labels) !== null }] : [],
  );
}

export function entryValues(cell: FacetCell | undefined, pill: boolean): string[] {
  if (Array.isArray(cell)) return cell.flatMap((value) => entryValues(value, pill));
  if (cell === undefined || isPlaceholder(cell)) return [];

  return pill ? [...cell.matchAll(PILL_LABEL)].map((match) => match[1]) : [cellValue(cell)];
}

export function rangeValue(value: string): number | null {
  if (NUMBER.test(value)) return Number(value);

  return DATE.test(value) ? Date.parse(value.slice(0, 10)) : null;
}

function inRange(value: string, [low, high]: [string, string]): boolean {
  const number = rangeValue(value);
  const from = low ? rangeValue(low) : null;
  const to = high ? rangeValue(high) : null;

  if (from === null && to === null) return true;
  if (number === null) return false;

  return (from === null || number >= from) && (to === null || number <= to);
}

export function distinctValues(entries: FilterEntry[], field: string): number {
  return new Set(entries.flatMap((entry) => entry.fields[field] ?? [])).size;
}

export function isActive(state: FilterState): boolean {
  return (
    state.query.trim() !== "" ||
    Object.values(state.values).some((values) => values.length > 0) ||
    Object.values(state.ranges).some(([low, high]) => low !== "" || high !== "")
  );
}

export function matches(entry: FilterEntry, state: FilterState, fields: FilterField[], except?: string): boolean {
  const query = state.query.trim().toLowerCase();

  if (query && !entry.text.includes(query)) return false;

  return fields.every((field) => {
    if (field.name === except) return true;

    const values = entry.fields[field.name] ?? [];

    if (field.kind === "range") return inRange(values[0] ?? "", state.ranges[field.name] ?? ["", ""]);

    const selected = state.values[field.name] ?? [];

    return selected.length === 0 || selected.some((value) => values.includes(value));
  });
}

export function valueCounts(entries: FilterEntry[], state: FilterState, fields: FilterField[], field: string): [string, number][] {
  const items = new Map<string, Set<number>>();

  entries.forEach((entry, index) => {
    const included = matches(entry, state, fields, field);

    new Set(entry.fields[field] ?? []).forEach((value) => {
      const counted = items.get(value) ?? new Set<number>();

      if (included && entry.item !== -1) counted.add(entry.item ?? index);
      items.set(value, counted);
    });
  });

  const counts = [...items].map(([value, counted]): [string, number] => [value, counted.size]);

  return counts.sort(([left, leftCount], [right, rightCount]) => rightCount - leftCount || left.localeCompare(right));
}
