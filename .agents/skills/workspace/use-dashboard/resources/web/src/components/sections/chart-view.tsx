import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { DetailsDialog } from "@dashboard/components/section/details-dialog";
import { FloatingTip } from "@dashboard/components/section/floating-tip";
import { SectionCard } from "@dashboard/components/section/section-card";
import { PairedChartView } from "@dashboard/components/sections/paired-chart-view";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Fill } from "@dashboard/components/ui/fill";
import { OptionList } from "@dashboard/components/ui/option-list";
import { OptionRow } from "@dashboard/components/ui/option-row";
import { keyed } from "@dashboard/lib/keys";
import type { TipAnchor } from "@dashboard/lib/tips";
import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { AmountChart, ChartItem, ChartSection, Tone } from "@dashboard/types";
import { type RefObject, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

const SERIES_COUNT = 8;
const NEAR_TONE_DEGREES = 30;
const GRAY_SATURATION = 15;
const RING_RADIUS = 48;
const RING_WIDTH = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SLICE_SPACING = 0.8;

type ChartRows = {
  optionId: (index: number) => string;
  section: AmountChart;
  colors: string[];
  active: number | null;
  setActive: (index: number) => void;
  onOpen: (index: number) => void;
};

function themeColor(variable: string): { hue: number; saturation: number } | null {
  const [hue, saturation] = getComputedStyle(document.documentElement).getPropertyValue(`--${variable}`).trim().split(/\s+/);

  return hue ? { hue: Number.parseFloat(hue), saturation: Number.parseFloat(saturation) } : null;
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

function itemColors(section: AmountChart): string[] {
  if (section.kind === "bar") return section.items.map((item) => (item.tone ? toneFill(item.tone) : "hsl(var(--series-1))"));

  const series = seriesFor(section.items);
  let next = 0;

  return section.items.map((item) => (item.tone ? toneFill(item.tone) : `hsl(var(--${series[next++ % series.length]}))`));
}

function shareOf(value: number, sum: number): string {
  const share = (value / sum) * 100;

  return `${share > 0 && share < 1 ? "<1" : Math.round(share)}%`;
}

function Legend({ optionId, section, colors, sum, active, setActive, onOpen }: ChartRows & { sum: number }) {
  return (
    <Stack gap="3xs" grow basis="legend">
      {keyed(section.items, (item) => item.label).map(({ key, item, position: index }) => (
        <Box key={key}>
          <OptionRow
            id={optionId(index)}
            active={active === index}
            dimmed={active !== null && active !== index}
            onActivate={() => setActive(index)}
            onOpen={item.details ? () => onOpen(index) : undefined}
          >
            <Flex as="span" align="baseline" gap="sm">
              <Flex as="span" height="5" align="center">
                <Fill shape="swatch" color={colors[index]} />
              </Flex>
              <Type weight="medium" grow>
                <Text value={item.label} />
              </Type>
              <Type size="xs" tabular tone="muted" nowrap>
                <Text value={item.figure} /> · {shareOf(item.value, sum)}
              </Type>
            </Flex>
            {item.detail && (
              <Type block size="xs" tone="muted" gutter="detail">
                <Text value={item.detail} />
              </Type>
            )}
          </OptionRow>
        </Box>
      ))}
    </Stack>
  );
}

function sliceAnchor(svg: SVGSVGElement, section: AmountChart, sum: number, index: number): TipAnchor {
  const before = section.items.slice(0, index).reduce((total, item) => total + item.value, 0);
  const angle = ((before + section.items[index].value / 2) / sum) * 2 * Math.PI - Math.PI / 2;
  const rect = svg.getBoundingClientRect();
  const scale = rect.width / 120;
  const x = rect.left + (60 + RING_RADIUS * Math.cos(angle)) * scale;
  const y = rect.top + (60 + RING_RADIUS * Math.sin(angle)) * scale;

  return { x, top: y - (RING_WIDTH / 2) * scale, bottom: y + (RING_WIDTH / 2) * scale };
}

function Ring({
  section,
  colors,
  sum,
  active,
  setActive,
  setAnchor,
  svgRef,
}: Pick<ChartRows, "section" | "colors" | "active"> & {
  sum: number;
  svgRef: RefObject<SVGSVGElement | null>;
  setActive: (index: number | null) => void;
  setAnchor: (anchor: TipAnchor | null) => void;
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
            key={section.items[index].label}
            cx="60"
            cy="60"
            r={RING_RADIUS}
            fill="none"
            stroke={colors[index]}
            strokeWidth={RING_WIDTH}
            strokeDasharray={`${Math.max(length - spacing, 0.5)} ${RING_CIRCUMFERENCE}`}
            strokeDashoffset={-start}
            className={cn("transition-opacity", active !== null && active !== index && "opacity-30")}
            onPointerEnter={(event) => {
              setActive(index);
              setAnchor({ x: event.clientX, top: event.clientY, bottom: event.clientY });
            }}
            onPointerMove={(event) => setAnchor({ x: event.clientX, top: event.clientY, bottom: event.clientY })}
            onPointerLeave={() => setAnchor(null)}
          />
        ))}
      </svg>
      {section.total && (
        <Flex overlay align="center" justify="center">
          <Type size="sm" weight="semibold" tabular leading="tight" align="center">
            <Text value={section.total} />
          </Type>
        </Flex>
      )}
    </div>
  );
}

