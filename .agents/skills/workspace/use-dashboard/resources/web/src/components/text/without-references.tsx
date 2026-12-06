import type { ReactNode } from "react";

import { LinkedBadges, NO_BADGES, References } from "@dashboard/lib/references";

export function WithoutReferences({ children }: { children: ReactNode }) {
  return (
    <References.Provider value={null}>
      <LinkedBadges.Provider value={NO_BADGES}>{children}</LinkedBadges.Provider>
    </References.Provider>
  );
}
