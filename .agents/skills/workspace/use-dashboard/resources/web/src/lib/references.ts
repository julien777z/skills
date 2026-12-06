import { isWebUrl } from "@dashboard/lib/links";
import type { Reference } from "@dashboard/types";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";
import { createContext, type ReactNode } from "react";

export type ReferenceLinks = { pattern: RegExp; urls: Map<string, string> } | null;

export type InlineBadges = ReadonlyMap<string, ReactNode>;

type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  position?: { start: { offset?: number }; end: { offset?: number } };
};

const REFERENCE_BOUNDARY_BEFORE = "(?<![\\w/#])";
const REFERENCE_BOUNDARY_AFTER = "(?![\\w#])";
const STRIPPED_CODE_SPACES = /^ .*[^ ].* $/s;
const MARKDOWN_URL_UNSAFE = /[\s()<>\\]/g;
const MARKDOWN_LINK_TEXT_UNSAFE = /\\[!-/:-@[-`{-~]|\\$|[[\]]/g;
const ASCII_PUNCTUATION_START = /^[!-/:-@[-`{-~]/;
const CODE_LINE_ENDING = /\r\n|\r|\n/g;
const MARKDOWN_LINKS: ReadonlySet<string> = new Set(["link", "linkReference"]);
const LEADING_PUNCTUATION = /^[,.;:!?)\]}'”’%]+/;

export const PATH_SEPARATOR = /(?<=[/-])/;
export const LINK_CLASS = "font-medium text-link hover:underline";
export const SEGMENT_CLASS = "inline-block max-w-[calc(100%-0.5rem)] overflow-hidden text-ellipsis whitespace-pre align-bottom";
export const GLUE_CLASS = "whitespace-nowrap";
export const NO_BADGES: InlineBadges = new Map();

export const References = createContext<ReferenceLinks>(null);
export const PlainBadges = createContext<InlineBadges>(NO_BADGES);
export const LinkedBadges = createContext<InlineBadges>(NO_BADGES);
export const Unbroken = createContext(false);
export const Segmented = createContext(false);

const segmentTitles = new WeakMap<Element, string>();
let segmentObserver: ResizeObserver | null = null;

export function splitPunctuation(text: string | undefined): [string, string] {
  const punctuation = text?.match(LEADING_PUNCTUATION)?.[0] ?? "";

  return [punctuation, (text ?? "").slice(punctuation.length)];
}

export type TextPiece = { at: number; text: string; match: boolean; trailing: string };

export function textPieces(value: string, pattern: RegExp): TextPiece[] {
  const parts = value.split(pattern);
  let at = 0;

  return parts.map((part, index) => {
    const piece = {
      at,
      text: index % 2 || !index ? part : splitPunctuation(part)[1],
      match: index % 2 === 1,
      trailing: index % 2 ? splitPunctuation(parts[index + 1])[0] : "",
    };

    at += part.length;

    return piece;
  });
}

function titleIfShortened(element: Element) {
  const full = segmentTitles.get(element) ?? "";

  if (element.scrollWidth > element.clientWidth + 1) element.setAttribute("title", full);
  else element.removeAttribute("title");
}

