import { useEffect } from "react";

import { readStored, writeStored } from "@dashboard/lib/storage";

const SCROLL_KEY = "self-reload:scroll";
const TARGET_KEY = "self-reload:target";
const RECHECK_MS = 5_000;
const VERSION_CHECK_INTERVAL_MS = 15_000;
const KEEP_SCROLL = "[data-keep-scroll]";
const VERSION_META = 'meta[name="dashboard-version"]';
const VERSION_FILE_SUFFIX = ".version.js";

declare global {
  interface Window {
    dashboardVersion?: unknown;
  }
}

function userIsBusy(): boolean {
  const active = document.activeElement;
  const selection = window.getSelection();

  return (
    (selection !== null && !selection.isCollapsed) ||
    (active instanceof HTMLElement && active.matches("input, textarea")) ||
    document.querySelector('[role="menu"], [role="dialog"]') !== null
  );
}

function keptScrolls(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(KEEP_SCROLL));
}

function restoreScrolls() {
  const saved: number[] = JSON.parse(readStored("sessionStorage", SCROLL_KEY) ?? "[]");

  writeStored("sessionStorage", SCROLL_KEY, null);
  keptScrolls().forEach((element, index) => {
    element.scrollLeft = saved[index] ?? 0;
  });
}

function versionFileUrl(): string {
  const url = new URL(window.location.href);

  url.pathname += VERSION_FILE_SUFFIX;
  url.search = String(Date.now());

  return url.href;
}

export function useSelfReload() {
  useEffect(() => {
    window.requestAnimationFrame(restoreScrolls);

    const loadedVersion = document.querySelector<HTMLMetaElement>(VERSION_META)?.content ?? "";

    if (loadedVersion === "") return;

    const reloadedFor = readStored("sessionStorage", TARGET_KEY);
    let stopped = false;
    let target: string | null = null;
    let retry: number | undefined;
    let probe: HTMLScriptElement | null = null;

    writeStored("sessionStorage", TARGET_KEY, null);

    const reloadIfIdle = () => {
      if (target !== null && document.visibilityState === "visible" && !userIsBusy()) {
        writeStored("sessionStorage", SCROLL_KEY, JSON.stringify(keptScrolls().map((element) => element.scrollLeft)));
        writeStored("sessionStorage", TARGET_KEY, target);
        window.location.reload();
      }
    };
    const finishProbe = () => {
      probe?.remove();
      probe = null;
    };
    const checkVersion = () => {
      if (target !== null) {
        reloadIfIdle();

        return;
      }

      if (stopped || probe || document.visibilityState !== "visible") return;

      delete window.dashboardVersion;
      probe = document.createElement("script");
      probe.src = versionFileUrl();
      probe.onload = () => {
        if (stopped) return;

        const written = window.dashboardVersion;

        finishProbe();

        if (typeof written !== "string" || written === loadedVersion || written === reloadedFor) return;

        target = written;
        retry = window.setInterval(reloadIfIdle, RECHECK_MS);
        reloadIfIdle();
      };
      probe.onerror = finishProbe;
      document.head.append(probe);
    };

    const timer = window.setInterval(checkVersion, VERSION_CHECK_INTERVAL_MS);

    document.addEventListener("visibilitychange", checkVersion);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.clearInterval(retry);
      document.removeEventListener("visibilitychange", checkVersion);
      finishProbe();
    };
  }, []);
}
