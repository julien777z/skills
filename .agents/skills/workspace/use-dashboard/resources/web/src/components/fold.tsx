import * as React from "react";
import { ChevronRight } from "lucide-react";

import { Text, WithoutReferences } from "@dashboard/components/text";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@dashboard/components/ui/collapsible";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { cn } from "@dashboard/lib/utils";

export function Fold({ storageKey, title, lead, trail, defaultOpen = true, state, className, triggerClassName, children }: {
  storageKey: string;
  state?: [boolean, (open: boolean) => void];
  title: string;
  lead?: React.ReactNode;
  trail?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  triggerClassName?: string;
  children: React.ReactNode;
}) {
  const session = useStoredState("sessionStorage", storageKey, defaultOpen);
  const [open, setOpen] = state ?? session;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className={className}>
      <CollapsibleTrigger
        className={cn("group flex w-full items-center gap-2 text-left text-sm font-medium", triggerClassName)}
      >
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
        {lead}
        <span className="min-w-0">
          <WithoutReferences>
            <Text value={title} />
          </WithoutReferences>
        </span>
        {trail}
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}
