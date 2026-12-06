import * as React from "react";

import { InDialogContext } from "@dashboard/components/section-card";
import { DashboardSection } from "@dashboard/components/section-layout";
import { Dialog, DialogContent } from "@dashboard/components/ui/dialog";
import { SectionScope } from "@dashboard/lib/storage";
import type { Section } from "@dashboard/types";

export function DetailsDialog({ sections, scopeKey, open, onOpenChange, children }: {
  sections: Section[];
  scopeKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: React.ReactNode;
}) {
  const scope = React.useContext(SectionScope);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
      <DialogContent className="max-h-[85vh] space-y-6 overflow-y-auto sm:max-w-3xl" aria-describedby={undefined}>
        <InDialogContext.Provider value>
          <SectionScope.Provider value={`${scope}:details:${scopeKey}`}>
            {sections.map((section, index) => (
              <DashboardSection key={index} section={section} />
            ))}
          </SectionScope.Provider>
        </InDialogContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
