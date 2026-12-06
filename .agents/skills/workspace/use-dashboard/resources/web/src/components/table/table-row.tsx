import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";

const rowVariants = cva("", {
  variants: {
    kind: {
      body: "border-b last:border-0",
      head: "border-b text-left text-muted-foreground",
      interactive: "cursor-pointer border-b last:border-0 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-hidden",
    },
  },
  defaultVariants: { kind: "body" },
});

export type TableRowProps = Omit<HTMLAttributes<HTMLTableRowElement>, "className" | "style"> &
  VariantProps<typeof rowVariants> & { children?: ReactNode };

export function TableRow({ kind, ...props }: TableRowProps) {
  return <tr className={cn(rowVariants({ kind }))} {...props} />;
}
