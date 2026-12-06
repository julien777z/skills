import { ChevronRight } from "lucide-react";
import * as React from "react";

import { DetailsDialog } from "@dashboard/components/details-dialog";
import { anchorOf, FloatingTip, type TipAnchor } from "@dashboard/components/floating-tip";
import { SectionCard } from "@dashboard/components/section-card";
import { Text } from "@dashboard/components/text";
import { Badge } from "@dashboard/components/ui/badge";
import { TONE_FILL } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { TimelineBar, TimelineGap, TimelineLane, TimelineSection, Tone } from "@dashboard/types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const TICK_STEPS = [MINUTE, 5 * MINUTE, 15 * MINUTE, 30 * MINUTE, HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY];
const TICK_SPACING_PX = 72;
const TICK_EDGE_PX = 28;
const GAP_REM = 4.5;
const TRACK_MIN_REM = 40;
const HATCH = "repeating-linear-gradient(135deg, hsl(var(--border)) 0 2px, transparent 2px 7px)";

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

function useWidth(ref: React.RefObject<HTMLElement>): number {
  const [width, setWidth] = React.useState(0);

  React.useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new ResizeObserver(() => setWidth(element.clientWidth));

    setWidth(element.clientWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function barTone(bar: TimelineBar, lane: TimelineLane): Tone | undefined {
  return bar.tone ?? lane.tone;
}

function SegmentRow({ segments, gapLabels, children }: {
  segments: Segment[];
  gapLabels?: boolean;
  children: (segment: Span, index: number) => React.ReactNode;
}) {
  return (
    <div className="flex">
      {segments.map((segment, index) =>
        segment.kind === "gap" ? (
          <div
            key={index}
            className="flex shrink-0 items-center justify-center border-x border-dashed px-1"
            style={{ width: `${GAP_REM}rem`, backgroundImage: gapLabels ? undefined : HATCH }}
          >
            {gapLabels && (
              <span className="line-clamp-2 text-center text-[11px] leading-4 text-muted-foreground" title={segment.gap.label.split("`").join("")}>
                <Text value={segment.gap.label} />
              </span>
            )}
          </div>
        ) : (
          <div key={index} className="relative min-w-0" style={{ flexGrow: spanWeight(segment), flexBasis: 0 }}>
            {children(segment, index)}
          </div>
        ),
      )}
    </div>
  );
}

function Axis({ segments, spanWidth, crossesDays }: { segments: Segment[]; spanWidth: number; crossesDays: boolean }) {
  const total = segments.reduce((sum, segment) => sum + (segment.kind === "span" ? spanWeight(segment) : 0), 0);
  const seenDays = new Set<string>();

  return (
    <SegmentRow segments={segments} gapLabels>
      {(segment) => {
        const width = (spanWeight(segment) / total) * spanWidth;

        return (
          <div className={cn("relative", crossesDays ? "h-9" : "h-5")}>
            {ticksOf(segment, width).map((tick) => {
              const day = localDay(tick);
              const showDate = crossesDays && !seenDays.has(day);

              seenDays.add(day);
              return (
                <span
                  key={tick}
                  className="absolute bottom-0 -translate-x-1/2 whitespace-nowrap text-center text-[11px] leading-4 tabular-nums text-muted-foreground"
                  style={{ left: `${((tick - segment.start) / spanWeight(segment)) * 100}%` }}
                >
                  {showDate && <span className="block font-medium text-foreground">{formatDate(tick)}</span>}
                  {formatClock(tick)}
                </span>
              );
            })}
          </div>
        );
      }}
    </SegmentRow>
  );
}

function LaneBars({ lane, laneIndex, segments, setHovered }: {
  lane: TimelineLane;
  laneIndex: number;
  segments: Segment[];
  setHovered: (hovered: Hovered | null) => void;
}) {
  const firstPiece = new Set<number>();

  return (
    <SegmentRow segments={segments}>
      {(segment) => (
        <div className="relative h-8 border-l border-border/60">
          {lane.bars.map((bar, barIndex) => {
            const start = Math.max(time(bar.start), segment.start);
            const end = Math.min(time(bar.end), segment.end);

            if (end < start || (end === start && time(bar.start) !== time(bar.end))) return null;

            const tone = barTone(bar, lane);
            const focusable = !firstPiece.has(barIndex);
            const show = (element: Element) => setHovered({ lane, bar, anchor: anchorOf(element) });

            firstPiece.add(barIndex);
            return (
              <span
                key={barIndex}
                data-bar={`${laneIndex}:${barIndex}`}
                tabIndex={focusable ? 0 : -1}
                aria-label={`${lane.label}${bar.label ? `, ${bar.label}` : ""}: ${formatDuration(time(bar.end) - time(bar.start))}`.split("`").join("")}
                className={cn(
                  "absolute top-1.5 h-5 rounded-[3px] outline-none ring-offset-1 ring-offset-card transition-opacity focus-visible:ring-2 focus-visible:ring-ring",
                  tone ? TONE_FILL[tone] : "bg-[hsl(var(--series-1))]",
                )}
                style={{
                  left: `${((start - segment.start) / spanWeight(segment)) * 100}%`,
                  width: `${((end - start) / spanWeight(segment)) * 100}%`,
                  minWidth: 3,
                }}
                onPointerEnter={(event) => show(event.currentTarget)}
                onPointerLeave={() => setHovered(null)}
                onFocus={(event) => show(event.currentTarget)}
                onBlur={() => setHovered(null)}
              />
            );
          })}
        </div>
      )}
    </SegmentRow>
  );
}

function LaneLabel({ lane, onOpen }: { lane: TimelineLane; onOpen: () => void }) {
  const body = (
    <>
      <span className={cn("size-2 shrink-0 rounded-full", lane.tone ? TONE_FILL[lane.tone] : "bg-muted-foreground/50")} />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="min-w-0 font-medium">
          <Text value={lane.label} />
        </span>
        {lane.tag && (
          <Badge variant="outline" className="shrink-0 font-normal">
            <Text value={lane.tag} />
          </Badge>
        )}
      </span>
    </>
  );
  const className = "flex min-h-8 w-full min-w-0 items-center gap-2 px-2 py-1 text-left text-sm";

  return lane.details ? (
    <button
      type="button"
      aria-haspopup="dialog"
      className={cn(className, "group rounded-md hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none")}
      onClick={onOpen}
    >
      {body}
      <ChevronRight className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function TimelineView({ section }: { section: TimelineSection }) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const trackWidth = useWidth(trackRef);
  const [hovered, setHovered] = React.useState<Hovered | null>(null);
  const [opened, setOpened] = React.useState<number | null>(null);
  const segments = React.useMemo(() => segmentsOf(section), [section]);
  const gapCount = segments.filter((segment) => segment.kind === "gap").length;
  const rem = typeof window === "undefined" ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const spanWidth = Math.max(trackWidth - gapCount * GAP_REM * rem, 0);
  const bars = section.lanes.flatMap((lane) => lane.bars);
  const crossesDays =
    localDay(Math.min(...bars.map((bar) => time(bar.start)))) !== localDay(Math.max(...bars.map((bar) => time(bar.end))));
  const detail = opened === null ? undefined : section.lanes[opened]?.details;
  const hoveredBar = hovered && { start: time(hovered.bar.start), end: time(hovered.bar.end) };
  const tipDates = hoveredBar !== null && (crossesDays || localDay(hoveredBar.start) !== localDay(hoveredBar.end));

  return (
    <SectionCard title={section.title} count={section.lanes.length}>
      <div data-keep-scroll="" className="overflow-x-auto">
        <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[minmax(7rem,14rem)_1fr]" style={{ minWidth: `${TRACK_MIN_REM}rem` }}>
          <div className="sticky left-0 z-10 bg-card" />
          <div ref={trackRef} className="pb-1">
            <Axis segments={segments} spanWidth={spanWidth} crossesDays={crossesDays} />
          </div>
          {section.lanes.map((lane, laneIndex) => (
            <React.Fragment key={laneIndex}>
              <div className="sticky left-0 z-10 min-w-0 border-t bg-card pr-2">
                <LaneLabel lane={lane} onOpen={() => setOpened(laneIndex)} />
              </div>
              <div className="flex items-center border-t">
                <div className="w-full">
                  <LaneBars lane={lane} laneIndex={laneIndex} segments={segments} setHovered={setHovered} />
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
      {hovered && hoveredBar && (
        <FloatingTip anchor={hovered.anchor}>
          <p className="font-medium">
            <Text value={hovered.lane.label} />
          </p>
          {hovered.bar.label && (
            <p>
              <Text value={hovered.bar.label} />
            </p>
          )}
          <p className="tabular-nums text-muted-foreground">
            {formatMoment(hoveredBar.start, tipDates)} – {formatMoment(hoveredBar.end, tipDates)} · {formatDuration(hoveredBar.end - hoveredBar.start) || "0m"}
          </p>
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
