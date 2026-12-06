import type { Tone } from "@dashboard/types";
import { createContext } from "react";

export const LabelTones = createContext<ReadonlyMap<string, Tone | undefined>>(new Map());
