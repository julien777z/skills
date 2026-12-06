import type { ReactNode } from "react";

import { BreakAtSeparators } from "@dashboard/components/text/break-at-separators";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { isWebUrl } from "@dashboard/lib/links";
import { LINK_CLASS } from "@dashboard/lib/references";

const LOOKS = { plain: "hover:underline", link: LINK_CLASS, bare: "" } as const;

export function WebLink({
  href,
  title,
  look = "link",
  children,
}: {
  href?: string | null;
  title?: string;
  look?: keyof typeof LOOKS;
  children: ReactNode;
}) {
  if (!isWebUrl(href)) return <span title={title}>{children}</span>;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LOOKS[look]} title={title}>
      <WithoutReferences>
        <BreakAtSeparators>{children}</BreakAtSeparators>
      </WithoutReferences>
    </a>
  );
}
