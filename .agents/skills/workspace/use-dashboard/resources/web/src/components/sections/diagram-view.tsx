import { Box } from "@dashboard/components/layout/box";
import { Flex } from "@dashboard/components/layout/flex";
import { Grid } from "@dashboard/components/layout/grid";
import { Stack } from "@dashboard/components/layout/stack";
import { Pill } from "@dashboard/components/pill/pill";
import { SectionCard } from "@dashboard/components/section/section-card";
import { Text } from "@dashboard/components/text/text";
import { Type } from "@dashboard/components/text/type";
import { WebLink } from "@dashboard/components/text/web-link";
import { LegendSwatch } from "@dashboard/components/ui/legend-swatch";
import { StepNumber } from "@dashboard/components/ui/step-number";
import { useDiagramFrames } from "@dashboard/hooks/use-diagram-frames";
import type { DiagramFrame } from "@dashboard/lib/extensions";
import { keyed } from "@dashboard/lib/keys";
import { isWebUrl } from "@dashboard/lib/links";
import { linkReferencesIn, References } from "@dashboard/lib/references";
import { CHANGE_TONES, type ChangeState, TONES } from "@dashboard/lib/tones";
import { cn } from "@dashboard/lib/utils";
import type { DiagramSection, Label } from "@dashboard/types";
import { useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

type Mermaid = {
  initialize(config: object): void;
  render(id: string, source: string): Promise<{ svg: string }>;
};

type Direction = "LR" | "TB";

type ColorName = "panel" | "background" | "foreground" | "muted-foreground" | "border" | "success" | "info" | "link" | "destructive";

type Palette = Record<ColorName, string> & { font: string };

type Drawing = { svg: SVGSVGElement; width: number; scale: number };

type ChangeStyle = { label: string; width: string; dashed?: boolean };

// Held on 11.x: Mermaid 12.4.1 ignores the flowchart settings below and drops edge-label backgrounds,
// so the layout check reports edges running under their labels.
const MERMAID_SCRIPT = {
  src: "https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js",
  integrity: "sha384-EOXBFmc3gx5mb+vn0vPvvGqACToJD24hhacX5Yx+8NUUQrHIle/Qi5Bg9o3zKwW2",
};
const COLOR_NAMES: ColorName[] = [
  "panel",
  "background",
  "foreground",
  "muted-foreground",
  "border",
  "success",
  "info",
  "link",
  "destructive",
];
const FIGURE_CLASS = cn(
  "grid min-h-[120px] content-start justify-items-center overflow-x-auto",
  "[&_svg]:h-auto [&_svg]:justify-self-center-safe [&_.cluster-label_foreignObject]:overflow-visible",
  "[&_.cluster-label_div]:w-max! [&_.cluster-label_div]:max-w-none! [&_.cluster-label_div]:whitespace-nowrap!",
  "[&_.cluster-label_div]:ml-[50%] [&_.cluster-label_div]:transform-[translateX(-50%)]",
);
const MIN_DIAGRAM_SCALE = 0.65;
const FIT_RATIO = 1.25;
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const NODE_DOM_ID = /(?:^|-)flowchart-(n\d+)-\d+$/;
const SPLIT_RATIO = 0.6;
const RANK_SPACING: Record<Direction, string> = {
  LR: "---\nconfig:\n  flowchart:\n    rankSpacing: 36\n---",
  TB: "---\nconfig:\n  flowchart:\n    rankSpacing: 60\n---",
};
const CHANGE_STYLES: Record<ChangeState, ChangeStyle> = {
  added: { label: "Added", width: "2px" },
  changed: { label: "Changed", width: "2px" },
  removed: { label: "Removed", width: "1.5px", dashed: true },
  unchanged: { label: "Unchanged", width: "1.5px" },
};
const STATES = Object.keys(CHANGE_STYLES) as ChangeState[];

function stateColor(state: ChangeState, alpha?: number): string {
  const color = `var(--${TONES[CHANGE_TONES[state]].color})`;

  return alpha === undefined ? `hsl(${color})` : `hsl(${color} / ${alpha})`;
}

function pillElement(badge: Label): HTMLElement {
  const host = document.createElement("span");

  document.body.append(host);

  const root = createRoot(host);

  flushSync(() => root.render(<Pill pill={badge} />));

  const rendered = host.firstElementChild as HTMLElement;
  const pill = rendered.cloneNode(true) as HTMLElement;

  pill.style.setProperty("color", getComputedStyle(rendered).color, "important");
  root.unmount();
  host.remove();

  return pill;
}

let mermaidReady: Promise<{ mermaid: Mermaid; palette: Palette }> | null = null;
let diagramCount = 0;

function hslToHex(value: string): string {
  const [hue, saturation, lightness] = value.trim().split(/\s+/).map(parseFloat);
  const s = saturation / 100;
  const l = lightness / 100;
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    const level = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));

    return Math.round(level * 255)
      .toString(16)
      .padStart(2, "0");
  };

  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const colors = Object.fromEntries(COLOR_NAMES.map((name) => [name, hslToHex(styles.getPropertyValue(`--${name}`))])) as Record<
    ColorName,
    string
  >;

  return { ...colors, font: getComputedStyle(document.body).fontFamily };
}

