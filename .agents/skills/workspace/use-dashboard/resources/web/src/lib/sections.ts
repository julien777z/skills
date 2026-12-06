import { createContext, type ReactNode } from "react";

import type { Section } from "@dashboard/types";

export type SectionRenderer = {
  render: (section: Section) => ReactNode;
  wide: (section: Section) => boolean;
};

export type SectionOptions = { hideCount: boolean; collapsed?: boolean; storageKey: string };

export const SectionRendererContext = createContext<SectionRenderer | null>(null);
export const SectionOptionsContext = createContext<SectionOptions>({ hideCount: false, storageKey: "" });
export const InDialogContext = createContext(false);
export const SectionScope = createContext("");

export function decisionNote(open: number): string {
  return open === 0 ? "all resolved" : `${open} open`;
}
