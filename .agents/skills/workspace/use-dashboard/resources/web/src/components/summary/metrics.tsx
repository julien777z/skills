import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Panel } from "@dashboard/components/ui/panel";
import type { Metric } from "@dashboard/types";

export function Metrics({ metrics }: { metrics: Metric[] }) {
  return (
    <Grid columns="metrics" gap="xl">
      {metrics.map((metric, index) => (
        <Panel key={index} padding="content">
          <Stack gap="2xs">
            <Type as="p" size="sm" tone="muted">
              <Text value={metric.label} />
            </Type>
            <Type as="p" size="2xl" weight="semibold" tabular tone={metric.tone}>
              <Text value={metric.value} />
            </Type>
            {metric.detail && (
              <Type as="p" size="xs" tone="muted">
                <Text value={metric.detail} />
              </Type>
            )}
          </Stack>
        </Panel>
      ))}
    </Grid>
  );
}
