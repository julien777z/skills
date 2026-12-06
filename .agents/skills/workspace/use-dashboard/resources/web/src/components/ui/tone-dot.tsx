import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";

export function ToneDot({ tone }: { tone?: Tone }) {
  return <span className={cn("size-2 shrink-0 rounded-full", tone ? TONES[tone].fill : "bg-muted-foreground/50")} />;
}
