import { createContext, type ReactNode } from "react";

import type { DiagramSection, Heading, LinkItem, Subject } from "@dashboard/types";

export type IconEntries = { heading: Heading; subject: Subject; link: LinkItem };

export type IconSlot = keyof IconEntries;

export type IconSize = "sm" | "md" | "lg";

export type DiagramFrame = { title: string; url?: string; nodes: string[] };

export type DashboardExtension = {
  icons?: { [Slot in IconSlot]?: (entry: IconEntries[Slot], size: IconSize) => ReactNode };
  diagramFrames?: (section: DiagramSection) => DiagramFrame[];
};

export const Extensions = createContext<readonly DashboardExtension[]>([]);
