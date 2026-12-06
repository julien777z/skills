import { Box } from "@dashboard/components/layout/box";
import { Stack } from "@dashboard/components/layout/stack";
import { ScrollTable } from "@dashboard/components/table/scroll-table";
import { TableCell } from "@dashboard/components/table/table-cell";
import { TableRow } from "@dashboard/components/table/table-row";
import { InlineCode } from "@dashboard/components/text/inline-code";
import { Linked } from "@dashboard/components/text/linked";
import { Type, type TypeProps } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { CodeBlock } from "@dashboard/components/ui/code-block";
import { TaskCheck } from "@dashboard/components/ui/task-check";
import { BlockAttributesContext } from "@dashboard/lib/markdown";
import { type ReferenceLinks, References } from "@dashboard/lib/references";
import { Children, createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

type HastNode = { type: string; tagName?: string; value?: string; properties?: object; children?: HastNode[] };

type SourceSpan = { position?: { start: { line: number }; end: { line: number } } };

type BlockProps = { node?: SourceSpan; children?: ReactNode };

const HEADINGS: Pick<TypeProps, "size" | "weight" | "tone" | "tracking">[] = [
  { size: "lg", weight: "semibold" },
  { size: "base", weight: "semibold" },
  { size: "sm", weight: "semibold" },
  { size: "sm", weight: "medium" },
  { size: "sm", weight: "medium", tone: "muted" },
  { size: "xs", weight: "medium", tone: "muted", tracking: "wide" },
];

const InHead = createContext(false);

function useBlockAttributes(node?: SourceSpan) {
  const attributes = useContext(BlockAttributesContext);
  const position = node?.position;

  return attributes && position ? attributes({ start: position.start.line, end: position.end.line }) : undefined;
}

function Heading({ node, children }: BlockProps & { node?: SourceSpan & { tagName?: string } }) {
  const blockAttributes = useBlockAttributes(node);
  const level = Number(node?.tagName?.slice(1) ?? 2);

  return (
    <Type as={`h${Math.max(level, 2)}` as "h2" | "h3" | "h4" | "h5" | "h6"} heading {...HEADINGS[level - 1]} {...blockAttributes}>
      {children}
    </Type>
  );
}

function Paragraph({ node, children }: BlockProps) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <Type as="p" leading="6" {...blockAttributes}>
      {children}
    </Type>
  );
}

function ListItem({ node, children }: BlockProps) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <Type as="li" leading="6" {...blockAttributes}>
      {children}
    </Type>
  );
}

function Row({ node, children }: BlockProps) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <TableRow kind={useContext(InHead) ? "head" : "body"} {...blockAttributes}>
      {children}
    </TableRow>
  );
}

function Quote({ node, children }: BlockProps) {
  const blockAttributes = useBlockAttributes(node);

  return (
    <Box as="blockquote" border="left" paddingLeft="md" {...blockAttributes}>
      <Type as="div" tone="muted">
        <Stack gap="sm">{children}</Stack>
      </Type>
    </Box>
  );
}

function Code({ node, children }: BlockProps) {
  const blockAttributes = useBlockAttributes(node);
  const code = Children.toArray(children)[0] as ReactElement<{ className?: string; children?: ReactNode }>;
  const language = /language-(\S+)/.exec(code?.props?.className ?? "")?.[1];

  return (
    <div {...blockAttributes}>
      <CodeBlock language={language}>
        <code>
          <Linked value={String(code?.props?.children ?? "").replace(/\n$/, "")} />
        </code>
      </CodeBlock>
    </div>
  );
}

const COMPONENTS: Components = {
  h1: Heading,
  h2: Heading,
  h3: Heading,
  h4: Heading,
  h5: Heading,
  h6: Heading,
  p: Paragraph,
  a: ({ href, children }) => <WebLink href={href}>{children}</WebLink>,
  img: ({ src, alt }) => (
    <WebLink href={typeof src === "string" ? src : undefined}>
      <Linked value={alt || (typeof src === "string" ? src : "")} />
    </WebLink>
  ),
  ul: ({ className, children }) =>
    className?.includes("contains-task-list") ? (
      <Stack as="ul" marker="none" indent="sm" gap="2xs">
        {children}
      </Stack>
    ) : (
      <Stack as="ul" marker="disc" indent="lg" gap="2xs">
        {children}
      </Stack>
    ),
  ol: ({ children, start }) => (
    <Stack as="ol" start={start} marker="decimal" indent="lg" gap="2xs">
      {children}
    </Stack>
  ),
  li: ListItem,
  input: ({ checked }) => <TaskCheck checked={Boolean(checked)} />,
  blockquote: Quote,
  hr: () => <hr />,
  table: ({ children }) => <ScrollTable>{children}</ScrollTable>,
  thead: ({ children }) => (
    <thead>
      <InHead.Provider value>{children}</InHead.Provider>
    </thead>
  ),
  tr: Row,
  th: ({ children }) => <TableCell kind="head-bottom">{children}</TableCell>,
  td: ({ children }) => <TableCell kind="roomy">{children}</TableCell>,
  pre: Code,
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

    return (child.value ?? "")
      .split(links.pattern)
      .map((part, index) =>
        index % 2
          ? { type: "element", tagName: "a", properties: { href: links.urls.get(part) }, children: [{ type: "text", value: part }] }
          : { type: "text", value: part },
      );
  });
}

export function MarkdownBody({ text }: { text: string }) {
  const links = useContext(References);
  const rehypePlugins = useMemo(() => (links ? [() => (tree: HastNode) => linkTextNodes(tree, links)] : []), [links]);

  return (
    <Type as="div" size="sm">
      <Stack gap="lg">
        <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={rehypePlugins} components={COMPONENTS}>
          {text}
        </Markdown>
      </Stack>
    </Type>
  );
}
