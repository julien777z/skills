import * as React from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { Fold } from "@dashboard/components/fold";
import { SectionCard } from "@dashboard/components/section-card";
import { SegmentedTabs } from "@dashboard/components/segmented-tabs";
import { InlineCode, Linked, ScrollTable, TextLink, useReferenceLinks, type ReferenceLinks } from "@dashboard/components/text";
import { useStoredState } from "@dashboard/hooks/use-stored-state";
import { SectionScope } from "@dashboard/lib/storage";
import { cn } from "@dashboard/lib/utils";
import type { MarkdownSection } from "@dashboard/types";

type HastNode = { type: string; tagName?: string; value?: string; properties?: object; children?: HastNode[] };

const HEADING_CLASSES = [
  "text-lg font-semibold",
  "text-base font-semibold",
  "text-sm font-semibold",
  "text-sm font-medium",
  "text-sm font-medium text-muted-foreground",
  "text-xs font-medium uppercase tracking-wide text-muted-foreground",
];

type SourceSpan = { position?: { start: { line: number }; end: { line: number } } };

export type SourceLines = { start: number; end: number };

export type BlockAttributes = (lines: SourceLines) => Record<`data-${string}`, string> | undefined;

const BlockAttributesContext = React.createContext<BlockAttributes | null>(null);

export function MarkdownBlockAttributes({ attributes, children }: { attributes: BlockAttributes; children: React.ReactNode }) {
  return <BlockAttributesContext.Provider value={attributes}>{children}</BlockAttributesContext.Provider>;
}

function useBlockAttributes(node?: SourceSpan) {
  const attributes = React.useContext(BlockAttributesContext);
  const position = node?.position;

  return attributes && position ? attributes({ start: position.start.line, end: position.end.line }) : undefined;
}

function heading(level: number) {
  return function Heading({ node, children }: { node?: SourceSpan; children?: React.ReactNode }) {
    const blockAttributes = useBlockAttributes(node);
    const Tag = `h${Math.max(level, 2)}` as "h2" | "h3" | "h4" | "h5" | "h6";

    return (
      <Tag {...blockAttributes} className={cn("mt-5 first:mt-0", HEADING_CLASSES[level - 1])}>
        {children}
      </Tag>
    );
  };
}

function Paragraph({ node, children }: { node?: SourceSpan; children?: React.ReactNode }) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <p {...blockAttributes} className="leading-6">
      {children}
    </p>
  );
}

function ListItem({ node, children }: { node?: SourceSpan; children?: React.ReactNode }) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <li {...blockAttributes} className="leading-6">
      {children}
    </li>
  );
}

function TableRow({ node, children }: { node?: SourceSpan; children?: React.ReactNode }) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <tr {...blockAttributes} className="border-b last:border-0">
      {children}
    </tr>
  );
}

function Quote({ node, children }: { node?: SourceSpan; children?: React.ReactNode }) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <blockquote
      {...blockAttributes}
      className="space-y-2 border-l-2 pl-3 text-muted-foreground"
    >
      {children}
    </blockquote>
  );
}

const COMPONENTS: Components = {
  h1: heading(1),
  h2: heading(2),
  h3: heading(3),
  h4: heading(4),
  h5: heading(5),
  h6: heading(6),
  p: Paragraph,
  a: ({ href, children }) => <TextLink href={href}>{children}</TextLink>,
  img: ({ src, alt }) => (
    <TextLink href={typeof src === "string" ? src : undefined}>
      <Linked value={alt || (typeof src === "string" ? src : "")} />
    </TextLink>
  ),
  ul: ({ className, children }) => (
    <ul className={cn("space-y-1 pl-5", className?.includes("contains-task-list") ? "list-none pl-1" : "list-disc")}>
      {children}
    </ul>
  ),
  ol: ({ children, start }) => (
    <ol start={start} className="list-decimal space-y-1 pl-5">
      {children}
    </ol>
  ),
  li: ListItem,
  input: ({ checked }) => (
    <input type="checkbox" checked={Boolean(checked)} disabled readOnly className="mr-2 align-middle" />
  ),
  blockquote: Quote,
  hr: () => <hr className="border-border" />,
  table: ({ children }) => <ScrollTable>{children}</ScrollTable>,
  thead: ({ children }) => <thead className="border-b text-left text-muted-foreground">{children}</thead>,
  tr: TableRow,
  th: ({ children }) => <th className="px-3 pb-2 align-bottom font-medium">{children}</th>,
  td: ({ children }) => <td className="px-3 py-3 align-top">{children}</td>,
  pre: function CodeBlock({ node, children }) {
    const blockAttributes = useBlockAttributes(node);
    const code = React.Children.toArray(children)[0] as React.ReactElement<{ className?: string; children?: React.ReactNode }>;
    const language = /language-(\S+)/.exec(code?.props?.className ?? "")?.[1];

    return (
      <div {...blockAttributes} className="overflow-hidden rounded-lg border bg-muted/40">
        {language && (
          <div className="border-b px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            {language}
          </div>
        )}
        <pre data-keep-scroll className="overflow-x-auto px-3 py-2 font-mono text-[12.5px] leading-5">
          <code>
            <Linked value={String(code?.props?.children ?? "").replace(/\n$/, "")} />
          </code>
        </pre>
      </div>
    );
  },
  code: ({ children }) => {
    const value = typeof children === "string" ? children : "";

    return (
      <InlineCode value={value}>
        <Linked value={value} />
      </InlineCode>
    );
  },
};

