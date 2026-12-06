export type TipAnchor = { x: number; top: number; bottom: number };

export function anchorOf(element: Element): TipAnchor {
  const rect = element.getBoundingClientRect();

  return { x: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom };
}
