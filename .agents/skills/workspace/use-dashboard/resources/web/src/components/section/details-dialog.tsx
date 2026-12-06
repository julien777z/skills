import { DashboardSection } from "@dashboard/components/section/dashboard-section";
import { Dialog } from "@dashboard/components/ui/dialog";
import { keyed } from "@dashboard/lib/keys";
import { InDialogContext, SectionScope } from "@dashboard/lib/sections";
import type { Section } from "@dashboard/types";
import { type ReactNode, useContext } from "react";

export function DetailsDialog({
  sections,
  scopeKey,
  open,
  onOpenChange,
  children,
}: {
  sections: Section[];
  scopeKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: ReactNode;
}) {
  const scope = useContext(SectionScope);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      content={
        <InDialogContext.Provider value>
          <SectionScope.Provider value={`${scope}:details:${scopeKey}`}>
            {keyed(sections, (section) => section.title).map(({ key, item }) => (
              <DashboardSection key={key} section={item} />
            ))}
          </SectionScope.Provider>
        </InDialogContext.Provider>
      }
    >
      {children}
    </Dialog>
  );
}
