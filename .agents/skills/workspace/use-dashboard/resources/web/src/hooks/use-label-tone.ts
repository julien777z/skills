import { LabelTones } from "@dashboard/lib/pills";
import type { Tone } from "@dashboard/types";
import { useContext } from "react";

export function useLabelTone(label: string, tone?: Tone): Tone | undefined {
  const tones = useContext(LabelTones);
  const plain = label.split("`").join("");

  return tones.has(plain) ? tones.get(plain) : tone;
}
