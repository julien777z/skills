import { GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft } from "lucide-react";
import * as React from "react";

import { InlineBadgesProvider } from "@dashboard/components/text";
import { Badge } from "@dashboard/components/ui/badge";
import type { DashboardExtension, DiagramFrame } from "@dashboard/extensions";
import { isWebUrl } from "@dashboard/lib/links";
import { cn } from "@dashboard/lib/utils";
import type { DiagramSection } from "@dashboard/types";

export type PullRequestState = "open" | "draft" | "merged" | "closed";

export type PullRequestMark = { state: PullRequestState };

export type PullRequestRef = { text: string; url: string; state: PullRequestState; title?: string };

export type PullRequestFrame = { ref: string; url: string };

declare module "@dashboard/types" {
  interface HeadingFields {
    pull_request?: PullRequestMark;
  }

  interface SubjectFields {
    pull_request?: PullRequestMark;
  }

  interface LinkItemFields {
    state?: PullRequestState;
  }

  interface DiagramFields {
    prs?: PullRequestFrame[];
  }

  interface DiagramNodeFields {
    pr?: string;
  }

  interface DashboardFields {
    pull_requests?: PullRequestRef[];
  }
}

export const PR_STYLES = {
  open: { icon: GitPullRequest, className: "text-success", name: "Open" },
  draft: { icon: GitPullRequestDraft, className: "text-muted-foreground", name: "Draft" },
  merged: { icon: GitMerge, className: "text-done", name: "Merged" },
  closed: { icon: GitPullRequestClosed, className: "text-destructive", name: "Closed" },
} as const;

export function PrIcon({ state, className }: { state: PullRequestState; className?: string }) {
  const style = PR_STYLES[state];
  const Icon = style.icon;

  return <Icon aria-label={`${style.name} pull request`} className={cn("shrink-0", style.className, className)} />;
}

export function PrBadge({ pr }: { pr: PullRequestRef }) {
  const style = PR_STYLES[pr.state];
  const badge = (
    <Badge variant="outline" className="rounded px-1 py-0.5 align-text-bottom font-mono text-[0.85em] font-medium leading-none hover:bg-accent">
      <PrIcon state={pr.state} className="size-3.5" />
      <span className={cn(pr.state === "closed" && "line-through")}>
        {pr.state !== "open" && <span className="font-sans text-muted-foreground">{`${style.name} `}</span>}
        {pr.text}
      </span>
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

export function PullRequestsProvider({ pullRequests, children }: { pullRequests?: PullRequestRef[]; children: React.ReactNode }) {
  const badges = React.useMemo(
    () => new Map((pullRequests ?? []).map((pr) => [pr.text, <PrBadge pr={pr} />])),
    [pullRequests],
  );

  return (
    <InlineBadgesProvider badges={badges} linked>
      {children}
    </InlineBadgesProvider>
  );
}

function stateIcon(state: PullRequestState | undefined, className: string): React.ReactNode {
  return state && <PrIcon state={state} className={className} />;
}

function pullRequestFrames(section: DiagramSection): DiagramFrame[] {
  return (section.prs ?? []).map((frame) => ({
    title: frame.ref,
    url: frame.url,
    nodes: section.nodes.filter((node) => node.pr === frame.ref).map((node) => node.id),
  }));
}

export const PULL_REQUEST_EXTENSION: DashboardExtension = {
  icons: {
    heading: (heading, className) => stateIcon(heading.pull_request?.state, className),
    subject: (subject, className) => stateIcon(subject.pull_request?.state, className),
    link: (item, className) => stateIcon(item.state, className),
  },
  diagramFrames: pullRequestFrames,
};
