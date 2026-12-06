import { type DashboardExtension, Extensions } from "@dashboard/lib/extensions";
import { type ReactNode, useContext, useMemo } from "react";

export function ExtensionProvider({ extension, children }: { extension: DashboardExtension; children: ReactNode }) {
  const parent = useContext(Extensions);
  const extensions = useMemo(() => (parent.includes(extension) ? parent : [...parent, extension]), [parent, extension]);

  return <Extensions.Provider value={extensions}>{children}</Extensions.Provider>;
}
