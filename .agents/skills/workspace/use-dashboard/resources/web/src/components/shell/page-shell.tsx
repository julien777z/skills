import type { ReactNode } from "react";

import { Box } from "@dashboard/components/layout/box";
import { Grid } from "@dashboard/components/layout/grid";

export function PageShell({ navbar, sidebar, children }: { navbar?: ReactNode; sidebar?: ReactNode; children: ReactNode }) {
  return (
    <Box screen>
      {navbar}
      <Box as="main" width={sidebar ? "wide" : "page"} paddingX="page" paddingY="page">
        {sidebar ? (
          <Grid columns="sidebar" gap="4xl">
            {sidebar}
            {children}
          </Grid>
        ) : (
          children
        )}
      </Box>
    </Box>
  );
}
