import { useSelfReload } from "@dashboard/hooks/use-self-reload";
import { SpecDashboard } from "@dashboard/spec";
import type { DashboardSpec } from "@dashboard/types";

export function App({ data }: { data: DashboardSpec }) {
  useSelfReload();

  return <SpecDashboard spec={data} />;
}
