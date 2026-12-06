import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";
import * as React from "react";

import { isWebUrl } from "@dashboard/lib/links";
import { cn } from "@dashboard/lib/utils";
import type { Reference } from "@dashboard/types";

export type ReferenceLinks = { pattern: RegExp; urls: Map<string, string> } | null;

const REFERENCE_BOUNDARY_BEFORE = "(?<![\\w/#])";
const REFERENCE_BOUNDARY_AFTER = "(?![\\w#])";
const CODE_SPAN = /(`[^`]+`)/g;
const STRIPPED_CODE_SPACES = /^ .*[^ ].* $/s;
const MARKDOWN_URL_UNSAFE = /[\s()<>\\]/g;
const MARKDOWN_LINK_TEXT_UNSAFE = /\\[!-/:-@[-`{-~]|\\$|[[\]]/g;
const ASCII_PUNCTUATION_START = /^[!-/:-@[-`{-~]/;
const CODE_LINE_ENDING = /\r\n|\r|\n/g;
const MARKDOWN_LINKS = new Set(["link", "linkReference"]);
const WEB_LINK_CLASS = "font-medium text-link";
const LINK_CLASS = `${WEB_LINK_CLASS} hover:underline`;

const INLINE_CODE_CLASS =
  "rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] [overflow-wrap:normal] [word-break:keep-all]";
const SEGMENT_CLASS =
  "inline-block max-w-[calc(100%-0.5rem)] overflow-hidden text-ellipsis whitespace-pre align-bottom";
const PATH_SEPARATOR = /(?<=[/-])/;
const SPACES = /(\s+)/;
const LEADING_PUNCTUATION = /^[,.;:!?)\]}'”’%]+/;
const GLUE_CLASS = "whitespace-nowrap";
const Segmented = React.createContext(false);

function splitPunctuation(text: string | undefined): [string, string] {
  const punctuation = text?.match(LEADING_PUNCTUATION)?.[0] ?? "";

  return [punctuation, (text ?? "").slice(punctuation.length)];
}

const segmentTitles = new WeakMap<Element, string>();
let segmentObserver: ResizeObserver | null = null;

function titleIfShortened(element: Element) {
  const full = segmentTitles.get(element) ?? "";

  if (element.scrollWidth > element.clientWidth + 1) element.setAttribute("title", full);
  else element.removeAttribute("title");
}

function observeSegment(element: Element, full: string) {
  segmentObserver ??= new ResizeObserver((records) => records.forEach((record) => titleIfShortened(record.target)));
  segmentTitles.set(element, full);
  segmentObserver.observe(element);

  return () => segmentObserver?.unobserve(element);
}

function Segment({ full, children }: { full: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => (ref.current ? observeSegment(ref.current, full) : undefined), [full]);

  return (
    <span ref={ref} data-segment="" className={SEGMENT_CLASS}>
      {children}
    </span>
  );
}

function textOf(children: React.ReactNode): string {
  return React.Children.toArray(children)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : React.isValidElement<{ children?: React.ReactNode }>(child)
          ? textOf(child.props.children)
          : "",
    )
    .join("");
}

function segments(text: string, full: string): React.ReactNode {
  return text.split(SPACES).map((word, wordIndex) =>
    wordIndex % 2 ? (
      <React.Fragment key={wordIndex}>
        {word}
        <wbr />
      </React.Fragment>
    ) : (
      word.split(PATH_SEPARATOR).filter(Boolean).map((part, index) => (
        <React.Fragment key={`${wordIndex}-${index}`}>
          {index > 0 && <wbr />}
          <Segment full={full}>{part}</Segment>
        </React.Fragment>
      ))
    ),
  );
}

const Unbroken = React.createContext(false);

export function KeepWhole({ children }: { children: React.ReactNode }) {
  return <Unbroken.Provider value>{children}</Unbroken.Provider>;
}

export function BreakAtSeparators({ children, full }: { children: React.ReactNode; full?: string }) {
  const whole = full ?? textOf(children);

  if (React.useContext(Unbroken)) return <>{children}</>;

  return (
    <>
      {React.Children.map(children, (child) => {
        if (typeof child === "string") return segments(child, whole);

        if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) {
          return <BreakAtSeparators full={whole}>{child.props.children}</BreakAtSeparators>;
        }

        return child;
      })}
    </>
  );
}

type InlineBadges = ReadonlyMap<string, React.ReactNode>;

type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  position?: { start: { offset?: number }; end: { offset?: number } };
};

const References = React.createContext<ReferenceLinks>(null);
const NO_BADGES: InlineBadges = new Map();
const PlainBadges = React.createContext<InlineBadges>(NO_BADGES);
const LinkedBadges = React.createContext<InlineBadges>(NO_BADGES);

export function InlineBadgesProvider({ badges, linked = false, children }: {
  badges: InlineBadges;
  linked?: boolean;
  children: React.ReactNode;
}) {
  const Badges = linked ? LinkedBadges : PlainBadges;
  const parent = React.useContext(Badges);
  const merged = React.useMemo(() => new Map([...parent, ...badges]), [parent, badges]);

  return <Badges.Provider value={merged}>{children}</Badges.Provider>;
}

export function ScrollTable({ children }: { children: React.ReactNode }) {
  return (
    <div data-keep-scroll className="overflow-x-auto">
      <table className="w-full text-sm [&_code]:[overflow-wrap:normal]">{children}</table>
    </div>
  );
}

export function InlineCode({ value, children }: { value: string; children: React.ReactNode }) {
  const plain = React.useContext(PlainBadges);
  const linked = React.useContext(LinkedBadges);
  const badge = plain.get(value) ?? linked.get(value);

  if (badge) return <>{badge}</>;

  return (
    <code className={INLINE_CODE_CLASS}>
      <Segmented.Provider value>
        <BreakAtSeparators full={value}>{children}</BreakAtSeparators>
      </Segmented.Provider>
    </code>
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compileReferences(references: Reference[]): ReferenceLinks {
  const urls = new Map(references.filter((reference) => isWebUrl(reference.url)).map((entry) => [entry.text, entry.url]));

  if (!urls.size) return null;

  const alternatives = [...urls.keys()]
    .sort((first, second) => second.length - first.length)
    .map(escapeRegExp)
    .join("|");

  return { pattern: new RegExp(`${REFERENCE_BOUNDARY_BEFORE}(${alternatives})${REFERENCE_BOUNDARY_AFTER}`, "g"), urls };
}

export function ReferencesProvider({ references, children }: { references?: Reference[]; children: React.ReactNode }) {
  const parent = React.useContext(References);
  const links = React.useMemo(
    () =>
      compileReferences([
        ...[...(parent?.urls ?? [])].map(([text, url]) => ({ text, url })),
        ...(references ?? []),
      ]),
    [parent, references],
  );

  return <References.Provider value={links}>{children}</References.Provider>;
}

export function useReferenceLinks(): ReferenceLinks {
  return React.useContext(References);
}

export function WebLink({ href, className, title, children }: {
  href?: string | null;
  className?: string;
  title?: string;
  children: React.ReactNode;
}) {
  if (!isWebUrl(href)) {
    return (
      <span className={className} title={title}>
        {children}
      </span>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn("hover:underline", className)} title={title}>
      <WithoutReferences>
        <BreakAtSeparators>{children}</BreakAtSeparators>
      </WithoutReferences>
    </a>
  );
}

export function TextLink({ href, children }: { href?: string | null; children: React.ReactNode }) {
  return (
    <WebLink href={href} className={cn(isWebUrl(href) && WEB_LINK_CLASS)}>
      {children}
    </WebLink>
  );
}

export function WithoutReferences({ children }: { children: React.ReactNode }) {
  return (
    <References.Provider value={null}>
      <LinkedBadges.Provider value={NO_BADGES}>{children}</LinkedBadges.Provider>
    </References.Provider>
  );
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

    if (piece.endsWith("\\") && ASCII_PUNCTUATION_START.test(pieces[index + 1] || pieces[index + 2] || "") && escapedAtEnd(linked + piece)) {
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

export function Linked({ value }: { value: string }) {
  const links = useReferenceLinks();
  const segmented = React.useContext(Segmented);
  const plain = (part: string) => (segmented ? <BreakAtSeparators full={value}>{part}</BreakAtSeparators> : part);

  if (!links) return <>{plain(value)}</>;

  const parts = value.split(links.pattern);

  return (
    <>
      {parts.map((part, index) => {
        if (index % 2) {
          const [punctuation] = splitPunctuation(parts[index + 1]);
          const anchor = (
            <a href={links.urls.get(part)} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
              <BreakAtSeparators full={part}>{part}</BreakAtSeparators>
            </a>
          );

          return punctuation ? (
            <span key={index} className={GLUE_CLASS}>
              {anchor}
              {plain(punctuation)}
            </span>
          ) : (
            <React.Fragment key={index}>{anchor}</React.Fragment>
          );
        }

        return <React.Fragment key={index}>{plain(index ? splitPunctuation(part)[1] : part)}</React.Fragment>;
      })}
    </>
  );
}

export function Text({ value }: { value: string }) {
  const parts = value.split(CODE_SPAN);

  return (
    <>
      {parts.map((part, index) => {
        if (!(index % 2)) return <Linked key={index} value={index ? splitPunctuation(part)[1] : part} />;

        const code = part.slice(1, -1);
        const [punctuation] = splitPunctuation(parts[index + 1]);
        const chip = (
          <InlineCode value={code}>
            <Linked value={code} />
          </InlineCode>
        );

        return punctuation ? (
          <span key={index} className={GLUE_CLASS}>
            {chip}
            {punctuation}
          </span>
        ) : (
          <React.Fragment key={index}>{chip}</React.Fragment>
        );
      })}
    </>
  );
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

        const anchor = document.createElement("a");

        anchor.href = links.urls.get(part) as string;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.className = LINK_CLASS;
        part.split(PATH_SEPARATOR).filter(Boolean).forEach((piece, offset) => {
          const segment = document.createElement("span");

          if (offset > 0) anchor.append(document.createElement("wbr"));
          segment.dataset.segment = "";
          segment.className = SEGMENT_CLASS;
          segment.textContent = piece;
          anchor.append(segment);
          observeSegment(segment, part);
        });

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
