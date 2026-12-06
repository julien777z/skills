import { createContext, useEffect, useState } from "react";

export const SectionScope = createContext("");

export type StorageArea = "sessionStorage" | "localStorage";

export function readStored(area: StorageArea, key: string): string | null {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(area: StorageArea, key: string, value: string | null) {
  try {
    if (value === null) window[area].removeItem(key);
    else window[area].setItem(key, value);
  } catch {
    return;
  }
}

function useStoredState<T extends string | boolean>(area: StorageArea, key: string, initial: T): [T, (value: T) => void] {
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

export function useSessionState<T extends string | boolean>(key: string, initial: T): [T, (value: T) => void] {
  return useStoredState("sessionStorage", key, initial);
}

export function useLocalState<T extends string | boolean>(key: string, initial: T): [T, (value: T) => void] {
  return useStoredState("localStorage", key, initial);
}
