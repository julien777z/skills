import * as React from "react";

import { DetailsDialog } from "@dashboard/components/details-dialog";
import { FloatingTip, type TipAnchor } from "@dashboard/components/floating-tip";
import { SectionCard } from "@dashboard/components/section-card";
import { Text } from "@dashboard/components/text";
import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { ChartItem, ChartSection, Tone } from "@dashboard/types";

const SERIES_COUNT = 8;
const NEAR_TONE_DEGREES = 30;
const GRAY_SATURATION = 15;
const RING_RADIUS = 48;
const RING_WIDTH = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SLICE_SPACING = 0.8;
const DIMMED = "opacity-30";

function themeColor(variable: string): { hue: number; saturation: number } | null {
  const [hue, saturation] = getComputedStyle(document.documentElement).getPropertyValue(`--${variable}`).trim().split(/\s+/);

  return hue ? { hue: parseFloat(hue), saturation: parseFloat(saturation) } : null;
}

function hueDistance(first: number, second: number): number {
  const distance = Math.abs(first - second) % 360;

  return Math.min(distance, 360 - distance);
}

function seriesFor(items: ChartItem[]): string[] {
  const toneHues = items.flatMap((item) => {
    const color = item.tone ? themeColor(TONES[item.tone].color) : null;

    return color && color.saturation >= GRAY_SATURATION ? [color.hue] : [];
  });
  const series = Array.from({ length: SERIES_COUNT }, (_, index) => {
    const name = `series-${index + 1}`;
    const hue = themeColor(name)?.hue ?? 0;

    return { name, clearance: Math.min(360, ...toneHues.map((toneHue) => hueDistance(hue, toneHue))) };
  });
  const clear = series.filter(({ clearance }) => clearance > NEAR_TONE_DEGREES);
  const near = series.filter(({ clearance }) => clearance <= NEAR_TONE_DEGREES).sort((first, second) => second.clearance - first.clearance);

  return [...clear, ...near].map(({ name }) => name);
}

function toneFill(tone: Tone): string {
  return `hsl(var(--${TONES[tone].color}))`;
}

function itemColors(section: ChartSection): string[] {
  if (section.kind === "bar") {
    return section.items.map((item) => (item.tone ? toneFill(item.tone) : "hsl(var(--series-1))"));
  }

  const series = seriesFor(section.items);
  let next = 0;

  return section.items.map((item) => (item.tone ? toneFill(item.tone) : `hsl(var(--${series[next++ % series.length]}))`));
}

function shareOf(value: number, sum: number): string {
  const share = (value / sum) * 100;

  return `${share > 0 && share < 1 ? "<1" : Math.round(share)}%`;
}

function Swatch({ color }: { color: string }) {
  return <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />;
}

function ItemTip({ item, share }: { item: ChartItem; share?: string }) {
  return (
    <>
      <p className="font-medium">
        <Text value={item.label} />
      </p>
      <p className="tabular-nums text-muted-foreground">
        <Text value={item.figure} />
        {share && ` · ${share}`}
      </p>
    </>
  );
}

function ItemRow({ item, active, dimmed, onActivate, onOpen, children }: {
  item: ChartItem;
  active: boolean;
  dimmed: boolean;
  onActivate: () => void;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  const className = cn(
    "block w-full rounded-md px-2 py-1.5 text-left text-sm transition-opacity",
    active && "bg-muted/50",
    dimmed && DIMMED,
  );

  return item.details ? (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(className, "cursor-pointer hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-hidden")}
      onPointerEnter={onActivate}
      onFocus={onActivate}
      onClick={onOpen}
    >
      {children}
    </button>
  ) : (
    <div className={className} onPointerEnter={onActivate}>
      {children}
    </div>
  );
}

function Legend({ section, colors, sum, active, setActive, onOpen }: {
  section: ChartSection;
  colors: string[];
  sum: number;
  active: number | null;
  setActive: (index: number) => void;
  onOpen: (index: number) => void;
}) {
  return (
    <ul className="min-w-0 flex-1 basis-56 space-y-0.5">
      {section.items.map((item, index) => (
        <li key={index}>
          <ItemRow
            item={item}
            active={active === index}
            dimmed={active !== null && active !== index}
            onActivate={() => setActive(index)}
            onOpen={() => onOpen(index)}
          >
            <span className="flex items-baseline gap-2">
              <span className="flex h-5 items-center">
                <Swatch color={colors[index]} />
              </span>
              <span className="min-w-0 flex-1 font-medium">
                <Text value={item.label} />
              </span>
              <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                <Text value={item.figure} /> · {shareOf(item.value, sum)}
              </span>
            </span>
            {item.detail && (
              <span className="block pl-4.5 text-xs text-muted-foreground">
                <Text value={item.detail} />
              </span>
            )}
          </ItemRow>
        </li>
      ))}
    </ul>
  );
}

function sliceAnchor(svg: SVGSVGElement, section: ChartSection, sum: number, index: number): TipAnchor {
  const before = section.items.slice(0, index).reduce((total, item) => total + item.value, 0);
  const angle = ((before + section.items[index].value / 2) / sum) * 2 * Math.PI - Math.PI / 2;
  const rect = svg.getBoundingClientRect();
  const scale = rect.width / 120;
  const x = rect.left + (60 + RING_RADIUS * Math.cos(angle)) * scale;
  const y = rect.top + (60 + RING_RADIUS * Math.sin(angle)) * scale;

  return { x, top: y - (RING_WIDTH / 2) * scale, bottom: y + (RING_WIDTH / 2) * scale };
}

