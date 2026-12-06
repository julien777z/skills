import type { ReactNode } from "react";

import { Tab } from "@dashboard/components/ui/tab";
import { TabList } from "@dashboard/components/ui/tab-list";

export function SegmentedTabs<Key extends string | number>({
  tabs,
  active,
  onSelect,
}: {
  tabs: { key: Key; label: ReactNode }[];
  active: Key;
  onSelect: (key: Key) => void;
}) {
  return (
    <TabList>
      {tabs.map((tab) => (
        <Tab key={tab.key} look="segmented" selected={tab.key === active} onSelect={() => onSelect(tab.key)}>
          {tab.label}
        </Tab>
      ))}
    </TabList>
  );
}