export function observeSegment(element: Element, full: string): () => void {
  segmentObserver ??= new ResizeObserver((records) => {
    for (const record of records) titleIfShortened(record.target);
  });
  segmentTitles.set(element, full);
  segmentObserver.observe(element);

  return () => segmentObserver?.unobserve(element);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function compileReferences(references: Reference[]): ReferenceLinks {
  const urls = new Map(references.filter((reference) => isWebUrl(reference.url)).map((entry) => [entry.text, entry.url]));

  if (!urls.size) return null;

  const alternatives = [...urls.keys()]
    .sort((first, second) => second.length - first.length)
    .map(escapeRegExp)
    .join("|");

  return { pattern: new RegExp(`${REFERENCE_BOUNDARY_BEFORE}(${alternatives})${REFERENCE_BOUNDARY_AFTER}`, "g"), urls };
}

function codeSpan(text: string): string {
  return STRIPPED_CODE_SPACES.test(text) ? `\` ${text} \`` : `\`${text}\``;
}

function markdownLink(text: string, url: string): string {
  const destination = url
    .replace(MARKDOWN_URL_UNSAFE, (character) => encodeURIComponent(character).replace("(", "%28").replace(")", "%29"))
    .replace(/&/g, "&amp;");

  return `[${text}](${destination})`;
}

function escapedAtEnd(text: string, end = text.length): boolean {
  let backslashes = 0;

  while (text[end - 1 - backslashes] === "\\") backslashes++;

  return backslashes % 2 === 1;
}

function escapeBeforeLink(markdown: string): string {
  if (escapedAtEnd(markdown)) return `${markdown}\\`;

  if (markdown.endsWith("!") && !escapedAtEnd(markdown, markdown.length - 1)) return `${markdown.slice(0, -1)}\\!`;

  return markdown;
}

function linkText(text: string): string {
  return text.replace(MARKDOWN_LINK_TEXT_UNSAFE, (match) => (match.length === 2 ? match : `\\${match}`));
}

function linkPieces(markdown: string, pieces: string[], links: NonNullable<ReferenceLinks>, code = false): string {
  return pieces.reduce((linked, piece, index) => {
    if (!(index % 2)) return linked + (piece && (code ? codeSpan(piece) : piece));

    const url = links.urls.get(piece) as string;

    if (code) return escapeBeforeLink(linked) + markdownLink(codeSpan(piece), url);

    if (
      piece.endsWith("\\") &&
      ASCII_PUNCTUATION_START.test(pieces[index + 1] || pieces[index + 2] || "") &&
      escapedAtEnd(linked + piece)
    ) {
      return linked + piece;
    }

    if (escapedAtEnd(linked) && ASCII_PUNCTUATION_START.test(piece)) {
      return escapeBeforeLink(linked.slice(0, -1)) + markdownLink(linkText(`\\${piece}`), url);
    }

    return escapeBeforeLink(linked) + markdownLink(linkText(piece), url);
  }, markdown);
}

function linkedCodeSpan(markdown: string, source: string, code: string, links: NonNullable<ReferenceLinks>): string {
  const pieces = code.replace(CODE_LINE_ENDING, " ").split(links.pattern);

  if (source[1] === "`" || code.includes("`") || pieces.length === 1) return markdown + source;

  return linkPieces(markdown, pieces, links, true);
}

function linkableNodes(node: MarkdownNode): MarkdownNode[] {
  if (node.type === "text" || node.type === "inlineCode") return [node];

  return MARKDOWN_LINKS.has(node.type) ? [] : (node.children ?? []).flatMap(linkableNodes);
}

export function linkedMarkdown(value: string, links: ReferenceLinks): string {
  if (!links) return value;

  let markdown = "";
  let position = 0;

  for (const node of linkableNodes(fromMarkdown(value, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] }))) {
    const start = node.position?.start.offset as number;
    const end = node.position?.end.offset as number;
    const source = value.slice(start, end);

    markdown += value.slice(position, start);
    markdown =
      node.type === "text"
        ? linkPieces(markdown, source.split(links.pattern), links)
        : linkedCodeSpan(markdown, source, node.value as string, links);
    position = end;
  }

  return markdown + value.slice(position);
}

function referenceAnchor(part: string, url: string): HTMLAnchorElement {
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.className = LINK_CLASS;
  part
    .split(PATH_SEPARATOR)
    .filter(Boolean)
    .forEach((piece, offset) => {
      const segment = document.createElement("span");

      if (offset > 0) anchor.append(document.createElement("wbr"));
      segment.dataset.segment = "";
      segment.className = SEGMENT_CLASS;
      segment.textContent = piece;
      anchor.append(segment);
      observeSegment(segment, part);
    });

  return anchor;
}

export function linkReferencesIn(root: HTMLElement, links: ReferenceLinks) {
  if (!links) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: ChildNode[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as ChildNode;
    const parent = node.parentElement;

    if (parent && parent.namespaceURI === "http://www.w3.org/1999/xhtml" && !parent.closest("a")) nodes.push(node);
  }

  for (const node of nodes) {
    const parts = (node.nodeValue ?? "").split(links.pattern);

    if (parts.length < 2) continue;

    node.replaceWith(
      ...parts.flatMap((part, index): Node[] => {
        if (!(index % 2)) {
          const text = index ? splitPunctuation(part)[1] : part;

          return text ? [document.createTextNode(text)] : [];
        }

        const anchor = referenceAnchor(part, links.urls.get(part) as string);
        const [punctuation] = splitPunctuation(parts[index + 1]);

        if (!punctuation) return [anchor];

        const glue = document.createElement("span");

        glue.className = GLUE_CLASS;
        glue.append(anchor, punctuation);

        return [glue];
      }),
    );
  }
}
