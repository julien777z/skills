import { CollapsibleTrigger } from "@radix-ui/react-collapsible";
import { ChevronRight } from "lucide-react";

export function ChevronToggle({ label }: { label: string }) {
  return (
    <CollapsibleTrigger
      aria-label={label}
      className="group mt-0.5 shrink-0 rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronRight className="size-4 transition-transform group-data-[state=open]:rotate-90" />
    </CollapsibleTrigger>
  );
}