function linkTextNodes(node: HastNode, links: NonNullable<ReferenceLinks>) {
  if (!node.children || node.tagName === "a" || node.tagName === "code") return;

  node.children = node.children.flatMap((child): HastNode[] => {
    if (child.type !== "text") {
      linkTextNodes(child, links);

      return [child];
    }

    return (child.value ?? "").split(links.pattern).map((part, index) =>
      index % 2
        ? { type: "element", tagName: "a", properties: { href: links.urls.get(part) }, children: [{ type: "text", value: part }] }
        : { type: "text", value: part },
    );
  });
}

export function MarkdownBody({ text }: { text: string }) {
  const links = useReferenceLinks();
  const rehypePlugins = React.useMemo(
    () => (links ? [() => (tree: HastNode) => linkTextNodes(tree, links)] : []),
    [links],
  );

  return (
    <div className="space-y-3 text-sm">
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={rehypePlugins} components={COMPONENTS}>
        {text}
      </Markdown>
    </div>
  );
}

type MarkdownMode = "markdown" | "preview";

const MARKDOWN_MODES: { key: MarkdownMode; label: string }[] = [
  { key: "preview", label: "Preview" },
  { key: "markdown", label: "Markdown" },
];

function MarkdownSource({ text, storageKey }: { text: string; storageKey: string }) {
  const [mode, setMode] = useStoredState<MarkdownMode>("sessionStorage", storageKey, "preview");

  return (
    <div className="space-y-3">
      <SegmentedTabs tabs={MARKDOWN_MODES} active={mode} onSelect={setMode} />
      {mode === "markdown" ? (
        <pre
          data-keep-scroll
          className="overflow-x-auto whitespace-pre-wrap rounded-lg border bg-muted/40 px-3 py-2 font-mono text-[12.5px] leading-5 [overflow-wrap:anywhere]"
        >
          {text}
        </pre>
      ) : (
        <MarkdownBody text={text} />
      )}
    </div>
  );
}

function MarkdownDocument({ text, storageKey, source }: { text: string; storageKey: string; source?: boolean }) {
  return source ? <MarkdownSource text={text} storageKey={storageKey} /> : <MarkdownBody text={text} />;
}

export function MarkdownView({ section }: { section: MarkdownSection }) {
  const scope = React.useContext(SectionScope);

  return (
    <SectionCard title={section.title}>
      <div className="space-y-3">
        {section.text && (
          <MarkdownDocument
            text={section.text}
            source={section.source}
            storageKey={`markdown:${scope}:${section.title}`}
          />
        )}
        {section.folds?.map((fold, index) => (
          <Fold
            key={index}
            storageKey={`fold:${scope}:${section.title}:${index}`}
            className="rounded-lg border"
            triggerClassName="px-3 py-2"
            title={fold.title}
          >
            <div className="border-t px-3 py-3">
              <MarkdownDocument
                text={fold.text}
                source={section.source}
                storageKey={`markdown:${scope}:${section.title}:${index}`}
              />
            </div>
          </Fold>
        ))}
      </div>
    </SectionCard>
  );
}
