import * as React from "react";

import { Button } from "@dashboard/components/ui/button";

export function Paged<Item>({
  items,
  pageSize,
  label,
  children,
}: {
  items: Item[];
  pageSize?: number;
  label: string;
  children: (visible: Item[], start: number) => React.ReactNode;
}) {
  const [chosen, setPage] = React.useState(0);
  const size = pageSize && items.length > pageSize ? pageSize : Math.max(items.length, 1);
  const pages = Math.max(Math.ceil(items.length / size), 1);
  const page = Math.min(chosen, pages - 1);
  const start = page * size;
  const last = Math.min(items.length, start + size);

  return (
    <>
      {children(items.slice(start, last), start)}
      {pages > 1 && (
        <nav aria-label={`${label} pages`} className="flex items-center justify-between gap-2 pt-3">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-xs tabular-nums text-muted-foreground">
            {start + 1}–{last} of {items.length}
          </span>
          <Button variant="outline" size="sm" disabled={page === pages - 1} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </nav>
      )}
    </>
  );
}
