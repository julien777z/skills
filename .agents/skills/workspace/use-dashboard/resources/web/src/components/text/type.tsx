import type { PrimitiveProps } from "@dashboard/lib/primitives";
import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Tone } from "@dashboard/types";
import { cva, type VariantProps } from "class-variance-authority";

const TEXT_TONES = {
  inherit: "",
  foreground: "text-foreground",
  soft: "text-foreground/90",
  strong: "text-foreground/80",
  muted: "text-muted-foreground",
  faint: "text-muted-foreground/50",
  link: "text-link",
} as const;

const typeVariants = cva("", {
  variants: {
    size: {
      inherit: "",
      "2xs": "text-[11px]",
      code: "text-[12.5px]",
      chip: "text-[0.85em]",
      xs: "text-xs",
      sm: "text-sm",
      base: "text-base",
      lg: "text-lg",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
    },
    weight: { normal: "font-normal", medium: "font-medium", semibold: "font-semibold" },
    leading: { none: "leading-none", tight: "leading-tight", "4": "leading-4", "5": "leading-5", "6": "leading-6" },
    tracking: { tight: "tracking-tight", wide: "uppercase tracking-wide" },
    tabular: { true: "tabular-nums" },
    nowrap: { true: "whitespace-nowrap" },
    mono: { true: "font-mono" },
    block: { true: "block" },
    grow: { true: "min-w-0 flex-1" },
    shrinkable: { true: "min-w-0" },
    fixed: { true: "shrink-0" },
    struck: { true: "line-through" },
    align: { left: "text-left", center: "text-center", right: "text-right" },
    wrap: {
      words: "wrap-break-word",
      anywhere: "wrap-anywhere",
      pre: "whitespace-pre",
      "pre-wrap": "whitespace-pre-wrap",
      "break-all": "break-all",
    },
    clamp: { "2": "line-clamp-2" },
    truncate: { true: "truncate" },
    groupHover: { true: "group-hover:underline" },
    bullet: { true: "ml-4 list-disc marker:text-muted-foreground/70" },
    heading: { true: "mt-2 first:mt-0" },
    offset: { sm: "mt-1" },
    hidden: { true: "sr-only" },
    select: { none: "select-none" },
    gutter: { sm: "pr-4", detail: "pl-4.5" },
    measure: { detail: "max-w-64" },
  },
  defaultVariants: { size: "inherit" },
});

export type TypeProps = PrimitiveProps & VariantProps<typeof typeVariants> & { tone?: keyof typeof TEXT_TONES | Tone; htmlFor?: string };

export function Type({
  as: Tag = "span",
  tone = "inherit",
  size,
  weight,
  leading,
  tracking,
  tabular,
  nowrap,
  mono,
  block,
  grow,
  shrinkable,
  fixed,
  struck,
  align,
  wrap,
  clamp,
  truncate,
  groupHover,
  bullet,
  heading,
  offset,
  hidden,
  select,
  gutter,
  measure,
  ...props
}: TypeProps) {
  const color = tone in TEXT_TONES ? TEXT_TONES[tone as keyof typeof TEXT_TONES] : TONES[tone as Tone].text;

  return (
    <Tag
      className={cn(
        typeVariants({
          size,
          weight,
          leading,
          tracking,
          tabular,
          nowrap,
          mono,
          block,
          grow,
          shrinkable,
          fixed,
          struck,
          align,
          wrap,
          clamp,
          truncate,
          groupHover,
          bullet,
          heading,
          offset,
          hidden,
          select,
          gutter,
          measure,
        }),
        color,
      )}
      {...props}
    />
  );
}
