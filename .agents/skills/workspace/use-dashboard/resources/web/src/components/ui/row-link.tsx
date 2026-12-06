import type { ReactNode } from "react";

import { isWebUrl } from "@dashboard/lib/links";

const ROW = "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent";

export function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return isWebUrl(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={ROW}>
      {children}
    </a>
  ) : (
    <div className={ROW}>{children}</div>
  );
}
