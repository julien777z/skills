import { cva, type VariantProps } from "class-variance-authority";
import type { CSSProperties } from "react";

import { GAPS, type PrimitiveProps } from "@dashboard/lib/primitives";
import { cn } from "@dashboard/lib/utils";

const gridVariants = cva("grid min-w-0", {
  variants: {
    columns: {
      one: "grid-cols-1",
      cards: "grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]",
      groups: "grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]",
      sections: "grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))]",
      steps: "grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))]",
      "steps-split": "grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] lg:grid-cols-1",
      weighted: "grid-cols-1 md:grid-cols-(--run-columns)",
      metrics: "grid-cols-2 md:grid-cols-4",
      sidebar: "lg:grid-cols-[17rem_minmax(0,1fr)]",
      aside: "xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]",
      outline: "grid-cols-[auto_minmax(0,1fr)_auto]",
      lanes: "grid-cols-[7.5rem_1fr] sm:grid-cols-[minmax(7rem,14rem)_1fr]",
      split: "lg:grid-cols-[auto_minmax(18rem,1fr)] lg:items-start",
    },
    gap: GAPS,
    gapX: { md: "gap-x-2.5", "3xl": "gap-x-7" },
    gapY: { lg: "gap-y-3" },
    align: { start: "items-start" },
  },
});

export type GridProps = PrimitiveProps & VariantProps<typeof gridVariants> & { weights?: number[]; minWidth?: string };

export function Grid({ as: Tag = "div", columns, gap, gapX, gapY, align, weights, minWidth, ...props }: GridProps) {
  const style: CSSProperties = {
    ...(weights && { "--run-columns": weights.map((weight) => `minmax(0,${weight}fr)`).join(" ") }),
    ...(minWidth && { minWidth }),
  };

  return <Tag className={cn(gridVariants({ columns, gap, gapX, gapY, align }))} style={style} {...props} />;
}
