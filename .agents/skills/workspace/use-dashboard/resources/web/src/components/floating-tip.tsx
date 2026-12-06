import * as React from "react";
import { createPortal } from "react-dom";

const EDGE = 8;
const OFFSET = 8;

export type TipAnchor = { x: number; top: number; bottom: number };

export function anchorOf(element: Element): TipAnchor {
  const rect = element.getBoundingClientRect();

  return { x: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom };
}

export function FloatingTip({ anchor, children }: { anchor: TipAnchor | null; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [place, setPlace] = React.useState<{ left: number; top: number } | null>(null);

  React.useLayoutEffect(() => {
    const tip = ref.current;

    if (!anchor || !tip) {
      setPlace(null);
      return;
    }

    const { width, height } = tip.getBoundingClientRect();
    const left = Math.min(Math.max(anchor.x - width / 2, EDGE), window.innerWidth - width - EDGE);
    const above = anchor.top - height - OFFSET;

    setPlace({ left, top: above >= EDGE ? above : anchor.bottom + OFFSET });
  }, [anchor]);

  if (!anchor) return null;

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      className="pointer-events-none fixed z-50 max-w-[18rem] space-y-0.5 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
      style={{ left: place?.left ?? 0, top: place?.top ?? 0, visibility: place ? "visible" : "hidden" }}
    >
      {children}
    </div>,
    document.body,
  );
}
