import { cn } from "@dashboard/lib/utils";
import type { ReactNode } from "react";

export function CodeBlock({ language, wrap = false, children }: { language?: string; wrap?: boolean; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-muted/40">
      {language && <div className="border-b px-3 py-1 font-mono text-[11px] text-muted-foreground uppercase tracking-wide">{language}</div>}
      <pre
        data-keep-scroll
        className={cn("overflow-x-auto px-3 py-2 font-mono text-[12.5px] leading-5", wrap && "whitespace-pre-wrap wrap-anywhere")}
      >
        {children}
      </pre>
    </div>
  );
}
