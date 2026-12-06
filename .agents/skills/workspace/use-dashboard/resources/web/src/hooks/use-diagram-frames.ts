import { useContext, useMemo } from "react";

import { type DiagramFrame, Extensions } from "@dashboard/lib/extensions";
import type { DiagramSection } from "@dashboard/types";

export function useDiagramFrames(section: DiagramSection): DiagramFrame[] {
  const extensions = useContext(Extensions);

  return useMemo(() => extensions.flatMap((extension) => extension.diagramFrames?.(section) ?? []), [extensions, section]);
}
