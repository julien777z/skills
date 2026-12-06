import { PrIcon } from "@dashboard/components/pull-request/pr-icon";
import { Type } from "@dashboard/components/text/type";
import { Badge } from "@dashboard/components/ui/badge";
import { isWebUrl } from "@dashboard/lib/links";
import { PR_STYLES, type PullRequestRef } from "@dashboard/lib/pull-requests";

export function PrBadge({ pr }: { pr: PullRequestRef }) {
  const badge = (
    <Badge outline shape="reference" interactive>
      <PrIcon state={pr.state} size="sm" />
      <Type struck={pr.state === "closed"}>
        {pr.state !== "open" && <Type tone="muted">{`${PR_STYLES[pr.state].name} `}</Type>}
        {pr.text}
      </Type>
    </Badge>
  );

  return isWebUrl(pr.url) ? (
    <a href={pr.url} target="_blank" rel="noopener noreferrer" title={pr.title}>
      {badge}
    </a>
  ) : (
    badge
  );
}
