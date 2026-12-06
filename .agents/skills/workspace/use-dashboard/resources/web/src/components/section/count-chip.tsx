export function CountChip({ count, total, note }: { count: number; total?: number; note?: string }) {
  const shown = total === undefined ? `${count}` : `${count} of ${total}`;

  return (
    <span className="whitespace-nowrap rounded-md bg-secondary px-1.5 font-normal text-muted-foreground text-xs tabular-nums">
      {note ? `${shown}, ${note}` : shown}
    </span>
  );
}
