import type { ElementType, HTMLAttributes, Ref } from "react";

export type PrimitiveProps = Omit<HTMLAttributes<HTMLElement>, "className" | "style"> & {
  as?: ElementType;
  ref?: Ref<HTMLElement>;
};

export const GAPS = {
  none: "gap-0",
  "3xs": "gap-0.5",
  "2xs": "gap-1",
  xs: "gap-1.5",
  sm: "gap-2",
  md: "gap-2.5",
  lg: "gap-3",
  xl: "gap-4",
  "2xl": "gap-5",
  "3xl": "gap-6",
  "4xl": "gap-8",
} as const;

export const ROW_GAPS = { none: "gap-y-0", "3xs": "gap-y-0.5", "2xs": "gap-y-1", xs: "gap-y-1.5", sm: "gap-y-2", lg: "gap-y-3" } as const;

export const PADDINGS_X = {
  none: "px-0",
  "3xs": "px-1",
  "2xs": "px-1.5",
  sm: "px-2",
  md: "px-3",
  lg: "px-4",
  xl: "px-5",
  page: "px-4 sm:px-6",
} as const;

export const PADDINGS_Y = {
  none: "py-0",
  "3xs": "py-0.5",
  "2xs": "py-1",
  xs: "py-1.5",
  sm: "py-2",
  md: "py-2.5",
  lg: "py-3",
  xl: "py-4",
  "2xl": "py-5",
  page: "py-8",
} as const;
