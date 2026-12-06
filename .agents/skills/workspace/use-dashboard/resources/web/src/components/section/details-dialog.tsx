import { type ReactNode, useContext } from "react";

import { DashboardSection } from "@dashboard/components/section/dashboard-section";
import { Dialog } from "@dashboard/components/ui/dialog";
import { InDialogContext, SectionScope } from "@dashboard/lib/sections";
import type { Section } from "@dashboard/types";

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
            {sections.map((section, index) => (
              <DashboardSection key={index} section={section} />
            ))}
          </SectionScope.Provider>
        </InDialogContext.Provider>
      }
    >
      {children}
    </Dialog>
  );
}
