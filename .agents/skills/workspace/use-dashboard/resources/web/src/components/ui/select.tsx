import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className" | "style">;

export function Select({ children, ...props }: SelectProps) {
  return (
    <span className="relative inline-flex items-center">
      <select
        className="h-7 appearance-none rounded-md border border-input bg-background px-2 pr-8 text-xs text-foreground outline-hidden transition-colors focus-visible:border-ring [&>option]:bg-popover [&>option]:text-popover-foreground"
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 size-3.5 text-muted-foreground" />
    </span>
  );
}
