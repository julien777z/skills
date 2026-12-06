import { type ReactNode, useContext, useMemo } from "react";

import { FilterBar } from "@dashboard/components/section/filter-bar";
import { useFilterHash } from "@dashboard/hooks/use-filter-hash";
import { distinctValues, entryValues, type FacetCell, type FilterEntry, filterFields, isActive, matches } from "@dashboard/lib/filters";
import { LabelTones } from "@dashboard/lib/pills";
import type { FilterSpec } from "@dashboard/types";

const FILTERED_SEARCH_LENGTH = 10;

export type SectionFilters = { bar: ReactNode; active: boolean; visible: number[] };

export function useSectionFilters(
  title: string,
  cells: Record<string, FacetCell[]>,
  declared: FilterSpec[] | false | undefined,
  texts: string[],
  items?: number[],
): SectionFilters {
  const labels = useContext(LabelTones);
  const fields = useMemo(() => filterFields(cells, declared, labels), [cells, declared, labels]);
  const entries = useMemo<FilterEntry[]>(
    () =>
      texts.map((text, index) => ({
        fields: Object.fromEntries(fields.map((field) => [field.name, entryValues(cells[field.name]?.[index], field.pill)])),
        text: text.toLowerCase(),
        item: items?.[index],
      })),
    [cells, fields, texts, items],
  );
  const [state, setState] = useFilterHash(title, fields);
  const facets = useMemo(
    () => fields.filter((field) => distinctValues(entries, field.name) > 1 || (state.values[field.name] ?? []).length > 0),
    [entries, fields, state],
  );
  const listed = items ? new Set(items.filter((item) => item >= 0)).size : texts.length;
  const shown = facets.length > 0 || (declared !== false && listed > FILTERED_SEARCH_LENGTH);
  const active = shown && isActive(state);
  const visible = useMemo(
    () => entries.flatMap((entry, index) => (!active || matches(entry, state, fields) ? [index] : [])),
    [active, entries, fields, state],
  );
  const bar = shown ? <FilterBar label={title} fields={facets} entries={entries} state={state} onChange={setState} /> : null;

  return { bar, active, visible };
}
