import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const cellVariants = cva("px-3", {
  variants: {
    kind: { head: "pb-2 font-medium", body: "py-2 align-top", roomy: "py-3 align-top", "head-bottom": "pb-2 align-bottom font-medium" },
    width: { content: "w-px whitespace-nowrap", wide: "min-w-56", auto: "" },
    strong: { true: "font-medium" },
  },
  defaultVariants: { kind: "body", width: "auto" },
});

export type TableCellProps = VariantProps<typeof cellVariants> & { children?: ReactNode };

export function TableCell({ kind, width, strong, children }: TableCellProps) {
  const Tag = kind === "head" || kind === "head-bottom" ? "th" : "td";

  return <Tag className={cn(cellVariants({ kind, width, strong }))}>{children}</Tag>;
}
