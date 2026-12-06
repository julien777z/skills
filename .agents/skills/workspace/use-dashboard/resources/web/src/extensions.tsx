import * as React from "react";

import type { DiagramSection, Heading, LinkItem, Subject } from "@dashboard/types";

export type IconEntries = { heading: Heading; subject: Subject; link: LinkItem };

export type IconSlot = keyof IconEntries;

export type DiagramFrame = { title: string; url?: string; nodes: string[] };

export type DashboardExtension = {
  icons?: { [Slot in IconSlot]?: (entry: IconEntries[Slot], className: string) => React.ReactNode };
  diagramFrames?: (section: DiagramSection) => DiagramFrame[];
};

const Extensions = React.createContext<readonly DashboardExtension[]>([]);

export function ExtensionProvider({ extension, children }: { extension: DashboardExtension; children: React.ReactNode }) {
  const parent = React.useContext(Extensions);
  const extensions = React.useMemo(
    () => (parent.includes(extension) ? parent : [...parent, extension]),
    [parent, extension],
  );

  return <Extensions.Provider value={extensions}>{children}</Extensions.Provider>;
}

export function useEntryIcon(): <Slot extends IconSlot>(slot: Slot, entry: IconEntries[Slot], className: string) => React.ReactNode {
  const extensions = React.useContext(Extensions);

  return React.useCallback(
    (slot, entry, className) => {
      for (const extension of extensions) {
        const icon = extension.icons?.[slot]?.(entry, className);

        if (icon) return icon;
      }

      return null;
    },
    [extensions],
  );
}

export function useDiagramFrames(section: DiagramSection): DiagramFrame[] {
  const extensions = React.useContext(Extensions);

  return React.useMemo(
    () => extensions.flatMap((extension) => extension.diagramFrames?.(section) ?? []),
    [extensions, section],
  );
}
