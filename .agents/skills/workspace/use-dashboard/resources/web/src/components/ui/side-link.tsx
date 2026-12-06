import { cn } from "@dashboard/lib/utils";
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

const sideLinkVariants = cva(
  "flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-foreground",
  { variants: { active: { true: "bg-accent font-medium text-foreground", false: "" } } },
);

export function SideLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <a href={href} aria-current={active ? "page" : undefined} className={cn(sideLinkVariants({ active }))}>
      {children}
    </a>
  );
}
