import type { HTMLAttributes, ReactNode } from "react";

export type OptionListProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "style" | "role" | "tabIndex"> & {
  label: string;
  activeOption?: string;
  children: ReactNode;
};

export function OptionList({ label, activeOption, children, ...props }: OptionListProps) {
  return (
    <div
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={activeOption}
      className="rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      {...props}
    >
      {children}
    </div>
  );
}
