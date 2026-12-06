import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Grid } from "@dashboard/components/layout/grid";
import { DetailsDialog } from "@dashboard/components/section/details-dialog";
import { FloatingTip } from "@dashboard/components/section/floating-tip";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Badge } from "@dashboard/components/ui/badge";
import { Fill } from "@dashboard/components/ui/fill";
import { HoverRow } from "@dashboard/components/ui/hover-row";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { Track } from "@dashboard/components/ui/track";
import { keyed } from "@dashboard/lib/keys";
import { anchorOf, type TipAnchor } from "@dashboard/lib/tips";
import type { TimelineBar, TimelineGap, TimelineLane, TimelineSection } from "@dashboard/types";
import { ChevronRight } from "lucide-react";
import { Fragment, type ReactNode, type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const TICK_STEPS: readonly number[] = [
  MINUTE,
  5 * MINUTE,
  15 * MINUTE,
  30 * MINUTE,
  HOUR,
  2 * HOUR,
  3 * HOUR,
  6 * HOUR,
  12 * HOUR,
  DAY,
  2 * DAY,
  7 * DAY,
];
const TICK_SPACING_PX = 72;
const TICK_EDGE_PX = 28;
const GAP_REM = 4.5;
const TRACK_MIN_REM = 40;

type Segment = { kind: "span"; start: number; end: number } | { kind: "gap"; gap: TimelineGap };
type Span = Extract<Segment, { kind: "span" }>;
type Hovered = { lane: TimelineLane; bar: TimelineBar; anchor: TipAnchor };

function time(value: string): number {
  return new Date(value).getTime();
}

function segmentsOf(section: TimelineSection): Segment[] {
  const bars = section.lanes.flatMap((lane) => lane.bars);
  const gaps = [...(section.gaps ?? [])].sort((first, second) => time(first.start) - time(second.start));
  const first = Math.min(...bars.map((bar) => time(bar.start)), ...gaps.map((gap) => time(gap.start)));
  const last = Math.max(...bars.map((bar) => time(bar.end)), ...gaps.map((gap) => time(gap.end)));
  const segments: Segment[] = [];
  let cursor = first;

  for (const gap of gaps) {
    if (time(gap.start) > cursor) segments.push({ kind: "span", start: cursor, end: time(gap.start) });
    segments.push({ kind: "gap", gap });
    cursor = Math.max(cursor, time(gap.end));
  }

  if (last > cursor || !segments.some((segment) => segment.kind === "span")) {
    segments.push({ kind: "span", start: cursor, end: Math.max(last, cursor + MINUTE) });
  }

  return segments;
}

function spanWeight(segment: Span): number {
  return segment.end - segment.start;
}

function localDay(value: number): string {
  return new Date(value).toDateString();
}

function formatClock(value: number): string {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(value: number): string {
  return new Date(value).toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatMoment(value: number, withDate: boolean): string {
  return withDate ? `${formatDate(value)}, ${formatClock(value)}` : formatClock(value);
}

function formatDuration(milliseconds: number): string {
  if (milliseconds < MINUTE) return `${Math.round(milliseconds / 1000)}s`;

  const minutes = Math.round(milliseconds / MINUTE);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const rest = minutes % 60;

  return [days && `${days}d`, hours && `${hours}h`, rest && `${rest}m`].filter(Boolean).join(" ");
}

function localMidnight(value: number): number {
  const date = new Date(value);

  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function ticksOf(segment: Span, widthPx: number): number[] {
  const duration = segment.end - segment.start;
  const step = TICK_STEPS.find((candidate) => (candidate / duration) * widthPx >= TICK_SPACING_PX);

  if (!step) return [];

  const ticks: number[] = [];
  let tick = localMidnight(segment.start);

  while (tick < segment.start) tick += step;

  for (; tick <= segment.end; tick += step) {
    const offset = ((tick - segment.start) / duration) * widthPx;

    if (offset >= TICK_EDGE_PX && offset <= widthPx - TICK_EDGE_PX) ticks.push(tick);
  }

  return ticks;
}

function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new ResizeObserver(() => setWidth(element.clientWidth));

    setWidth(element.clientWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function SegmentRow({
  segments,
  gapLabels = false,
  children,
}: {
  segments: Segment[];
  gapLabels?: boolean;
  children: (segment: Span) => ReactNode;
}) {
  return (
    <Flex>
      {segments.map((segment) =>
        segment.kind === "gap" ? (
          <Track key={`gap:${segment.gap.start}`} kind="gap" width={`${GAP_REM}rem`} hatched={!gapLabels}>
            {gapLabels && (
              <Type size="2xs" leading="4" tone="muted" align="center" clamp="2" title={segment.gap.label.split("`").join("")}>
                <Text value={segment.gap.label} />
              </Type>
            )}
          </Track>
        ) : (
          <Track key={`span:${segment.start}`} kind="span" grow={spanWeight(segment)}>
            {children(segment)}
          </Track>
        ),
      )}
    </Flex>
  );
}

function Axis({ segments, spanWidth, crossesDays }: { segments: Segment[]; spanWidth: number; crossesDays: boolean }) {
  const total = segments.reduce((sum, segment) => sum + (segment.kind === "span" ? spanWeight(segment) : 0), 0);
  const seenDays = new Set<string>();

  return (
    <SegmentRow segments={segments} gapLabels>
      {(segment) => (
        <Track kind={crossesDays ? "dated-axis" : "axis"}>
          {ticksOf(segment, (spanWeight(segment) / total) * spanWidth).map((tick) => {
            const day = localDay(tick);
            const showDate = crossesDays && !seenDays.has(day);

            seenDays.add(day);
            return (
              <span
                key={tick}
                className="absolute bottom-0 -translate-x-1/2"
                style={{ left: `${((tick - segment.start) / spanWeight(segment)) * 100}%` }}
              >
                <Type block size="2xs" leading="4" tabular tone="muted" nowrap align="center">
                  {showDate && (
                    <Type block weight="medium" tone="foreground">
                      {formatDate(tick)}
                    </Type>
                  )}
                  {formatClock(tick)}
                </Type>
              </span>
            );
          })}
        </Track>
      )}
    </SegmentRow>
  );
}

function LaneBars({
  lane,
  laneIndex,
  segments,
  setHovered,
}: {
  lane: TimelineLane;
  laneIndex: number;
  segments: Segment[];
  setHovered: (hovered: Hovered | null) => void;
}) {
  const firstPiece = new Set<number>();

  return (
    <SegmentRow segments={segments}>
      {(segment) => (
        <Track kind="lane">
          {keyed(lane.bars, (bar) => `${bar.start} ${bar.end}`).map(({ key, item: bar, position: barIndex }) => {
            const start = Math.max(time(bar.start), segment.start);
            const end = Math.min(time(bar.end), segment.end);

            if (end < start || (end === start && time(bar.start) !== time(bar.end))) return null;

            const focusable = !firstPiece.has(barIndex);
            const show = (element: Element) => setHovered({ lane, bar, anchor: anchorOf(element) });

            firstPiece.add(barIndex);
            return (
              <Fill
                key={key}
                shape="span"
                tone={bar.tone ?? lane.tone}
                empty="series"
                data-bar={`${laneIndex}:${barIndex}`}
                tabIndex={focusable ? 0 : -1}
                aria-label={`${lane.label}${bar.label ? `, ${bar.label}` : ""}: ${formatDuration(time(bar.end) - time(bar.start))}`
                  .split("`")
                  .join("")}
                left={`${((start - segment.start) / spanWeight(segment)) * 100}%`}
                width={`${((end - start) / spanWeight(segment)) * 100}%`}
                minWidth={3}
                onPointerEnter={(event) => show(event.currentTarget)}
                onPointerLeave={() => setHovered(null)}
                onFocus={(event) => show(event.currentTarget)}
                onBlur={() => setHovered(null)}
              />
            );
          })}
        </Track>
      )}
    </SegmentRow>
  );
}

function LaneLabel({ lane, onOpen }: { lane: TimelineLane; onOpen: () => void }) {
  return (
    <HoverRow onOpen={lane.details ? onOpen : undefined}>
      <ToneDot tone={lane.tone} />
      <Flex as="span" wrap align="center" gap="sm" rowGap="3xs" grow>
        <Type weight="medium" shrinkable>
          <Text value={lane.label} />
        </Type>
        {lane.tag && (
          <Badge outline quiet>
            <Text value={lane.tag} />
          </Badge>
        )}
      </Flex>
      {lane.details && <ChevronRight className="ml-auto size-3.5 shrink-0 text-muted-foreground" />}
    </HoverRow>
  );
}

export function TimelineView({ section }: { section: TimelineSection }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const trackWidth = useWidth(trackRef);
  const [hovered, setHovered] = useState<Hovered | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const segments = useMemo(() => segmentsOf(section), [section]);
  const gapCount = segments.filter((segment) => segment.kind === "gap").length;
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const spanWidth = Math.max(trackWidth - gapCount * GAP_REM * rem, 0);
  const bars = section.lanes.flatMap((lane) => lane.bars);
  const crossesDays = localDay(Math.min(...bars.map((bar) => time(bar.start)))) !== localDay(Math.max(...bars.map((bar) => time(bar.end))));
  const detail = opened === null ? undefined : section.lanes[opened]?.details;
  const hoveredBar = hovered && { start: time(hovered.bar.start), end: time(hovered.bar.end) };
  const tipDates = hoveredBar !== null && (crossesDays || localDay(hoveredBar.start) !== localDay(hoveredBar.end));

  return (
    <SectionCard title={section.title} count={section.lanes.length}>
      <Box data-keep-scroll="" overflow="x">
        <Grid columns="lanes" minWidth={`${TRACK_MIN_REM}rem`}>
          <Box pin="left" surface="panel" />
          <Box ref={trackRef} paddingBottom="3xs">
            <Axis segments={segments} spanWidth={spanWidth} crossesDays={crossesDays} />
          </Box>
          {keyed(section.lanes, (lane) => lane.label).map(({ key, item: lane, position: laneIndex }) => (
            <Fragment key={key}>
              <Box pin="left" surface="panel" border="top" paddingRight="sm">
                <LaneLabel lane={lane} onOpen={() => setOpened(laneIndex)} />
              </Box>
              <Box border="top">
                <LaneBars lane={lane} laneIndex={laneIndex} segments={segments} setHovered={setHovered} />
              </Box>
            </Fragment>
          ))}
        </Grid>
      </Box>
      {hovered && hoveredBar && (
        <FloatingTip anchor={hovered.anchor}>
          <Type as="p" weight="medium">
            <Text value={hovered.lane.label} />
          </Type>
          {hovered.bar.label && (
            <p>
              <Text value={hovered.bar.label} />
            </p>
          )}
          <Type as="p" tabular tone="muted">
            {formatMoment(hoveredBar.start, tipDates)} – {formatMoment(hoveredBar.end, tipDates)} ·{" "}
            {formatDuration(hoveredBar.end - hoveredBar.start) || "0m"}
          </Type>
        </FloatingTip>
      )}
      {detail && (
        <DetailsDialog sections={[detail]} scopeKey={`${section.title}:${opened}`} open onOpenChange={(open) => !open && setOpened(null)} />
      )}
    </SectionCard>
  );
}
