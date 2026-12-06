import { Extensions, type IconEntries, type IconSize, type IconSlot } from "@dashboard/lib/extensions";
import { type ReactNode, useCallback, useContext } from "react";

export function useEntryIcon(): <Slot extends IconSlot>(slot: Slot, entry: IconEntries[Slot], size: IconSize) => ReactNode {
  const extensions = useContext(Extensions);

  return useCallback(
    (slot, entry, size) => {
      for (const extension of extensions) {
        const icon = extension.icons?.[slot]?.(entry, size);

        if (icon) return icon;
      }

      return null;
    },
    [extensions],
  );
}
