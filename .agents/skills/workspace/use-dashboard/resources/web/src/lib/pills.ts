import { createContext } from "react";

import type { Tone } from "@dashboard/types";

export const LabelTones = createContext<ReadonlyMap<string, Tone | undefined>>(new Map());
