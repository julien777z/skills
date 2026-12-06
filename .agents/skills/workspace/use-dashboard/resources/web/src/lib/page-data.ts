type Packed = number | string | boolean | null | Packed[] | { [key: string]: Packed };

function unpack(value: Packed, strings: string[]): unknown {
  if (typeof value === "number") return strings[value];
  if (typeof value === "string") return Number(value);
  if (Array.isArray(value)) return value.map((entry) => unpack(entry, strings));
  if (value === null || typeof value === "boolean") return value;

  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, unpack(entry, strings)]));
}

export async function readPageData(element: HTMLElement): Promise<unknown> {
  const encoded = atob(JSON.parse(element.textContent as string) as string);
  const bytes = new Uint8Array(encoded.length);

  for (let index = 0; index < encoded.length; index += 1) bytes[index] = encoded.charCodeAt(index);

  const inflated = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  const { strings, tree } = JSON.parse(await new Response(inflated).text()) as { strings: string[]; tree: Packed };

  return unpack(tree, strings);
}
