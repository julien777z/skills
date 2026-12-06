import { Text } from "@dashboard/components/text/text";
import { Badge } from "@dashboard/components/ui/badge";
import { Fill } from "@dashboard/components/ui/fill";
import { useLabelTone } from "@dashboard/hooks/use-label-tone";
import type { Label } from "@dashboard/types";

export function StatusBadge({ status }: { status: Label }) {
  return (
    <Badge tone={useLabelTone(status.label, status.tone)} shape="status" data-label="">
      <Fill shape="dot" />
      <Text value={status.label} />
    </Badge>
  );
}
