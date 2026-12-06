import type { Change, Tone } from "@dashboard/types";

export type ChangeState = Change | "unchanged";

export type ToneStyle = { color: string; badge: string; text: string; fill: string };

export const CHANGE_TONES: Record<ChangeState, Tone> = {
  added: "good",
  changed: "sky",
  removed: "critical",
  unchanged: "neutral",
};

export const TONES: Record<Tone, ToneStyle> = {
  critical: { color: "destructive", badge: "bg-destructive/15 text-destructive", text: "text-destructive", fill: "bg-destructive" },
  warning: { color: "warning", badge: "bg-warning/15 text-warning", text: "text-warning", fill: "bg-warning" },
  good: { color: "success", badge: "bg-success/15 text-success", text: "text-success", fill: "bg-success" },
  accent: { color: "info", badge: "bg-info/15 text-info", text: "text-info", fill: "bg-info" },
  done: { color: "done", badge: "bg-done/15 text-done", text: "text-done", fill: "bg-done" },
  neutral: {
    color: "muted-foreground",
    badge: "bg-secondary text-secondary-foreground",
    text: "text-muted-foreground",
    fill: "bg-muted-foreground",
  },
  sky: { color: "tone-sky", badge: "bg-tone-sky/15 text-tone-sky", text: "text-tone-sky", fill: "bg-tone-sky" },
  fuchsia: { color: "tone-fuchsia", badge: "bg-tone-fuchsia/15 text-tone-fuchsia", text: "text-tone-fuchsia", fill: "bg-tone-fuchsia" },
  cyan: { color: "tone-cyan", badge: "bg-tone-cyan/15 text-tone-cyan", text: "text-tone-cyan", fill: "bg-tone-cyan" },
  teal: { color: "tone-teal", badge: "bg-tone-teal/15 text-tone-teal", text: "text-tone-teal", fill: "bg-tone-teal" },
  lime: { color: "tone-lime", badge: "bg-tone-lime/15 text-tone-lime", text: "text-tone-lime", fill: "bg-tone-lime" },
  yellow: { color: "tone-yellow", badge: "bg-tone-yellow/15 text-tone-yellow", text: "text-tone-yellow", fill: "bg-tone-yellow" },
  brown: { color: "tone-brown", badge: "bg-tone-brown/15 text-tone-brown", text: "text-tone-brown", fill: "bg-tone-brown" },
  olive: { color: "tone-olive", badge: "bg-tone-olive/15 text-tone-olive", text: "text-tone-olive", fill: "bg-tone-olive" },
  indigo: { color: "tone-indigo", badge: "bg-tone-indigo/15 text-tone-indigo", text: "text-tone-indigo", fill: "bg-tone-indigo" },
  plum: { color: "tone-plum", badge: "bg-tone-plum/15 text-tone-plum", text: "text-tone-plum", fill: "bg-tone-plum" },
  forest: { color: "tone-forest", badge: "bg-tone-forest/15 text-tone-forest", text: "text-tone-forest", fill: "bg-tone-forest" },
  violet: { color: "tone-violet", badge: "bg-tone-violet/15 text-tone-violet", text: "text-tone-violet", fill: "bg-tone-violet" },
  magenta: { color: "tone-magenta", badge: "bg-tone-magenta/15 text-tone-magenta", text: "text-tone-magenta", fill: "bg-tone-magenta" },
  tan: { color: "tone-tan", badge: "bg-tone-tan/15 text-tone-tan", text: "text-tone-tan", fill: "bg-tone-tan" },
  slate: { color: "tone-slate", badge: "bg-tone-slate/15 text-tone-slate", text: "text-tone-slate", fill: "bg-tone-slate" },
};
