import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";

export function LegendSwatch({ state, tone, dashed, background }: { state: string; tone: Tone; dashed: boolean; background?: string }) {
  return (
    <span
      data-state={state}
      className={cn("size-3 rounded-[3px] border-[1.5px] border-current", TONES[tone].text, dashed && "border-dashed")}
      style={{ background }}
    />
  );
}
