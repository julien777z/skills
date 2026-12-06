import { cn } from "@dashboard/lib/utils";
import { cva } from "class-variance-authority";

type Marker = "+" | "-" | " ";

const rowVariants = cva("flex min-h-5 min-w-max whitespace-pre pr-4", {
  variants: { marker: { "+": "bg-success/10", "-": "bg-destructive/10", " ": "" } },
});

const markerVariants = cva("w-6 shrink-0 select-none text-center", {
  variants: { marker: { "+": "text-success", "-": "text-destructive", " ": "" } },
});

export function DiffRow({ marker, number, numberWidth, text }: { marker: Marker; number?: number; numberWidth?: number; text: string }) {
  return (
    <div data-change={marker === " " ? undefined : ""} className={cn(rowVariants({ marker }))}>
      <span className={cn(markerVariants({ marker }))}>{marker === " " ? "" : marker}</span>
      {numberWidth !== undefined && (
        <span className="shrink-0 select-none pr-3 text-right text-muted-foreground" style={{ width: `${numberWidth + 2}ch` }}>
          {number}
        </span>
      )}
      <span>{text}</span>
    </div>
  );
}
