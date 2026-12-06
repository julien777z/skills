import type { Change, Tone } from "@dashboard/types";

export type ChangeState = Change | "unchanged";

export const CHANGE_TONES: Record<ChangeState, Tone> = {
  added: "good",
  changed: "sky",
  removed: "critical",
  unchanged: "neutral",
};

export const TONE_COLOR: Record<Tone, string> = {
  critical: "destructive",
  warning: "warning",
  good: "success",
  accent: "info",
  done: "done",
  neutral: "muted-foreground",
  sky: "tone-sky",
  fuchsia: "tone-fuchsia",
  cyan: "tone-cyan",
  teal: "tone-teal",
  lime: "tone-lime",
  yellow: "tone-yellow",
  brown: "tone-brown",
  olive: "tone-olive",
  indigo: "tone-indigo",
  plum: "tone-plum",
  forest: "tone-forest",
  violet: "tone-violet",
  magenta: "tone-magenta",
  tan: "tone-tan",
  slate: "tone-slate",
};

export type BadgeVariant =
  | "destructive"
  | "warning"
  | "success"
  | "info"
  | "done"
  | "secondary"
  | "tone-sky"
  | "tone-fuchsia"
  | "tone-cyan"
  | "tone-teal"
  | "tone-lime"
  | "tone-yellow"
  | "tone-brown"
  | "tone-olive"
  | "tone-indigo"
  | "tone-plum"
  | "tone-forest"
  | "tone-violet"
  | "tone-magenta"
  | "tone-tan"
  | "tone-slate";

export const TONE_BADGE: Record<Tone, BadgeVariant> = {
  critical: "destructive",
  warning: "warning",
  good: "success",
  accent: "info",
  done: "done",
  neutral: "secondary",
  sky: "tone-sky",
  fuchsia: "tone-fuchsia",
  cyan: "tone-cyan",
  teal: "tone-teal",
  lime: "tone-lime",
  yellow: "tone-yellow",
  brown: "tone-brown",
  olive: "tone-olive",
  indigo: "tone-indigo",
  plum: "tone-plum",
  forest: "tone-forest",
  violet: "tone-violet",
  magenta: "tone-magenta",
  tan: "tone-tan",
  slate: "tone-slate",
};

export const TONE_TEXT: Record<Tone, string> = {
  critical: "text-destructive",
  warning: "text-warning",
  good: "text-success",
  accent: "text-info",
  done: "text-done",
  neutral: "text-muted-foreground",
  sky: "text-tone-sky",
  fuchsia: "text-tone-fuchsia",
  cyan: "text-tone-cyan",
  teal: "text-tone-teal",
  lime: "text-tone-lime",
  yellow: "text-tone-yellow",
  brown: "text-tone-brown",
  olive: "text-tone-olive",
  indigo: "text-tone-indigo",
  plum: "text-tone-plum",
  forest: "text-tone-forest",
  violet: "text-tone-violet",
  magenta: "text-tone-magenta",
  tan: "text-tone-tan",
  slate: "text-tone-slate",
};

export const TONE_FILL: Record<Tone, string> = {
  critical: "bg-destructive",
  warning: "bg-warning",
  good: "bg-success",
  accent: "bg-info",
  done: "bg-done",
  neutral: "bg-muted-foreground",
  sky: "bg-tone-sky",
  fuchsia: "bg-tone-fuchsia",
  cyan: "bg-tone-cyan",
  teal: "bg-tone-teal",
  lime: "bg-tone-lime",
  yellow: "bg-tone-yellow",
  brown: "bg-tone-brown",
  olive: "bg-tone-olive",
  indigo: "bg-tone-indigo",
  plum: "bg-tone-plum",
  forest: "bg-tone-forest",
  violet: "bg-tone-violet",
  magenta: "bg-tone-magenta",
  tan: "bg-tone-tan",
  slate: "bg-tone-slate",
};

export function toneBadge(tone: Tone | undefined): BadgeVariant {
  return tone ? TONE_BADGE[tone] : "secondary";
}
