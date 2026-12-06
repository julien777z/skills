import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

const optionVariants = cva("block w-full rounded-md px-2 py-1.5 text-left text-sm transition-opacity", {
  variants: {
    active: { true: "bg-muted/50" },
    dimmed: { true: "opacity-30" },
    opens: { true: "cursor-pointer hover:bg-muted/50" },
  },
});

export type OptionRowProps = Omit<VariantProps<typeof optionVariants>, "opens"> & {
  id: string;
  onActivate: () => void;
  onOpen?: () => void;
  children: ReactNode;
};

export function OptionRow({ id, active, dimmed, onActivate, onOpen, children }: OptionRowProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={Boolean(active)}
      aria-haspopup={onOpen ? "dialog" : undefined}
      className={cn(optionVariants({ active, dimmed, opens: Boolean(onOpen) }))}
      tabIndex={-1}
      onPointerEnter={onActivate}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (onOpen && event.key === "Enter") onOpen();
      }}
    >
      {children}
    </div>
  );
}
