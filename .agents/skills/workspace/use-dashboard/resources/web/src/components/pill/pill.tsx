import { Text } from "@dashboard/components/text/text";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { Badge } from "@dashboard/components/ui/badge";
import type { Label } from "@dashboard/types";

export function Pill({ pill }: { pill: Label }) {
  return (
    <Badge tone={pill.tone} shape="pill" data-pill="">
      <WithoutReferences>
        <Text value={pill.label} />
      </WithoutReferences>
    </Badge>
  );
}
