import { GAPS, PADDINGS_X, PADDINGS_Y, type PrimitiveProps, ROW_GAPS } from "@dashboard/lib/primitives";
import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const flexVariants = cva("flex", {
  variants: {
    direction: { row: "flex-row", column: "flex-col" },
    gap: GAPS,
    rowGap: ROW_GAPS,
    align: { start: "items-start", center: "items-center", end: "items-end", baseline: "items-baseline", stretch: "items-stretch" },
    justify: { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" },
    wrap: { true: "flex-wrap" },
    inline: { true: "inline-flex" },
    grow: { true: "min-w-0 flex-1" },
    shrinkable: { true: "min-w-0" },
    fixed: { true: "shrink-0" },
    trailing: { true: "ml-auto" },
    height: { "5": "h-5", "6": "h-6", "9": "h-9", "line-6": "min-h-6 leading-6", "min-8": "min-h-8", "min-14": "min-h-14" },
    paddingX: PADDINGS_X,
    paddingY: PADDINGS_Y,
    full: { true: "w-full" },
    overlay: { true: "pointer-events-none absolute inset-0 p-10" },
  },
  defaultVariants: { direction: "row" },
});

export type FlexProps = PrimitiveProps & VariantProps<typeof flexVariants>;

export function Flex({
  as: Tag = "div",
  direction,
  gap,
  rowGap,
  align,
  justify,
  wrap,
  inline,
  grow,
  shrinkable,
  fixed,
  trailing,
  height,
  paddingX,
  paddingY,
  full,
  overlay,
  ...props
}: FlexProps) {
  return (
    <Tag
      className={cn(
        flexVariants({
          direction,
          gap,
          rowGap,
          align,
          justify,
          wrap,
          inline,
          grow,
          shrinkable,
          fixed,
          trailing,
          height,
          paddingX,
          paddingY,
          full,
          overlay,
        }),
      )}
      {...props}
    />
  );
}
