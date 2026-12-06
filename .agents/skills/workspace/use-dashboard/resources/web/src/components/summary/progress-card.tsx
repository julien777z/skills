import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Fill } from "@dashboard/components/ui/fill";
import { Panel } from "@dashboard/components/ui/panel";
import { keyed } from "@dashboard/lib/keys";
import type { Progress } from "@dashboard/types";

export function ProgressCard({ progress }: { progress: Progress }) {
  const percent = Math.round(progress.value * 100);

  return (
    <Panel padding="content">
      <Stack gap="lg">
        <Flex wrap align="end" justify="between" gap="3xl" rowGap="2xs">
          <Stack gap="2xs">
            <Type as="p" size="sm" tone="muted">
              <Text value={progress.label} />
            </Type>
            <Type as="p" size="3xl" weight="semibold" tabular tracking="tight">
              {percent}%
            </Type>
          </Stack>
          {progress.detail && (
            <Type as="p" size="sm" tone="muted" shrinkable>
              <Text value={progress.detail} />
            </Type>
          )}
        </Flex>
        <Fill
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={progress.label}
          shape={progress.segments ? "segments" : "meter"}
        >
          {progress.segments ? (
            keyed(progress.segments, (segment) => segment.label).map(({ key, item: segment }) => (
              <Fill key={key} title={segment.label} shape="segment" tone={segment.tone} empty="secondary" grow={segment.weight ?? 1} />
            ))
          ) : (
            <Fill shape="bar" tone="accent" width={`${percent}%`} />
          )}
        </Fill>
      </Stack>
    </Panel>
  );
}
