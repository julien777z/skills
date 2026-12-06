import { useContext } from "react";

import { LabelTones } from "@dashboard/lib/pills";
import type { Tone } from "@dashboard/types";

export function useLabelTone(label: string, tone?: Tone): Tone | undefined {
  const tones = useContext(LabelTones);
  const plain = label.split("`").join("");

  return tones.has(plain) ? tones.get(plain) : tone;
}
