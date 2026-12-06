import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { Pill } from "@dashboard/components/pill/pill";
import { Paged } from "@dashboard/components/section/paged";
import { SectionCard } from "@dashboard/components/section/section-card";
import { ItemEvidence } from "@dashboard/components/sections/item-evidence";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { keyed } from "@dashboard/lib/keys";
import { decisionNote } from "@dashboard/lib/sections";
import type { Label, Question, QuestionsSection } from "@dashboard/types";
import { CircleCheck, CircleHelp } from "lucide-react";

const RECOMMENDED: Label = { label: "Recommended", tone: "accent" };

function Choice({ text, recommendation }: { text: string; recommendation?: string }) {
  return (
    <Type as="li" tone={text === recommendation ? "inherit" : "muted"}>
      <Text value={text} />
      {text === recommendation && (
        <>
          {" "}
          <Pill pill={RECOMMENDED} />
        </>
      )}
    </Type>
  );
}

function Choices({ options, recommendation, question }: { options?: string[]; recommendation?: string; question: string }) {
  const listed = options ?? [];
  const separate = recommendation && recommendation !== question && !listed.includes(recommendation);

  return (
    <>
      {listed.length > 0 && (
        <Stack as="ol" marker="decimal" indent="lg" gap="3xs" data-choices="">
          {keyed(listed, (text) => text).map(({ key, item }) => (
            <Choice key={key} text={item} recommendation={recommendation} />
          ))}
        </Stack>
      )}
      {separate && recommendation && (
        <Stack as="ul" marker="disc" indent="lg" gap="3xs" data-choices="">
          <Choice text={recommendation} recommendation={recommendation} />
        </Stack>
      )}
    </>
  );
}

function QuestionItem({ item }: { item: Question }) {
  const open = item.status === "open";
  const settled = item.status === "settled";

  return (
    <Flex gap="lg">
      {open ? (
        <CircleHelp className="mt-0.5 size-4 shrink-0 text-warning" />
      ) : (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
      )}
      <Type as="div" size="sm" grow>
        <Stack gap="xs">
          <Flex wrap align="start" justify="between" gap="lg" rowGap="none">
            <Type as="p" weight="medium" shrinkable>
              <Text value={item.question} />
            </Type>
            {item.meta && (
              <Type size="xs" tabular tone="muted">
                <Text value={item.meta} />
              </Type>
            )}
          </Flex>
          {open ? (
            <Type as="p" size="xs" weight="medium" tone="warning">
              Waiting on you
            </Type>
          ) : (
            <Type hidden>{settled ? "Approved" : "Answered"}</Type>
          )}
          {open ? (
            <>
              <ItemEvidence item={item} />
              <Choices options={item.options} recommendation={item.recommendation} question={item.question} />
            </>
          ) : (
            <>
              {item.recommendation && (
                <p>
                  <Type weight="medium">Approved: </Type>
                  <Text value={item.recommendation} />
                </p>
              )}
              <ItemEvidence item={item} />
            </>
          )}
          {item.answer && (
            <Box as="p" border="left" paddingLeft="md">
              <Type weight="medium" tone="foreground">
                {settled ? "Recommended: " : "Your answer: "}
              </Type>
              <Type tone="muted">
                <Text value={item.answer} />
              </Type>
            </Box>
          )}
        </Stack>
      </Type>
    </Flex>
  );
}

export function QuestionsView({ section }: { section: QuestionsSection }) {
  return (
    <SectionCard
      title={section.title}
      count={section.items.length}
      countNote={decisionNote(section.items.filter((item) => item.status === "open").length)}
    >
      <Paged items={section.items} pageSize={section.page_size} label={section.title}>
        {(items) => (
          <Stack gap="xl">
            {keyed(items, (item) => item.question).map(({ key, item }) => (
              <QuestionItem key={key} item={item} />
            ))}
          </Stack>
        )}
      </Paged>
    </SectionCard>
  );
}
