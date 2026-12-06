import { NavTabItem } from "@dashboard/components/shell/nav-tab-item";
import { TabList } from "@dashboard/components/ui/tab-list";
import { keyed } from "@dashboard/lib/keys";
import type { NavTab } from "@dashboard/types";

export function PageTabs({ tabs, active }: { tabs: NavTab[]; active: number }) {
  return (
    <TabList navigation>
      {keyed(tabs, (tab) => tab.href).map(({ key, item, position }) => (
        <NavTabItem key={key} tab={item} active={position === active} look="segmented" />
      ))}
    </TabList>
  );
}
