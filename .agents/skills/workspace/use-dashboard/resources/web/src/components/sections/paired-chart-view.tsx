import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { DetailsDialog } from "@dashboard/components/section/details-dialog";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { Fill } from "@dashboard/components/ui/fill";
import { OptionList } from "@dashboard/components/ui/option-list";
import { OptionRow } from "@dashboard/components/ui/option-row";
import { keyed } from "@dashboard/lib/keys";
import { TONES } from "@dashboard/lib/tones";
import type { PairedChart, PairedItem } from "@dashboard/types";
import { useId, useState } from "react";

const BEFORE_COLOR = "hsl(var(--muted-foreground) / 0.45)";
const AFTER_COLOR = "hsl(var(--series-1))";

function changeOf(item: PairedItem): string {
  if (item.before === 0) return item.after > 0 ? "new" : "";

  const change = Math.round(((item.after - item.before) / item.before) * 100);

  return `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change)}%`;
}

function afterColor(item: PairedItem): string {
  return item.tone ? `hsl(var(--${TONES[item.tone].color}))` : AFTER_COLOR;
}

function PairBar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <Fill shape="track">
      <Fill shape="bar" color={color} width={`${(value / max) * 100}%`} minWidth={value > 0 ? "2px" : 0} />
    </Fill>
  );
}

function Key({ label, color }: { label: string; color: string }) {
  return (
    <Flex as="span" align="center" gap="xs">
      <Fill shape="swatch" color={color} />
      <Type size="xs" tone="muted">
        <Text value={label} />
      </Type>
    </Flex>
  );
}

export function PairedChartView({ section }: { section: PairedChart }) {
  const [active, setActive] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const max = Math.max(...section.items.flatMap((item) => [item.before, item.after]));
  const detail = opened === null ? undefined : section.items[opened]?.details;
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;
  const count = section.items.length;
  const move = (step: number) => setActive((current) => (current === null ? (step > 0 ? 0 : count - 1) : (current + step + count) % count));

  return (
    <SectionCard title={section.title} count={count}>
      <Stack gap="sm">
        <Flex wrap gap="lg">
          <Key label={section.before_label ?? "Before"} color={BEFORE_COLOR} />
          <Key label={section.after_label ?? "After"} color={AFTER_COLOR} />
        </Flex>
        <OptionList
          label={section.title.split("`").join("")}
          activeOption={active === null ? undefined : optionId(active)}
          onPointerLeave={() => setActive(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowRight") {
              event.preventDefault();
              move(1);
            } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
              event.preventDefault();
              move(-1);
            } else if (event.key === "Escape") {
              setActive(null);
            } else if (event.target === event.currentTarget && event.key === "Enter" && active !== null && section.items[active].details) {
              setOpened(active);
            }
          }}
        >
          <Stack gap="2xs">
            {keyed(section.items, (item) => item.label).map(({ key, item, position: index }) => (
              <Box key={key}>
                <OptionRow
                  id={optionId(index)}
                  active={active === index}
                  dimmed={active !== null && active !== index}
                  onActivate={() => setActive(index)}
                  onOpen={item.details ? () => setOpened(index) : undefined}
                >
                  <Flex as="span" align="baseline" justify="between" gap="lg">
                    <Type weight="medium" shrinkable>
                      <Text value={item.label} />
                    </Type>
                    <Type size="xs" tabular tone="muted" nowrap>
                      {item.figure && <Text value={item.figure} />}
                      {item.figure && changeOf(item) && " · "}
                      {changeOf(item) && (
                        <Type weight="semibold" tone="foreground">
                          {changeOf(item)}
                        </Type>
                      )}
                    </Type>
                  </Flex>
                  <PairBar value={item.before} max={max} color={BEFORE_COLOR} />
                  <PairBar value={item.after} max={max} color={afterColor(item)} />
                  {item.detail && (
                    <Type block size="xs" tone="muted" offset="sm">
                      <Text value={item.detail} />
                    </Type>
                  )}
                </OptionRow>
              </Box>
            ))}
          </Stack>
        </OptionList>
      </Stack>
      {detail && (
        <DetailsDialog sections={[detail]} scopeKey={`${section.title}:${opened}`} open onOpenChange={(open) => !open && setOpened(null)} />
      )}
    </SectionCard>
  );
}
