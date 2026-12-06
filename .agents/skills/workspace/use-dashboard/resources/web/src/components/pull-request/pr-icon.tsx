import type { IconSize } from "@dashboard/lib/extensions";
import { PR_STYLES, type PullRequestState } from "@dashboard/lib/pull-requests";
import { TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";

const SIZES: Record<IconSize, string> = { sm: "size-3.5", md: "size-4", lg: "mt-1 size-6" };

export function PrIcon({ state, size }: { state: PullRequestState; size: IconSize }) {
  const style = PR_STYLES[state];
  const Icon = style.icon;

  return <Icon aria-label={`${style.name} pull request`} className={cn("shrink-0", TONES[style.tone].text, SIZES[size])} />;
}
