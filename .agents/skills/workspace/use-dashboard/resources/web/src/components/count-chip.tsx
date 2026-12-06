import { cn } from "@dashboard/lib/utils";

export function CountChip({ count, total, note, className }: { count: number; total?: number; note?: string; className?: string }) {
  const shown = total === undefined ? `${count}` : `${count} of ${total}`;

  return (
    <span className={cn("whitespace-nowrap rounded-md bg-secondary px-1.5 text-xs font-normal tabular-nums text-muted-foreground", className)}>
      {note ? `${shown}, ${note}` : shown}
    </span>
  );
}
