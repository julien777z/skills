import { slug } from "@dashboard/hooks/use-hash-location";
import { EMPTY_FILTERS, type FilterField, type FilterState } from "@dashboard/lib/filters";
import { useCallback, useEffect, useState } from "react";

const RANGE_SEPARATOR = "..";

function hashParts(): [string, URLSearchParams] {
  const hash = window.location.hash.slice(1);
  const split = hash.indexOf("?");

  return split < 0 ? [hash, new URLSearchParams()] : [hash.slice(0, split), new URLSearchParams(hash.slice(split + 1))];
}

function readState(key: string, fields: FilterField[]): FilterState {
  const [, params] = hashParts();
  const state: FilterState = { values: {}, ranges: {}, query: params.get(`${key}.q`) ?? "" };

  fields.forEach((field) => {
    const name = `${key}.${slug(field.name)}`;

    if (field.kind === "range") {
      const [low = "", high = ""] = (params.get(name) ?? "").split(RANGE_SEPARATOR);

      state.ranges[field.name] = [low, high];
    } else {
      state.values[field.name] = params.getAll(name);
    }
  });

  return state;
}

function writeParams(base: string, params: URLSearchParams) {
  const query = params.toString();

  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${base}${query ? `?${query}` : ""}`);
}

function writeState(key: string, fields: FilterField[], state: FilterState) {
  const [base, params] = hashParts();

  for (const name of [...params.keys()].filter((entry) => entry.startsWith(`${key}.`))) params.delete(name);

  if (state.query.trim()) params.set(`${key}.q`, state.query);

  fields.forEach((field) => {
    const name = `${key}.${slug(field.name)}`;
    const [low, high] = state.ranges[field.name] ?? ["", ""];

    if (field.kind === "range" && (low || high)) params.set(name, `${low}${RANGE_SEPARATOR}${high}`);
    for (const value of state.values[field.name] ?? []) params.append(name, value);
  });

  writeParams(base, params);
}

function readOpen(name: string, defaultOpen: boolean): boolean {
  const value = hashParts()[1].get(name);

  return value === null ? defaultOpen : value === "open";
}

export function useFoldHash(title: string, defaultOpen: boolean): [boolean, (open: boolean) => void] {
  const name = `fold.${slug(title)}`;
  const [open, setOpen] = useState(() => readOpen(name, defaultOpen));

  useEffect(() => {
    const update = () => setOpen(readOpen(name, defaultOpen));

    window.addEventListener("hashchange", update);

    return () => window.removeEventListener("hashchange", update);
  }, [name, defaultOpen]);

  const change = useCallback(
    (next: boolean) => {
      const [base, params] = hashParts();

      setOpen(next);
      params.delete(name);
      if (next !== defaultOpen) params.set(name, next ? "open" : "closed");
      writeParams(base, params);
    },
    [name, defaultOpen],
  );

  return [open, change];
}

function readToggled(name: string): Set<string> {
  const value = hashParts()[1].get(name);

  return new Set(value ? value.split(",") : []);
}

export function useTreeHash(title: string): [Set<string>, (path: string) => void] {
  const name = `tree.${slug(title)}`;
  const [toggled, setToggled] = useState(() => readToggled(name));

  useEffect(() => {
    const update = () => setToggled(readToggled(name));

    window.addEventListener("hashchange", update);

    return () => window.removeEventListener("hashchange", update);
  }, [name]);

  const toggle = useCallback(
    (path: string) => {
      const [base, params] = hashParts();
      const next = readToggled(name);

      if (next.has(path)) next.delete(path);
      else next.add(path);
      setToggled(next);
      params.delete(name);
      if (next.size) params.set(name, [...next].sort().join(","));
      writeParams(base, params);
    },
    [name],
  );

  return [toggled, toggle];
}

export function useFilterHash(title: string, fields: FilterField[]): [FilterState, (state: FilterState) => void] {
  const key = slug(title);
  const [state, setState] = useState<FilterState>(() => (fields.length ? readState(key, fields) : EMPTY_FILTERS));

  useEffect(() => {
    const update = () => setState(readState(key, fields));

    window.addEventListener("hashchange", update);

    return () => window.removeEventListener("hashchange", update);
  }, [key, fields]);

  const change = useCallback(
    (next: FilterState) => {
      setState(next);
      writeState(key, fields, next);
    },
    [key, fields],
  );

  return [state, change];
}
