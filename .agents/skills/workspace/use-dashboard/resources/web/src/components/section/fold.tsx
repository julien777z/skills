import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@radix-ui/react-collapsible";
import { cva } from "class-variance-authority";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WithoutReferences } from "@dashboard/components/text/without-references";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { cn } from "@dashboard/lib/utils";

type FoldLook = "section" | "row" | "framed";

const rootVariants = cva("", { variants: { look: { section: "", row: "", framed: "rounded-lg border" } } });

const triggerVariants = cva("group flex w-full items-center gap-2 text-left font-medium text-sm", {
  variants: { look: { section: "p-5 pb-3 font-semibold text-base", row: "py-2", framed: "px-3 py-2" } },
});

const bodyVariants = cva("", { variants: { look: { section: "px-5 pb-5", row: "pb-2 pl-6", framed: "border-t p-3" } } });

export function Fold({
  storageKey,
  title,
  lead,
  trail,
  defaultOpen = true,
  state,
  look,
  children,
}: {
  storageKey: string;
  state?: [boolean, (open: boolean) => void];
  title: string;
  lead?: ReactNode;
  trail?: ReactNode;
  defaultOpen?: boolean;
  look: FoldLook;
  children: ReactNode;
}) {
  const session = useStoredState("sessionStorage", storageKey, defaultOpen);
  const [open, setOpen] = state ?? session;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className={cn(rootVariants({ look }))}>
      <CollapsibleTrigger className={cn(triggerVariants({ look }))}>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
        {lead}
        <Type shrinkable>
          <WithoutReferences>
            <Text value={title} />
          </WithoutReferences>
        </Type>
        {trail}
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <div className={cn(bodyVariants({ look }))}>{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
