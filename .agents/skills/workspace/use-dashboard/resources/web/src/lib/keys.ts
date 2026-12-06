export type Keyed<Item> = { key: string; item: Item; position: number };

export function keyed<Item>(items: readonly Item[], name: (item: Item) => string): Keyed<Item>[] {
  const seen = new Map<string, number>();

  return items.map((item, position) => {
    const base = name(item);
    const count = (seen.get(base) ?? 0) + 1;

    seen.set(base, count);

    return { key: count === 1 ? base : `${base}#${count}`, item, position };
  });
}
