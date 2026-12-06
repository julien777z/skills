import type { HTMLAttributes, ReactNode } from "react";

export type FocusGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "style" | "role" | "tabIndex"> & { label: string; children: ReactNode };

export function FocusGroup({ label, children, ...props }: FocusGroupProps) {
  return (
    <div tabIndex={0} role="group" aria-label={label} className="rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" {...props}>
      {children}
    </div>
  );
}
