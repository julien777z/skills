import { PADDINGS_X, PADDINGS_Y, type PrimitiveProps } from "@dashboard/lib/primitives";
import { cn } from "@dashboard/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const boxVariants = cva("min-w-0", {
  variants: {
    padding: { none: "p-0", sm: "p-2", md: "p-3", lg: "p-5", dialog: "p-6" },
    paddingX: PADDINGS_X,
    paddingY: PADDINGS_Y,
    paddingTop: { none: "pt-0", "3xs": "pt-1", sm: "pt-2", lg: "pt-3", xl: "pt-4" },
    paddingBottom: { "3xs": "pb-1", sm: "pb-2", lg: "pb-3", xl: "pb-5" },
    paddingRight: { sm: "pr-2", lg: "pr-4", dialog: "pr-6" },
    paddingLeft: { md: "pl-3" },
    bleed: { sm: "-mx-2" },
    divider: { top: "border-t pt-4", "top-then-left": "border-t pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7" },
    surface: {
      none: "",
      card: "bg-card shadow-xs",
      muted: "bg-muted/30",
      code: "bg-muted/40",
      bar: "bg-background/80 backdrop-blur-sm supports-backdrop-filter:bg-background/70",
      panel: "bg-card",
    },
    radius: { none: "", sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl" },
    border: { none: "", all: "border", dashed: "border border-dashed", top: "border-t", bottom: "border-b", left: "border-l-2" },
    overflow: { x: "overflow-x-auto", auto: "overflow-auto", hidden: "overflow-hidden", y: "overflow-y-auto" },
    maxHeight: { panel: "max-h-128" },
    width: { page: "mx-auto w-full max-w-6xl", wide: "mx-auto w-full max-w-7xl", full: "w-full" },
    grow: { true: "flex-1" },
    fixed: { true: "shrink-0" },
    screen: { true: "min-h-screen" },
    spacer: { icon: "size-4 shrink-0" },
    pin: { left: "sticky left-0 z-10" },
  },
});

export type BoxProps = PrimitiveProps & VariantProps<typeof boxVariants>;

export function Box({
  as: Tag = "div",
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingRight,
  paddingLeft,
  bleed,
  divider,
  surface,
  radius,
  border,
  overflow,
  maxHeight,
  width,
  grow,
  fixed,
  screen,
  spacer,
  pin,
  ...props
}: BoxProps) {
  return (
    <Tag
      className={cn(
        boxVariants({
          padding,
          paddingX,
          paddingY,
          paddingTop,
          paddingBottom,
          paddingRight,
          paddingLeft,
          bleed,
          divider,
          surface,
          radius,
          border,
          overflow,
          maxHeight,
          width,
          grow,
          fixed,
          screen,
          spacer,
          pin,
        }),
      )}
      {...props}
    />
  );
}
