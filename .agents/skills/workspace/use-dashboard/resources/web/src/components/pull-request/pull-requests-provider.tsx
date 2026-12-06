import { type ReactNode, useMemo } from "react";

import { PrBadge } from "@dashboard/components/pull-request/pr-badge";
import { InlineBadgesProvider } from "@dashboard/components/text/inline-badges-provider";
import type { PullRequestRef } from "@dashboard/lib/pull-requests";

export function PullRequestsProvider({ pullRequests, children }: { pullRequests?: PullRequestRef[]; children: ReactNode }) {
  const badges = useMemo(() => new Map((pullRequests ?? []).map((pr) => [pr.text, <PrBadge key={pr.text} pr={pr} />])), [pullRequests]);

  return (
    <InlineBadgesProvider badges={badges} linked>
      {children}
    </InlineBadgesProvider>
  );
}
