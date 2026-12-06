import { NavTabItem } from "@dashboard/components/shell/nav-tab-item";
import { TabList } from "@dashboard/components/ui/tab-list";
import type { NavTab } from "@dashboard/types";

export function PageTabs({ tabs, active }: { tabs: NavTab[]; active: number }) {
  return (
    <TabList navigation>
      {tabs.map((tab, index) => (
        <NavTabItem key={index} tab={tab} active={index === active} look="segmented" />
      ))}
    </TabList>
  );
}
