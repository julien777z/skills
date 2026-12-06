import { createContext } from "react";

export type SourceLines = { start: number; end: number };

export type BlockAttributes = (lines: SourceLines) => Record<`data-${string}`, string> | undefined;

export const BlockAttributesContext = createContext<BlockAttributes | null>(null);
