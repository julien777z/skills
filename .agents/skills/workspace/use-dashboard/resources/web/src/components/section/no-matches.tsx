import { Box } from "@dashboard/components/layout/box";
import { Type } from "@dashboard/components/text/type";

export function NoMatches() {
  return (
    <Box paddingY="sm">
      <Type as="p" size="sm" tone="muted">
        Nothing matches these filters.
      </Type>
    </Box>
  );
}