function Ring({ section, colors, sum, active, setActive, setAnchor, onOpen, svgRef }: {
  svgRef: React.RefObject<SVGSVGElement | null>;
  section: ChartSection;
  colors: string[];
  sum: number;
  active: number | null;
  setActive: (index: number | null) => void;
  setAnchor: (anchor: TipAnchor | null) => void;
  onOpen: (index: number) => void;
}) {
  let offset = 0;
  const slices = section.items.map((item, index) => {
    const length = (item.value / sum) * RING_CIRCUMFERENCE;
    const slice = { index, start: offset, length };

    offset += length;
    return slice;
  });
  const shown = slices.filter((slice) => slice.length > 0);
  const spacing = shown.length > 1 ? SLICE_SPACING : 0;

  return (
    <div className="relative size-44 shrink-0">
      <svg ref={svgRef} viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={RING_RADIUS} fill="none" strokeWidth={RING_WIDTH} className="stroke-muted" />
        {shown.map(({ index, start, length }) => (
          <circle
            key={index}
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            stroke={colors[index]}
            strokeWidth={RING_WIDTH}
            strokeDasharray={`${Math.max(length - spacing, 0.5)} ${RING_CIRCUMFERENCE}`}
            strokeDashoffset={-start}
            className={cn("transition-opacity", section.items[index].details && "cursor-pointer", active !== null && active !== index && DIMMED)}
            onPointerEnter={(event) => {
              setActive(index);
              setAnchor({ x: event.clientX, top: event.clientY, bottom: event.clientY });
            }}
            onPointerMove={(event) => setAnchor({ x: event.clientX, top: event.clientY, bottom: event.clientY })}
            onPointerLeave={() => setAnchor(null)}
            onClick={() => section.items[index].details && onOpen(index)}
          />
        ))}
      </svg>
      {section.total && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-10 text-center">
          <span className="text-sm font-semibold tabular-nums leading-tight">
            <Text value={section.total} />
          </span>
        </div>
      )}
    </div>
  );
}

function Bars({ section, colors, max, active, setActive, onOpen }: {
  section: ChartSection;
  colors: string[];
  max: number;
  active: number | null;
  setActive: (index: number) => void;
  onOpen: (index: number) => void;
}) {
  return (
    <ul className="space-y-1">
      {section.items.map((item, index) => (
        <li key={index}>
          <ItemRow
            item={item}
            active={active === index}
            dimmed={active !== null && active !== index}
            onActivate={() => setActive(index)}
            onOpen={() => onOpen(index)}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 font-medium">
                <Text value={item.label} />
              </span>
              <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                <Text value={item.figure} />
              </span>
            </span>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full"
                style={{ width: `${(item.value / max) * 100}%`, minWidth: item.value > 0 ? "2px" : 0, backgroundColor: colors[index] }}
              />
            </span>
            {item.detail && (
              <span className="mt-1 block text-xs text-muted-foreground">
                <Text value={item.detail} />
              </span>
            )}
          </ItemRow>
        </li>
      ))}
    </ul>
  );
}

export function ChartView({ section }: { section: ChartSection }) {
  const [active, setActive] = React.useState<number | null>(null);
  const [anchor, setAnchor] = React.useState<TipAnchor | null>(null);
  const [opened, setOpened] = React.useState<number | null>(null);
  const colors = React.useMemo(() => itemColors(section), [section]);
  const sum = section.items.reduce((total, item) => total + item.value, 0);
  const max = Math.max(...section.items.map((item) => item.value));
  const detail = opened === null ? undefined : section.items[opened]?.details;
  const pie = section.kind === "pie";
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [keyed, setKeyed] = React.useState(false);

  React.useLayoutEffect(() => {
    if (keyed && pie && active !== null && svgRef.current && section.items[active].value > 0) {
      setAnchor(sliceAnchor(svgRef.current, section, sum, active));
    } else if (keyed) {
      setAnchor(null);
    }
  }, [keyed, pie, active, section, sum]);

  const move = (step: number) => {
    const count = section.items.length;

    setKeyed(true);
    setActive((current) => (current === null ? (step > 0 ? 0 : count - 1) : (current + step + count) % count));
  };

  return (
    <SectionCard title={section.title} count={section.items.length}>
      <div
        tabIndex={0}
        role="group"
        aria-label={section.title.split("`").join("")}
        className="rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        onPointerMove={() => setKeyed(false)}
        onPointerLeave={() => {
          setActive(null);
          setAnchor(null);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setActive(null);
            setAnchor(null);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            move(1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            move(-1);
          } else if (event.key === "Escape") {
            setActive(null);
            setAnchor(null);
          } else if (event.target === event.currentTarget && event.key === "Enter" && active !== null && section.items[active].details) {
            setOpened(active);
          }
        }}
      >
        {pie ? (
          <div className="flex flex-wrap items-center gap-6">
            <Ring svgRef={svgRef} section={section} colors={colors} sum={sum} active={active} setActive={setActive} setAnchor={setAnchor} onOpen={setOpened} />
            <Legend section={section} colors={colors} sum={sum} active={active} setActive={setActive} onOpen={setOpened} />
          </div>
        ) : (
          <Bars section={section} colors={colors} max={max} active={active} setActive={setActive} onOpen={setOpened} />
        )}
      </div>
      {pie && active !== null && anchor && (
        <FloatingTip anchor={anchor}>
          <ItemTip item={section.items[active]} share={shareOf(section.items[active].value, sum)} />
        </FloatingTip>
      )}
      {detail && (
        <DetailsDialog
          sections={[detail]}
          scopeKey={`${section.title}:${opened}`}
          open
          onOpenChange={(open) => !open && setOpened(null)}
        />
      )}
    </SectionCard>
  );
}
