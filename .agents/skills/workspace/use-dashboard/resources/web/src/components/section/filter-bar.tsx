import { Flex } from "@dashboard/components/layout/flex";
import { Type } from "@dashboard/components/text/type";
import { Button } from "@dashboard/components/ui/button";
import { Field } from "@dashboard/components/ui/field";
import { Select } from "@dashboard/components/ui/select";
import {
  EMPTY_FILTERS,
  type FilterEntry,
  type FilterField,
  type FilterState,
  isActive,
  rangeValue,
  valueCounts,
} from "@dashboard/lib/filters";
import { X } from "lucide-react";

type FilterControlProps = {
  field: FilterField;
  entries: FilterEntry[];
  state: FilterState;
  onChange: (state: FilterState) => void;
};

function ValueSelect({ field, entries, state, fields, onChange }: FilterControlProps & { fields: FilterField[] }) {
  const selected = state.values[field.name]?.[0] ?? "";
  const counts = valueCounts(entries, state, fields, field.name);

  return (
    <Flex as="label" align="center" gap="xs">
      <Type size="xs" tone="muted" nowrap>
        {field.name}
      </Type>
      <Select
        aria-label={field.name}
        value={selected}
        onChange={(event) =>
          onChange({ ...state, values: { ...state.values, [field.name]: event.target.value ? [event.target.value] : [] } })
        }
      >
        <option value="">All</option>
        {counts.map(([value, count]) => (
          <option key={value} value={value} disabled={count === 0 && value !== selected}>
            {`${value} (${count})`}
          </option>
        ))}
      </Select>
    </Flex>
  );
}

function RangeGroup({ field, entries, state, onChange }: FilterControlProps) {
  const [low, high] = state.ranges[field.name] ?? ["", ""];
  const values = entries
    .map((entry) => entry.fields[field.name]?.[0] ?? "")
    .filter((value) => rangeValue(value) !== null)
    .sort((left, right) => (rangeValue(left) ?? 0) - (rangeValue(right) ?? 0));
  const set = (next: [string, string]) => onChange({ ...state, ranges: { ...state.ranges, [field.name]: next } });

  return (
    <Flex role="group" aria-label={field.name} wrap align="center" gap="2xs">
      <Type size="xs" tone="muted" nowrap>
        {field.name}
      </Type>
      <Field
        aria-label={`${field.name} from`}
        width="range"
        placeholder={values[0] ?? "from"}
        value={low}
        onChange={(event) => set([event.target.value, high])}
      />
      <Type size="xs" tone="muted">
        –
      </Type>
      <Field
        aria-label={`${field.name} to`}
        width="range"
        placeholder={values[values.length - 1] ?? "to"}
        value={high}
        onChange={(event) => set([low, event.target.value])}
      />
    </Flex>
  );
}

export function FilterBar({
  label,
  fields,
  entries,
  state,
  onChange,
}: {
  label: string;
  fields: FilterField[];
  entries: FilterEntry[];
  state: FilterState;
  onChange: (state: FilterState) => void;
}) {
  return (
    <Flex data-filter-bar="" wrap align="center" gap="xl" rowGap="sm">
      <Field
        type="search"
        aria-label={`Search ${label}`}
        placeholder="Search"
        width="search"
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
        <Button variant="ghost" size="xs" onClick={() => onChange(EMPTY_FILTERS)}>
          <X />
          Clear filters
        </Button>
      )}
    </Flex>
  );
}