function loadMermaid(): Promise<{ mermaid: Mermaid; palette: Palette }> {
  if (!mermaidReady) {
    mermaidReady = new Promise<Mermaid>((resolve, reject) => {
      const script = document.createElement("script");

      script.src = MERMAID_SCRIPT.src;
      script.integrity = MERMAID_SCRIPT.integrity;
      script.crossOrigin = "anonymous";
      script.onload = () => resolve((window as unknown as { mermaid: Mermaid }).mermaid);
      script.onerror = () => reject(new Error("Mermaid did not load"));
      document.head.append(script);
    }).then((mermaid) => {
      const palette = readPalette();

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: palette.font,
        flowchart: { curve: "basis", padding: 10, nodeSpacing: 28, wrappingWidth: 400 },
        themeVariables: {
          fontSize: "14px",
          primaryColor: palette.panel,
          primaryTextColor: palette.foreground,
          primaryBorderColor: palette.border,
          lineColor: palette["muted-foreground"],
          clusterBkg: palette.background,
          clusterBorder: palette.border,
          titleColor: palette["muted-foreground"],
          edgeLabelBackground: palette.panel,
        },
      });

      return { mermaid, palette };
    });
  }

  return mermaidReady;
}

function mermaidString(value: string): string {
  return value.replace(/`/g, "").replace(/[&<>"#%]/g, (character) => `#${character.charCodeAt(0)};`);
}

function strokeStyle(style: ChangeStyle): string {
  return `stroke-width:${style.width}${style.dashed ? ",stroke-dasharray:5 4" : ""}`;
}

function paintStates(svg: SVGSVGElement, section: DiagramSection) {
  const states = new Map<string, ChangeState>(section.nodes.map((node, index) => [`n${index}`, node.change ?? "unchanged"]));
  const badges = new Map(section.nodes.map((node, index) => [`n${index}`, node.badge]));

  svg.querySelectorAll<SVGGElement>("g.node").forEach((group) => {
    const id = NODE_DOM_ID.exec(group.id)?.[1] ?? "";
    const state = states.get(id);
    const badge = badges.get(id);
    const slot = group.querySelector<HTMLElement>("i");

    if (badge && slot) slot.replaceWith(pillElement(badge));

    if (!state) return;

    group.dataset.state = state;
    group.querySelectorAll<SVGElement>("rect, polygon, circle, ellipse, path").forEach((shape) => {
      shape.style.setProperty("stroke", stateColor(state), "important");
      shape.style.setProperty("fill", state === "unchanged" ? "hsl(var(--panel))" : stateColor(state, 0.1), "important");
    });
  });

  const links = [...svg.querySelectorAll<SVGPathElement>(".flowchart-link")];

  section.edges.forEach((edge, index) => {
    const link = links[index];

    if (!link || !edge.change) return;

    link.dataset.state = edge.change;
    link.style.setProperty("stroke", stateColor(edge.change), "important");
  });
}

function flowchartSource(section: DiagramSection, frames: DiagramFrame[], direction: Direction, palette: Palette): string {
  const ids = new Map(section.nodes.map((node, index) => [node.id, `n${index}`]));
  const lines = [RANK_SPACING[direction], `flowchart ${direction}`];
  const nodeLine = (node: DiagramSection["nodes"][number]) => {
    const badge = node.badge ? `<br/><i>${mermaidString(node.badge.label)}</i>` : "";
    const text = `<b>${mermaidString(node.label)}</b>${badge}${node.detail ? `<br/><small>${mermaidString(node.detail)}</small>` : ""}`;

    return `${ids.get(node.id)}["${text}"]:::${node.change ?? "unchanged"}`;
  };

  const framed = new Set(frames.flatMap((frame) => frame.nodes));

  for (const node of section.nodes.filter((entry) => !framed.has(entry.id))) lines.push(nodeLine(node));

  frames.forEach((frame, index) => {
    const members = new Set(frame.nodes);

    lines.push(`subgraph frame${index}["${mermaidString(frame.title)}"]`);
    for (const node of section.nodes.filter((entry) => members.has(entry.id))) lines.push(`  ${nodeLine(node)}`);
    lines.push("end");
  });

  section.edges.forEach((edge) => {
    const label = [edge.step, edge.label].filter(Boolean).join(" · ");

    lines.push(`${ids.get(edge.from)} --> ${label ? `|"${mermaidString(label)}"| ` : ""}${ids.get(edge.to)}`);
  });

  section.edges.forEach((edge, index) => {
    if (edge.change) lines.push(`linkStyle ${index} ${strokeStyle(CHANGE_STYLES[edge.change])}`);
  });

  STATES.forEach((state) => {
    lines.push(`classDef ${state} fill:${palette.panel},color:${palette.foreground},${strokeStyle(CHANGE_STYLES[state])}`);
  });

  return lines.join("\n");
}

function linkNodes(svg: SVGSVGElement, section: DiagramSection, palette: Palette) {
  const urls = new Map(section.nodes.map((node, index) => [`n${index}`, node.url]));

  svg.querySelectorAll<SVGGElement>("g.node").forEach((group) => {
    const url = urls.get(NODE_DOM_ID.exec(group.id)?.[1] ?? "");

    if (!isWebUrl(url)) return;

    const anchor = document.createElementNS(SVG_NAMESPACE, "a");

    anchor.setAttribute("href", url);
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener noreferrer");
    anchor.style.cursor = "pointer";
    group.replaceWith(anchor);
    anchor.append(group);
    const bold = group.querySelectorAll<HTMLElement>(".nodeLabel b");

    (bold.length ? bold : group.querySelectorAll<HTMLElement>(".nodeLabel")).forEach((label) => {
      label.style.color = palette.link;
      label.style.textDecoration = "underline";
    });
  });
}

function pickDrawing(results: { svg: string }[], available: number): Drawing {
  const drawings = results.map((result) => {
    const holder = document.createElement("div");

    holder.innerHTML = result.svg;

    const svg = holder.querySelector("svg") as SVGSVGElement;
    const width = svg.viewBox.baseVal.width;

    return { svg, width, scale: Math.min(1, available / width) };
  });
  const [preferred, fallback] = drawings;

  return preferred.scale >= MIN_DIAGRAM_SCALE || preferred.scale >= fallback.scale ? preferred : fallback;
}

function Legend({ section }: { section: DiagramSection }) {
  const used = new Set<ChangeState>([
    ...section.nodes.map((node) => node.change ?? ("unchanged" as const)),
    ...section.edges.flatMap((edge) => (edge.change ? [edge.change] : [])),
  ]);
  const shown = STATES.filter((state) => used.has(state));

  if (!shown.some((state) => state !== "unchanged")) return null;

  return (
    <Flex wrap gap="xl" rowGap="xs">
      {shown.map((state) => (
        <Flex key={state} as="span" inline align="center" gap="xs">
          <LegendSwatch
            state={state}
            tone={CHANGE_TONES[state]}
            dashed={Boolean(CHANGE_STYLES[state].dashed)}
            background={state === "unchanged" ? undefined : stateColor(state, 0.1)}
          />
          <Type size="xs" tone="muted" nowrap>
            {CHANGE_STYLES[state].label}
          </Type>
        </Flex>
      ))}
    </Flex>
  );
}

function NodeName({ node }: { node?: DiagramSection["nodes"][number] }) {
  return (
    <WebLink href={node?.url}>
      <Text value={node?.label ?? ""} />
    </WebLink>
  );
}

function drawnWidth(width: number, available: number): number {
  if (width <= available) return width;

  const legible = width * MIN_DIAGRAM_SCALE;

  return legible <= available * FIT_RATIO ? available : legible;
}

export function DiagramView({ section }: { section: DiagramSection }) {
  const figure = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const links = useContext(References);
  const frames = useDiagramFrames(section);
  const [state, setState] = useState<"loading" | "drawn" | "failed">("loading");
  const [split, setSplit] = useState(false);
  const nodes = new Map(section.nodes.map((node) => [node.id, node]));
  const connected = new Set(section.edges.flatMap((edge) => [edge.from, edge.to]));

  useEffect(() => {
    let canceled = false;
    let resize: ResizeObserver | null = null;
    const id = `dashboard-diagram-${diagramCount++}`;

    loadMermaid()
      .then(({ mermaid, palette }) =>
        Promise.all(
          (["LR", "TB"] as Direction[]).map((direction) =>
            mermaid.render(`${id}-${direction}`, flowchartSource(section, frames, direction, palette)),
          ),
        ).then((results) => ({ results, palette })),
      )
      .then(({ results, palette }) => {
        if (canceled || !figure.current || !canvas.current) return;

        const host = figure.current;
        const available = host.clientWidth;
        const drawing = pickDrawing(results, available);
        const size = (room: number) => {
          if (!room) return;

          drawing.svg.style.width = `${Math.round(drawnWidth(drawing.width, room))}px`;
          host.scrollLeft = (host.scrollWidth - host.clientWidth) / 2;
        };

        drawing.svg.style.maxWidth = "none";
        linkNodes(drawing.svg, section, palette);
        paintStates(drawing.svg, section);
        canvas.current.replaceChildren(drawing.svg);
        size(available);
        resize = new ResizeObserver(() => size(host.clientWidth));
        resize.observe(host);
        linkReferencesIn(canvas.current, links);
        canvas.current.querySelectorAll<HTMLElement>(".nodeLabel a, .nodeLabel a *").forEach((anchor) => {
          anchor.style.setProperty("color", palette.link, "important");
        });
        setState("drawn");
        setSplit(Boolean(section.steps) && available > 0 && drawnWidth(drawing.width, available) < available * SPLIT_RATIO);
      })
      .catch((error: unknown) => {
        if (canceled) return;

        console.error(error);
        setState("failed");
      });

    return () => {
      canceled = true;
      resize?.disconnect();
    };
  }, [section, frames, links]);

  return (
    <SectionCard title={section.title}>
      <Grid columns={split ? "split" : "one"} gap="2xl">
        <Stack gap="lg">
          <div ref={figure} data-diagram={state} className={FIGURE_CLASS}>
            <div ref={canvas} />
            {state !== "drawn" && (
              <Type as="div" size="sm">
                <Stack gap="sm">
                  {state === "failed" && (
                    <Type as="p" tone="muted">
                      The diagram could not be drawn, so its connections and unconnected parts are listed instead.
                    </Type>
                  )}
                  <Stack as="ul" marker="disc" indent="lg" gap="2xs">
                    {keyed(section.edges, (edge) => `${edge.from} ${edge.to} ${edge.label ?? ""}`).map(({ key, item: edge }) => (
                      <Type key={key} as="li" tone="muted">
                        <NodeName node={nodes.get(edge.from)} /> → <NodeName node={nodes.get(edge.to)} />
                        {edge.label && <Text value={`: ${edge.label}`} />}
                      </Type>
                    ))}
                    {section.nodes
                      .filter((node) => !connected.has(node.id))
                      .map((node) => (
                        <Type key={`node:${node.id}`} as="li" tone="muted">
                          <NodeName node={node} />
                        </Type>
                      ))}
                  </Stack>
                </Stack>
              </Type>
            )}
          </div>
          <Legend section={section} />
          {frames.length > 0 && (
            <Type as="div" size="xs">
              <Flex wrap gap="xl" rowGap="xs">
                {keyed(frames, (frame) => frame.title).map(({ key, item: frame }) => (
                  <WebLink key={key} href={frame.url}>
                    {frame.title}
                  </WebLink>
                ))}
              </Flex>
            </Type>
          )}
        </Stack>
        {section.steps && (
          <Box divider={split ? "top-then-left" : "top"}>
            <Type as="div" size="sm">
              <Grid as="ol" columns={split ? "steps-split" : "steps"} gapX="3xl" gapY="lg">
                {keyed(section.steps, (step) => step).map(({ key, item: step, position }) => (
                  <Flex key={key} as="li" gap="md">
                    <StepNumber number={position + 1} />
                    <Type tone="muted" shrinkable>
                      <Text value={step} />
                    </Type>
                  </Flex>
                ))}
              </Grid>
            </Type>
          </Box>
        )}
      </Grid>
    </SectionCard>
  );
}
