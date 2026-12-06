import { useEffect, useState } from "react";

import { readStored, type StorageArea, writeStored } from "@dashboard/lib/storage";

export function useStoredState<T extends string | boolean>(area: StorageArea, key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const saved = readStored(area, key);

    if (saved === null) return initial;

    return (typeof initial === "boolean" ? saved === "true" : saved) as T;
  });

  useEffect(() => {
    writeStored(area, key, String(value));
  }, [area, key, value]);

  return [value, setValue];
}
