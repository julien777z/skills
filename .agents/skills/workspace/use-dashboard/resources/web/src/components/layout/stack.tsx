import { cva, type VariantProps } from "class-variance-authority";

import type { PrimitiveProps } from "@dashboard/lib/primitives";
import { cn } from "@dashboard/lib/utils";

const stackVariants = cva("min-w-0", {
  variants: {
    gap: {
      none: "",
      "3xs": "space-y-0.5",
      "2xs": "space-y-1",
      xs: "space-y-1.5",
      sm: "space-y-2",
      lg: "space-y-3",
      xl: "space-y-4",
      "2xl": "space-y-5",
      "3xl": "space-y-6",
    },
    marker: { disc: "list-disc", decimal: "list-decimal", none: "list-none" },
    indent: { sm: "pl-1", md: "pl-4", lg: "pl-5" },
    divided: { true: "divide-y" },
    separated: {
      md: "divide-y [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 *:py-2.5",
      xl: "divide-y [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 *:py-5",
    },
    branch: { leaves: "mt-1 ml-2 border-l pl-2", nodes: "mt-1.5 ml-2 border-l pl-4" },
    grow: { true: "flex-1" },
    fixed: { true: "shrink-0" },
    basis: { legend: "basis-56" },
  },
  defaultVariants: { gap: "none" },
});

export type StackProps = PrimitiveProps & VariantProps<typeof stackVariants> & { start?: number };

export function Stack({ as: Tag = "div", gap, marker, indent, divided, separated, grow, fixed, branch, basis, ...props }: StackProps) {
  return <Tag className={cn(stackVariants({ gap, marker, indent, divided, separated, grow, fixed, branch, basis }))} {...props} />;
}
