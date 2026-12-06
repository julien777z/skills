import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@/App";
import { readPageData } from "@dashboard/lib/page-data";

type AppData = Parameters<typeof App>[0]["data"];

void readPageData(document.getElementById("dashboard-data") as HTMLElement).then((data) =>
  createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
      <App data={data as AppData} />
    </StrictMode>,
  ),
);
