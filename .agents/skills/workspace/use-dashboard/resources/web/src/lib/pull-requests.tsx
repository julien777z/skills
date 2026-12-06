import { GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft, type LucideIcon } from "lucide-react";

import { PrIcon } from "@dashboard/components/pull-request/pr-icon";
import type { DashboardExtension, DiagramFrame, IconSize } from "@dashboard/lib/extensions";
import type { DiagramSection, Tone } from "@dashboard/types";

export type PullRequestState = "open" | "draft" | "merged" | "closed";

export type PullRequestMark = { state: PullRequestState };

export type PullRequestRef = { text: string; url: string; state: PullRequestState; title?: string };

export type PullRequestFrame = { ref: string; url: string };

export type PullRequestStyle = { icon: LucideIcon; tone: Tone; name: string };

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

export const PR_STYLES: Record<PullRequestState, PullRequestStyle> = {
  open: { icon: GitPullRequest, tone: "good", name: "Open" },
  draft: { icon: GitPullRequestDraft, tone: "neutral", name: "Draft" },
  merged: { icon: GitMerge, tone: "done", name: "Merged" },
  closed: { icon: GitPullRequestClosed, tone: "critical", name: "Closed" },
};

function stateIcon(state: PullRequestState | undefined, size: IconSize) {
  return state && <PrIcon state={state} size={size} />;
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
    heading: (heading, size) => stateIcon(heading.pull_request?.state, size),
    subject: (subject, size) => stateIcon(subject.pull_request?.state, size),
    link: (item, size) => stateIcon(item.state, size),
  },
  diagramFrames: pullRequestFrames,
};
