import { Box } from "@dashboard/components/layout/box";

import { Flex } from "@dashboard/components/layout/flex";
import { Type } from "@dashboard/components/text/type";
import { Button } from "@dashboard/components/ui/button";
import { type ReactNode, useState } from "react";

export function Paged<Item>({
  items,
  pageSize,
  label,
  children,
}: {
  items: Item[];
  pageSize?: number;
  label: string;
  children: (visible: Item[], start: number) => ReactNode;
}) {
  const [chosen, setPage] = useState(0);
  const size = pageSize && items.length > pageSize ? pageSize : Math.max(items.length, 1);
  const pages = Math.max(Math.ceil(items.length / size), 1);
  const page = Math.min(chosen, pages - 1);
  const start = page * size;
  const last = Math.min(items.length, start + size);

  return (
    <>
      {children(items.slice(start, last), start)}
      {pages > 1 && (
        <Box paddingTop="lg">
          <Flex as="nav" aria-label={`${label} pages`} align="center" justify="between" gap="sm">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Type size="xs" tone="muted" tabular>
              {start + 1}–{last} of {items.length}
            </Type>
            <Button variant="outline" size="sm" disabled={page === pages - 1} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </Flex>
        </Box>
      )}
    </>
  );
}
