import { ExternalLink as ExternalIcon } from "lucide-react";

import { WebLink } from "@dashboard/components/text";
import { Badge } from "@dashboard/components/ui/badge";
import { isWebUrl } from "@dashboard/lib/links";
import type { LabeledLink } from "@dashboard/types";

export function LinkChip({ link }: { link: LabeledLink }) {
  if (!isWebUrl(link.url)) return null;

  return (
    <WebLink href={link.url} className="hover:no-underline">
      <Badge variant="outline" className="font-normal hover:bg-accent">
        {link.label && <span className="text-muted-foreground">{link.label} ·</span>}
        {link.text}
        <ExternalIcon className="text-muted-foreground" />
      </Badge>
    </WebLink>
  );
}

export function LinkChips({ links }: { links: LabeledLink[] }) {
  return (
    <>
      {links.map((link) => (
        <LinkChip key={link.url} link={link} />
      ))}
    </>
  );
}
