import { Card, CardContent } from "@dashboard/components/ui/card";
import { Text, WebLink } from "@dashboard/components/text";
import { useEntryIcon } from "@dashboard/extensions";
import { TONE_FILL, TONE_TEXT } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { Heading, Metric, Progress } from "@dashboard/types";

export function HeadingBlock({ heading, updatedAt }: { heading: Heading; updatedAt?: string }) {
  const entryIcon = useEntryIcon();

  return (
    <div className="space-y-1.5">
      <h1 className="flex items-start gap-2.5 text-2xl font-semibold tracking-tight">
        {entryIcon("heading", heading, "mt-1 size-6")}
        <WebLink href={heading.url} className="min-w-0">
          <Text value={heading.title} />
        </WebLink>
      </h1>
      {(heading.notice || heading.subtitle) && (
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          {heading.notice && (
            <span className={cn("min-w-0 font-semibold text-foreground", heading.notice.tone && TONE_TEXT[heading.notice.tone])}>
              <Text value={heading.notice.label} />
            </span>
          )}
          {heading.notice && heading.subtitle && <span aria-hidden>·</span>}
          {heading.subtitle && (
            <span className="min-w-0">
              <Text value={heading.subtitle} />
            </span>
          )}
        </p>
      )}
      {updatedAt && <p className="text-xs text-muted-foreground">Updated {new Date(updatedAt).toLocaleString()}</p>}
    </div>
  );
}

export function Metrics({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {metrics.map((metric, index) => (
        <Card key={index}>
          <CardContent className="space-y-1 p-5">
            <p className="text-sm text-muted-foreground">
              <Text value={metric.label} />
            </p>
            <p className={cn("text-2xl font-semibold tabular-nums", metric.tone && TONE_TEXT[metric.tone])}>
              <Text value={metric.value} />
            </p>
            {metric.detail && (
              <p className="text-xs text-muted-foreground">
                <Text value={metric.detail} />
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ProgressCard({ progress }: { progress: Progress }) {
  const percent = Math.round(progress.value * 100);

  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              <Text value={progress.label} />
            </p>
            <p className="text-3xl font-semibold tabular-nums tracking-tight">{percent}%</p>
          </div>
          {progress.detail && (
            <p className="min-w-0 text-sm text-muted-foreground">
              <Text value={progress.detail} />
            </p>
          )}
        </div>
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={progress.label}
          className={cn("flex h-2.5", progress.segments ? "gap-1" : "overflow-hidden rounded-full bg-secondary")}
        >
          {progress.segments ? (
            progress.segments.map((segment, index) => (
              <span
                key={index}
                title={segment.label}
                className={cn("h-full rounded-sm", segment.tone ? TONE_FILL[segment.tone] : "bg-secondary")}
                style={{ flexGrow: segment.weight ?? 1, flexBasis: 0 }}
              />
            ))
          ) : (
            <span className="h-full rounded-full bg-info transition-[width] duration-500" style={{ width: `${percent}%` }} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
