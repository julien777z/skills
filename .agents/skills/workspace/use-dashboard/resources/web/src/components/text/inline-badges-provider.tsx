import { type InlineBadges, LinkedBadges, PlainBadges } from "@dashboard/lib/references";
import { type ReactNode, useContext, useMemo } from "react";

export function InlineBadgesProvider({
  badges,
  linked = false,
  children,
}: {
  badges: InlineBadges;
  linked?: boolean;
  children: ReactNode;
}) {
  const Badges = linked ? LinkedBadges : PlainBadges;
  const parent = useContext(Badges);
  const merged = useMemo(() => new Map([...parent, ...badges]), [parent, badges]);

  return <Badges.Provider value={merged}>{children}</Badges.Provider>;
}
