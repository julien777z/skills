import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes } from "react";

const fieldVariants = cva(
  "h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground shadow-none outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-ring",
  { variants: { width: { search: "w-40", range: "w-28" } } },
);

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style" | "width"> & VariantProps<typeof fieldVariants>;

export function Field({ width, ...props }: FieldProps) {
  return <input className={cn(fieldVariants({ width }))} {...props} />;
}
