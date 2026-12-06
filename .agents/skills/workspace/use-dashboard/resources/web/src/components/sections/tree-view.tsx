import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Stack } from "@dashboard/components/layout/stack";
import { NoMatches } from "@dashboard/components/section/no-matches";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { ChevronToggle } from "@dashboard/components/ui/chevron-toggle";
import { ToneDot } from "@dashboard/components/ui/tone-dot";
import { useTreeHash } from "@dashboard/hooks/use-filter-hash";
import { useSectionFilters } from "@dashboard/hooks/use-section-filters";
import { cellValue } from "@dashboard/lib/filters";
import { keyed } from "@dashboard/lib/keys";
import type { TreeNode, TreeSection } from "@dashboard/types";
import { Collapsible, CollapsibleContent } from "@radix-ui/react-collapsible";
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

type TreeFilter = { shown: Set<string>; active: boolean };

type Placed = { node: TreeNode; path: number[] };

const DEFAULT_TREE_OPEN_DEPTH = 1;
const LEAD_LABEL = /^([A-Z][a-z]+(?: [a-z]+)?:)(\s+)/;

const TreeFilterContext = createContext<TreeFilter>({ shown: new Set(), active: false });
const TreeOpenContext = createContext<[Set<string>, (path: string) => void]>([new Set(), () => undefined]);

function LeadLabelText({ value }: { value: string }) {
  const match = LEAD_LABEL.exec(value);

  if (!match) return <Text value={value} />;

  return (
    <>
      <Type as="strong" weight="semibold" tone="strong">
        {match[1]}
      </Type>
      {match[2]}
      <Text value={value.slice(match[0].length)} />
    </>
  );
}

function TreeRow({ node, children, leaf = false }: { node: TreeNode; children?: ReactNode; leaf?: boolean }) {
  return (
    <Type as="div" size={leaf ? "xs" : "sm"} leading={leaf ? "5" : undefined} tone={leaf ? "muted" : "inherit"}>
      <Flex align="start" gap="sm">
        {children}
        {node.tone && (
          <Flex height="5" align="center">
            <ToneDot tone={node.tone} />
          </Flex>
        )}
        <Stack grow>
          <p>
            <Type weight={node.children ? "medium" : undefined} struck={node.struck}>
              {node.url ? (
                <WebLink href={node.url}>
                  <Text value={node.label} />
                </WebLink>
              ) : (
                <Text value={node.label} />
              )}
            </Type>
            {node.meta && (
              <Type size="xs" tabular tone="muted">
                {" "}
                <Text value={node.meta} />
              </Type>
            )}
          </p>
          {node.note && (
            <Type as="p" size="2xs" weight="normal" leading="4" tone="muted">
              <Text value={node.note} />
            </Type>
          )}
          {node.detail && (
            <Type as="p" size="xs" tone="muted">
              <LeadLabelText value={node.detail} />
            </Type>
          )}
        </Stack>
      </Flex>
    </Type>
  );
}