function Bars({ optionId, section, colors, max, active, setActive, onOpen }: ChartRows & { max: number }) {
  return (
    <Stack gap="2xs">
      {keyed(section.items, (item) => item.label).map(({ key, item, position: index }) => (
        <Box key={key}>
          <OptionRow
            id={optionId(index)}
            active={active === index}
            dimmed={active !== null && active !== index}
            onActivate={() => setActive(index)}
            onOpen={item.details ? () => onOpen(index) : undefined}
          >
            <Flex as="span" align="baseline" justify="between" gap="lg">
              <Type weight="medium" shrinkable>
                <Text value={item.label} />
              </Type>
              <Type size="xs" tabular tone="muted" nowrap>
                <Text value={item.figure} />
              </Type>
            </Flex>
            <Fill shape="track">
              <Fill shape="bar" color={colors[index]} width={`${(item.value / max) * 100}%`} minWidth={item.value > 0 ? "2px" : 0} />
            </Fill>
            {item.detail && (
              <Type block size="xs" tone="muted" offset="sm">
                <Text value={item.detail} />
              </Type>
            )}
          </OptionRow>
        </Box>
      ))}
    </Stack>
  );
}

export function ChartView({ section }: { section: ChartSection }) {
  return section.kind === "paired" ? <PairedChartView section={section} /> : <AmountChartView section={section} />;
}

function AmountChartView({ section }: { section: AmountChart }) {
  const [active, setActive] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<TipAnchor | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const colors = useMemo(() => itemColors(section), [section]);
  const sum = section.items.reduce((total, item) => total + item.value, 0);
  const max = Math.max(...section.items.map((item) => item.value));
  const detail = opened === null ? undefined : section.items[opened]?.details;
  const pie = section.kind === "pie";
  const svgRef = useRef<SVGSVGElement>(null);
  const [keyed, setKeyed] = useState(false);
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;

  useLayoutEffect(() => {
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
  const clear = () => {
    setActive(null);
    setAnchor(null);
  };

  return (
    <SectionCard title={section.title} count={section.items.length}>
      <OptionList
        label={section.title.split("`").join("")}
        activeOption={active === null ? undefined : optionId(active)}
        onPointerMove={() => setKeyed(false)}
        onPointerLeave={clear}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) clear();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            move(1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            move(-1);
          } else if (event.key === "Escape") {
            clear();
          } else if (event.target === event.currentTarget && event.key === "Enter" && active !== null && section.items[active].details) {
            setOpened(active);
          }
        }}
      >
        {pie ? (
          <Flex wrap align="center" gap="3xl">
            <Ring svgRef={svgRef} section={section} colors={colors} sum={sum} active={active} setActive={setActive} setAnchor={setAnchor} />
            <Legend
              optionId={optionId}
              section={section}
              colors={colors}
              sum={sum}
              active={active}
              setActive={setActive}
              onOpen={setOpened}
            />
          </Flex>
        ) : (
          <Bars optionId={optionId} section={section} colors={colors} max={max} active={active} setActive={setActive} onOpen={setOpened} />
        )}
      </OptionList>
      {pie && active !== null && anchor && (
        <FloatingTip anchor={anchor}>
          <Type as="p" weight="medium">
            <Text value={section.items[active].label} />
          </Type>
          <Type as="p" tabular tone="muted">
            <Text value={section.items[active].figure} />
            {` · ${shareOf(section.items[active].value, sum)}`}
          </Type>
        </FloatingTip>
      )}
      {detail && (
        <DetailsDialog sections={[detail]} scopeKey={`${section.title}:${opened}`} open onOpenChange={(open) => !open && setOpened(null)} />
      )}
    </SectionCard>
  );
}
