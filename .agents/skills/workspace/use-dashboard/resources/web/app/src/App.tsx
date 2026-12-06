import { useSelfReload } from "@dashboard/hooks/use-self-reload";
import { SpecDashboard } from "@dashboard/spec/spec-dashboard";
import type { DashboardSpec } from "@dashboard/types";

export function App({ data }: { data: DashboardSpec }) {
  useSelfReload();

  return <SpecDashboard spec={data} />;
}
