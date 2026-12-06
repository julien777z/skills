import { ChevronDown, X } from "lucide-react";

import { Button } from "@dashboard/components/ui/button";
import { Input } from "@dashboard/components/ui/input";
import { EMPTY_FILTERS, isActive, rangeValue, valueCounts, type FilterEntry, type FilterField, type FilterState } from "@dashboard/lib/filters";

const CONTROL =
  "h-7 rounded-md border border-input bg-background px-2 text-xs shadow-none outline-hidden transition-colors hover:border-input focus:outline-hidden focus-visible:border-ring focus-visible:ring-0 focus-visible:shadow-none";
const OPTION = "bg-popover text-popover-foreground";

function ValueSelect({ field, entries, state, fields, onChange }: {
  field: FilterField;
  entries: FilterEntry[];
  state: FilterState;
  fields: FilterField[];
  onChange: (state: FilterState) => void;
}) {
  const selected = state.values[field.name]?.[0] ?? "";
  const counts = valueCounts(entries, state, fields, field.name);

  return (
    <label className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
      {field.name}
      <span className="relative inline-flex items-center">
        <select
          aria-label={field.name}
          className={`${CONTROL} appearance-none pr-8 text-foreground`}
          value={selected}
          onChange={(event) => onChange({ ...state, values: { ...state.values, [field.name]: event.target.value ? [event.target.value] : [] } })}
        >
          <option className={OPTION} value="">All</option>
          {counts.map(([value, count]) => (
            <option className={OPTION} key={value} value={value} disabled={count === 0 && value !== selected}>
              {`${value} (${count})`}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 size-3.5 text-muted-foreground" />
      </span>
    </label>
  );
}

function RangeGroup({ field, entries, state, onChange }: {
  field: FilterField;
  entries: FilterEntry[];
  state: FilterState;
  onChange: (state: FilterState) => void;
}) {
  const [low, high] = state.ranges[field.name] ?? ["", ""];
  const values = entries
    .map((entry) => entry.fields[field.name]?.[0] ?? "")
    .filter((value) => rangeValue(value) !== null)
    .sort((left, right) => (rangeValue(left) ?? 0) - (rangeValue(right) ?? 0));
  const set = (next: [string, string]) => onChange({ ...state, ranges: { ...state.ranges, [field.name]: next } });
  const input = `${CONTROL} w-28`;

  return (
    <div role="group" aria-label={field.name} className="flex flex-wrap items-center gap-1">
      <span className="mr-0.5 whitespace-nowrap text-xs text-muted-foreground">{field.name}</span>
      <Input aria-label={`${field.name} from`} className={input} placeholder={values[0] ?? "from"} value={low} onChange={(event) => set([event.target.value, high])} />
      <span className="text-xs text-muted-foreground">–</span>
      <Input aria-label={`${field.name} to`} className={input} placeholder={values[values.length - 1] ?? "to"} value={high} onChange={(event) => set([low, event.target.value])} />
    </div>
  );
}

export function FilterBar({ label, fields, entries, state, onChange }: {
  label: string;
  fields: FilterField[];
  entries: FilterEntry[];
  state: FilterState;
  onChange: (state: FilterState) => void;
}) {
  return (
    <div data-filter-bar="" className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Input
        type="search"
        aria-label={`Search ${label}`}
        placeholder="Search"
        className={`${CONTROL} w-40`}
        value={state.query}
        onChange={(event) => onChange({ ...state, query: event.target.value })}
      />
      {fields.map((field) =>
        field.kind === "range" ? (
          <RangeGroup key={field.name} field={field} entries={entries} state={state} onChange={onChange} />
        ) : (
          <ValueSelect key={field.name} field={field} entries={entries} state={state} fields={fields} onChange={onChange} />
        ),
      )}
      {isActive(state) && (
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2" onClick={() => onChange(EMPTY_FILTERS)}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  );
}

export function NoMatches() {
  return <p className="py-2 text-sm text-muted-foreground">Nothing matches these filters.</p>;
}
