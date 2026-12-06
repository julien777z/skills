import { LinkedBadges, NO_BADGES, References } from "@dashboard/lib/references";
import type { ReactNode } from "react";

export function WithoutReferences({ children }: { children: ReactNode }) {
  return (
    <References.Provider value={null}>
      <LinkedBadges.Provider value={NO_BADGES}>{children}</LinkedBadges.Provider>
    </References.Provider>
  );
}
