import type { ReactNode } from "react";

export type Tone =
  | "good"
  | "warning"
  | "critical"
  | "accent"
  | "done"
  | "neutral"
  | "sky"
  | "fuchsia"
  | "cyan"
  | "teal"
  | "lime"
  | "yellow"
  | "brown"
  | "olive"
  | "indigo"
  | "plum"
  | "forest"
  | "violet"
  | "magenta"
  | "tan"
  | "slate";

export type Change = "added" | "changed" | "removed";

export type Label = { label: string; tone?: Tone };

export type Reference = { text: string; url: string };

export interface Heading {
  title: string;
  url?: string;
  notice?: Label;
  subtitle?: string;
}

export type Metric = { label: string; value: string; detail?: string; tone?: Tone };

export type Segment = { label: string; tone?: Tone; weight?: number };

export type Progress = { value: number; label: string; detail?: string; segments?: Segment[] };

export type BoardCard = { title: string; detail?: string; meta?: string; tag?: string; url?: string };

export type BoardSection = {
  type: "board";
  title: string;
  columns: { title: string; tone?: Tone; page_size?: number; items: BoardCard[] }[];
};

export type LabeledLink = Reference & { label?: string | null };

export type CopyText = { label: string; text: string };

export type Question = {
  question: string;
  status: "open" | "answered" | "settled";
  context?: string | string[];
  options?: string[];
  recommendation?: string;
  answer?: string;
  meta?: string;
  links?: LabeledLink[];
  copy?: CopyText;
};

export type QuestionsSection = { type: "questions"; title: string; page_size?: number; items: Question[] };

export type Finding = {
  title: string;
  tone?: Tone;
  meta?: string;
  context?: string;
  links?: LabeledLink[];
  copy?: CopyText;
};

export type FindingsSection = { type: "findings"; title: string; items: Finding[] };

export interface LinkItem {
  label: string;
  url: string;
  detail?: string;
  status?: string;
  tone?: Tone;
  items?: string[];
}

export type LinksSection = { type: "links"; title: string; items: LinkItem[] };

export type TableSection = {
  type: "table";
  title: string;
  columns: string[];
  rows: string[][];
  details?: (Section | null)[];
  decisions?: boolean;
  open_rows?: number[];
  page_size?: number;
  filters?: FilterSpec[] | false;
  implies?: Record<string, Record<string, string>>;
};

export type FilterSpec = { field: string; kind?: "values" | "range"; values?: string[] };

export type NotesSection = { type: "notes"; title: string; items: string[] };

export type ImageSection = { type: "image"; title: string; src: string; alt: string; caption?: string };

export type ChangeItem = { name: string; change?: Change; pill?: Label; detail?: string; badge?: Label };

export type ChangesSection = { type: "changes"; title: string; items: ChangeItem[] };

export type OutlineItem = { title: string; detail: string; tone?: Tone };

export type OutlineSection = {
  type: "outline";
  title: string;
  groups: { title: string; items: OutlineItem[] }[];
};

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  url?: string;
  change?: Change;
  badge?: Label;
}

export type DiagramEdge = { from: string; to: string; label?: string; step?: number; change?: Change };

export interface DiagramSection {
  type: "diagram";
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  steps?: string[];
}

export type DiffLine = { marker: "..." } | { marker: "+" | "-" | " "; number?: number; text: string };

export type DiffItem = {
  title?: string;
  markdown?: boolean;
  url?: string;
  tag?: Label;
  caption?: string;
  lines: DiffLine[];
  detail?: string;
  copy?: CopyText;
};

export type DiffSection = { type: "diff"; title: string; tone?: Tone; items: DiffItem[] };

export type MarkdownFold = { title: string; text: string };

export type MarkdownSection = {
  type: "markdown";
  title: string;
  text?: string;
  source?: boolean;
  folds?: MarkdownFold[];
};

export type TreeNode = {
  label: string;
  note?: string;
  struck?: boolean;
  url?: string;
  detail?: string;
  meta?: string;
  tone?: Tone;
  facets?: Record<string, string | string[]>;
  children?: TreeNode[];
};

export type TreeSection = {
  type: "tree";
  title: string;
  items: TreeNode[];
  open_depth?: number;
  open_all?: boolean;
  filters?: FilterSpec[] | false;
};

export type TimelineBar = { start: string; end: string; tone?: Tone; label?: string };
export type TimelineLane = { label: string; tag?: string; tone?: Tone; details?: Section; bars: TimelineBar[] };
export type TimelineGap = { start: string; end: string; label: string };
export type TimelineSection = { type: "timeline"; title: string; lanes: TimelineLane[]; gaps?: TimelineGap[] };

export type ChartItem = { label: string; value: number; figure: string; detail?: string; tone?: Tone; details?: Section };
export type AmountChart = { type: "chart"; title: string; kind: "pie" | "bar"; items: ChartItem[]; total?: string };
export type PairedItem = { label: string; before: number; after: number; figure?: string; detail?: string; tone?: Tone; details?: Section };
export type PairedChart = {
  type: "chart";
  title: string;
  kind: "paired";
  items: PairedItem[];
  before_label?: string;
  after_label?: string;
};
export type ChartSection = AmountChart | PairedChart;

export type StepState = "kept" | "removed" | "conditional";
export type FlowStep = { text: string; note?: string; state?: StepState };
export type FlowColumn = { label: string; steps: FlowStep[] };
export type FlowsSection = { type: "flows"; title: string; columns: FlowColumn[] };

export type SectionTab = { title: string; badge?: Label; sections: Section[] };

export type TabsSection = { type: "tabs"; title: string; active?: string; tabs: SectionTab[] };

export type Section = SectionFlags &
  (
    | BoardSection
    | QuestionsSection
    | FindingsSection
    | LinksSection
    | TableSection
    | NotesSection
    | ChangesSection
    | OutlineSection
    | DiagramSection
    | ImageSection
    | DiffSection
    | MarkdownSection
    | TabsSection
    | TreeSection
    | TimelineSection
    | ChartSection
    | FlowsSection
  );

export type SectionFlags = { wide?: boolean; hide_count?: boolean; weight?: number; collapsed?: boolean };

export type PageLayout = "columns" | "rows";

export type Page = {
  title: string;
  layout?: PageLayout;
  disabled?: string;
  status?: Label;
  highlight?: boolean;
  sections: Section[];
  aside?: Section[];
};

export interface Subject {
  title: string;
  badge?: Label;
  heading?: Heading;
  progress?: Progress;
  metrics?: Metric[];
  pages: Page[];
  references?: Reference[];
}

export type Sidebar = { title: string; subtitle?: string; items: Subject[] };

export interface DashboardBase {
  title: string;
  updated_at: string;
  status?: Label;
  references?: Reference[];
  pills?: Label[];
}

export type PagesDashboard = DashboardBase & {
  heading?: Heading;
  progress?: Progress;
  metrics?: Metric[];
  pages: Page[];
  sidebar?: never;
};

export type SidebarDashboard = DashboardBase & { sidebar: Sidebar; pages?: never };

export type DashboardSpec = PagesDashboard | SidebarDashboard;

export type NavTab = { title: string; href: string; count?: number; disabled?: string; status?: Label; highlight?: boolean };

export type SidebarEntry = { title: string; href: string; icon?: ReactNode; badge?: Label };
