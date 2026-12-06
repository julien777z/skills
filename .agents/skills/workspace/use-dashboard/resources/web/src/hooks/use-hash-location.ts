import { useEffect, useState } from "react";

import type { NavTab, Page } from "@dashboard/types";

export type HashLocation = { subject: string; page: string };

function decoded(part: string | undefined): string {
  try {
    return part ? decodeURIComponent(part) : "";
  } catch {
    return "";
  }
}

function readLocation(prefix: string): HashLocation {
  const hash = window.location.hash.slice(1).split("?")[0];
  const parts = hash.startsWith(prefix) ? hash.slice(prefix.length).split("/") : [];
  const [subject, page] = parts.length > 1 ? parts : ["", parts[0]];

  return { subject: decoded(subject), page: decoded(page) };
}

export function slug(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function pageIndex(pages: { title: string; disabled?: string }[], pageName: string): number {
  return Math.max(
    pages.findIndex((page) => !page.disabled && slug(page.title) === pageName),
    0,
  );
}

export function locationHref(prefix: string, subject: string | null, pageTitle: string): string {
  const page = encodeURIComponent(slug(pageTitle));

  return `#${prefix}${subject === null ? "" : `${encodeURIComponent(subject)}/`}${page}`;
}

export function pageTabs(pages: Page[], prefix: string, subject: string | null): NavTab[] {
  return pages.map((page) => ({
    title: page.title,
    href: locationHref(prefix, subject, page.title),
    disabled: page.disabled,
    status: page.status,
    highlight: page.highlight,
  }));
}

export function useHashLocation(prefix = ""): HashLocation {
  const [location, setLocation] = useState(() => readLocation(prefix));

  useEffect(() => {
    const update = () => setLocation(readLocation(prefix));

    update();
    window.addEventListener("hashchange", update);

    return () => window.removeEventListener("hashchange", update);
  }, [prefix]);

  return location;
}
