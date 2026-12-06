import { useContext } from "react";

import { Stack } from "@dashboard/components/layout/stack";
import { Pill } from "@dashboard/components/pill/pill";
import { SectionCard } from "@dashboard/components/section/section-card";
import { SectionLayout } from "@dashboard/components/section/section-layout";
import { SegmentedTabs } from "@dashboard/components/section/segmented-tabs";
import { Text } from "@dashboard/components/text/text";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { SectionScope } from "@dashboard/lib/sections";
import type { TabsSection } from "@dashboard/types";

export function TabsView({ section }: { section: TabsSection }) {
  const scope = useContext(SectionScope);
  const initial = section.active ?? section.tabs[0].title;
  const key = `tabs:${scope}:${section.title}:${initial}`;
  const [stored, setStored] = useStoredState("sessionStorage", key, initial);
  const indexOf = (title: string) => section.tabs.findIndex((tab) => tab.title === title);
  const active = [indexOf(stored), indexOf(initial)].find((index) => index >= 0) ?? 0;
  const current = section.tabs[active];

  return (
    <SectionCard title={section.title}>
      <Stack gap="2xl">
        <SegmentedTabs
          active={active}
          onSelect={(index) => setStored(section.tabs[index].title)}
          tabs={section.tabs.map((tab, index) => ({
            key: index,
            label: (
              <>
                <WithoutReferences>
                  <Text value={tab.title} />
                </WithoutReferences>
                {tab.badge && <Pill pill={tab.badge} />}
              </>
            ),
          }))}
        />
        <SectionLayout key={active} sections={current.sections} scope={`${key}:${active}`} />
      </Stack>
    </SectionCard>
  );
}
