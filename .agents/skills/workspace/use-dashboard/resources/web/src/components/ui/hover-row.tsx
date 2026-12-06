import type { ReactNode } from "react";

const ROW = "flex min-h-8 w-full min-w-0 items-center gap-2 px-2 py-1 text-left text-sm";

export function HoverRow({ onOpen, children }: { onOpen?: () => void; children: ReactNode }) {
  if (onOpen) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        className={`${ROW} group cursor-pointer rounded-md hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-hidden`}
        onClick={onOpen}
      >
        {children}
      </button>
    );
  }

  return <div className={ROW}>{children}</div>;
}
