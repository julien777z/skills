import { Box } from "@dashboard/components/layout/box";
import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { keyed } from "@dashboard/lib/keys";
import type { FlowStep, FlowsSection } from "@dashboard/types";
import { ArrowDown } from "lucide-react";

function Step({ step }: { step: FlowStep }) {
  const removed = step.state === "removed";

  return (
    <Box padding="sm" radius="md" border={step.state === "conditional" ? "dashed" : "all"} surface={removed ? "none" : "muted"}>
      <Type block size="sm" struck={removed} tone={removed ? "muted" : "inherit"}>
        <Text value={step.text} />
      </Type>
      {step.note && (
        <Type block size="xs" tone="muted">
          <Text value={step.note} />
        </Type>
      )}
    </Box>
  );
}

export function FlowsView({ section }: { section: FlowsSection }) {
  return (
    <SectionCard title={section.title}>
      <Grid columns="groups" gap="xl">
        {keyed(section.columns, (column) => column.label).map(({ key, item: column }) => (
          <Stack key={key} gap="sm">
            <Type block size="xs" weight="semibold" tracking="wide" tone="muted">
              <Text value={column.label} />
            </Type>
            <Stack as="ol" marker="none" gap="none">
              {keyed(column.steps, (step) => step.text).map(({ key: stepKey, item: step, position }) => (
                <Box as="li" key={stepKey}>
                  {position > 0 && (
                    <Box paddingLeft="md" paddingY="3xs">
                      <ArrowDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    </Box>
                  )}
                  <Step step={step} />
                </Box>
              ))}
            </Stack>
          </Stack>
        ))}
      </Grid>
    </SectionCard>
  );
}
