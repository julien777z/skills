import type { ReactNode } from "react";

import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { NavTabItem } from "@dashboard/components/shell/nav-tab-item";
import { StatusBadge } from "@dashboard/components/shell/status-badge";
import type { Label, NavTab } from "@dashboard/types";

export function Navbar({
  tabs,
  active,
  status,
  brand,
  trailing,
  wide = false,
}: {
  tabs: NavTab[];
  active: number;
  status?: Label;
  brand?: ReactNode;
  trailing?: ReactNode;
  wide?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40">
      <Box surface="bar" border="bottom">
        <Box width={wide ? "wide" : "page"}>
          <Flex height="min-14" wrap align="center" gap="3xl" rowGap="2xs" paddingX="page" paddingY="md">
            {brand}
            <Flex as="nav" wrap align="center" gap="2xs" shrinkable>
              {tabs.map((tab, index) => (
                <NavTabItem key={index} tab={tab} active={index === active} look="bar" />
              ))}
            </Flex>
            {(trailing || status) && (
              <Flex align="center" gap="sm" fixed trailing>
                {trailing}
                {status && <StatusBadge status={status} />}
              </Flex>
            )}
          </Flex>
        </Box>
      </Box>
    </header>
  );
}
