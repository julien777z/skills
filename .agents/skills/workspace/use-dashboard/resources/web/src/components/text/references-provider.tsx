import { type ReactNode, useContext, useMemo } from "react";

import { compileReferences, References } from "@dashboard/lib/references";
import type { Reference } from "@dashboard/types";

export function ReferencesProvider({ references, children }: { references?: Reference[]; children: ReactNode }) {
  const parent = useContext(References);
  const links = useMemo(
    () => compileReferences([...[...(parent?.urls ?? [])].map(([text, url]) => ({ text, url })), ...(references ?? [])]),
    [parent, references],
  );

  return <References.Provider value={links}>{children}</References.Provider>;
}
