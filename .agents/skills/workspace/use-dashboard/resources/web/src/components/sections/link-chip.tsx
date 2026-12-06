import { ExternalLink } from "lucide-react";

import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { Badge } from "@dashboard/components/ui/badge";
import { isWebUrl } from "@dashboard/lib/links";
import type { LabeledLink } from "@dashboard/types";

export function LinkChip({ link }: { link: LabeledLink }) {
  if (!isWebUrl(link.url)) return null;

  return (
    <WebLink href={link.url} look="bare">
      <Badge outline linked quiet interactive>
        {link.label && <Type tone="muted">{link.label} ·</Type>}
        {link.text}
        <ExternalLink className="text-muted-foreground" />
      </Badge>
    </WebLink>
  );
}
