import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { TipAnchor } from "@dashboard/lib/tips";

const EDGE = 8;
const OFFSET = 8;

export function FloatingTip({ anchor, children }: { anchor: TipAnchor | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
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
      className="pointer-events-none fixed z-50 max-w-[18rem] space-y-0.5 rounded-md border bg-popover px-3 py-2 text-popover-foreground text-xs shadow-md"
      style={{ left: place?.left ?? 0, top: place?.top ?? 0, visibility: place ? "visible" : "hidden" }}
    >
      {children}
    </div>,
    document.body,
  );
}