function TreeBranchEntry({ node, nodes, path, openDepth }: { node: TreeNode; nodes: TreeNode[]; path: number[]; openDepth: number }) {
  const [toggled, toggle] = useContext(TreeOpenContext);
  const pathKey = path.join(".");
  const stored = path.length <= openDepth !== toggled.has(pathKey);
  const filter = useContext(TreeFilterContext);
  const [override, setOverride] = useState<{ filter: TreeFilter; open: boolean } | null>(null);
  const open = filter.active ? (override?.filter === filter ? override.open : true) : stored;
  const change = (next: boolean) => {
    if (filter.active) setOverride({ filter, open: next });
    else if (next !== stored) toggle(pathKey);
  };

  return (
    <Collapsible asChild open={open} onOpenChange={change}>
      <li>
        <TreeRow node={node}>
          <ChevronToggle label={`Toggle ${node.label.split("`").join("")}`} />
        </TreeRow>
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <TreeBranch nodes={nodes} path={path} openDepth={openDepth} />
        </CollapsibleContent>
      </li>
    </Collapsible>
  );
}

function TreeEntry({ node, path, openDepth, bullet }: { node: TreeNode; path: number[]; openDepth: number; bullet: boolean }) {
  if (node.children) return <TreeBranchEntry node={node} nodes={node.children} path={path} openDepth={openDepth} />;

  return bullet ? (
    <Type as="li" size="xs" tone="muted" bullet data-leaf="">
      <TreeRow node={node} leaf />
    </Type>
  ) : (
    <li>
      <TreeRow node={node}>
        <Box spacer="icon" />
      </TreeRow>
    </li>
  );
}

function TreeBranch({ nodes, path, openDepth }: { nodes: TreeNode[]; path: number[]; openDepth: number }) {
  const filter = useContext(TreeFilterContext);
  const leaves = path.length > 0 && nodes.every((node) => !node.children);

  return (
    <Stack
      as="ul"
      gap={leaves ? "3xs" : "xs"}
      branch={path.length > 0 ? (leaves ? "leaves" : "nodes") : undefined}
      data-leaves={leaves ? "" : undefined}
    >
      {keyed(nodes, (node) => node.label).map(({ key, item: node, position }) =>
        filter.active && !filter.shown.has([...path, position].join(".")) ? null : (
          <TreeEntry key={key} node={node} path={[...path, position]} openDepth={openDepth} bullet={leaves} />
        ),
      )}
    </Stack>
  );
}

function flattenTree(nodes: TreeNode[], path: number[] = []): Placed[] {
  return nodes.flatMap((node, index) => [{ node, path: [...path, index] }, ...flattenTree(node.children ?? [], [...path, index])]);
}

function listedItems(flat: Placed[]): number[] {
  const faceted = flat.some(({ node }) => node.facets && Object.keys(node.facets).length);
  const keys = flat.map(({ path }) => path.join("."));
  const owner = new Map<string, number>();

  return flat.map(({ node, path }, index) => {
    const inherited = path
      .slice(0, -1)
      .map((_, depth) => owner.get(path.slice(0, depth + 1).join(".")))
      .find((item) => item !== undefined);

    if (inherited !== undefined) return inherited;

    const listed = faceted ? Boolean(node.facets && Object.keys(node.facets).length) : !node.children?.length;

    if (!listed) return -1;

    owner.set(keys[index], index);

    return index;
  });
}

export function TreeView({ section }: { section: TreeSection }) {
  const flat = useMemo(() => flattenTree(section.items), [section]);
  const cells = useMemo(() => {
    const names = [...new Set(flat.flatMap(({ node }) => Object.keys(node.facets ?? {})))];

    return Object.fromEntries(names.map((name) => [name, flat.map(({ node }) => node.facets?.[name] ?? "—")]));
  }, [flat]);
  const texts = useMemo(
    () =>
      flat.map(({ node }) =>
        [node.label, node.note, node.meta, node.detail]
          .filter(Boolean)
          .map((text) => cellValue(text ?? ""))
          .join(" "),
      ),
    [flat],
  );
  const items = useMemo(() => listedItems(flat), [flat]);
  const { bar, active, visible } = useSectionFilters(section.title, cells, section.filters, texts, items);
  const listed = useMemo(() => [...new Set(items.filter((item) => item >= 0))], [items]);
  const matched = useMemo(() => new Set(visible.map((index) => items[index]).filter((item) => item >= 0)), [items, visible]);
  const filter = useMemo<TreeFilter>(() => {
    const shown = new Set<string>();

    for (const index of visible) {
      const path = flat[index].path;

      for (let depth = 1; depth <= path.length; depth += 1) shown.add(path.slice(0, depth).join("."));
    }

    return { shown, active };
  }, [active, flat, visible]);
  const opened = useTreeHash(section.title);

  return (
    <SectionCard title={section.title} count={active ? matched.size : listed.length} total={active ? listed.length : undefined}>
      <Stack gap="lg">
        {bar}
        {active && visible.length === 0 && <NoMatches />}
        <TreeFilterContext.Provider value={filter}>
          <TreeOpenContext.Provider value={opened}>
            <TreeBranch
              nodes={section.items}
              path={[]}
              openDepth={section.open_all ? Number.POSITIVE_INFINITY : (section.open_depth ?? DEFAULT_TREE_OPEN_DEPTH)}
            />
          </TreeOpenContext.Provider>
        </TreeFilterContext.Provider>
      </Stack>
    </SectionCard>
  );
}
