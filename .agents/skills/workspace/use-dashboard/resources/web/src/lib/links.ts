export function isWebUrl(url: string | null | undefined): url is string {
  if (!url) return false;

  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}
