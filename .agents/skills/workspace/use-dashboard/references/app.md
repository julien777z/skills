# App Exports

What a custom page imports from `@dashboard/*`, which resolves to this skill's
`resources/web/src/*`. Each module exports one component or one hook; import it from its own path,
such as `@dashboard/components/sections/table-view`.

- **Layout and text:** `Flex`, `Stack`, `Grid` and `Box` in `components/layout/<name>`, which set
  gaps, padding and alignment through variants; `Type`, the text primitive, in
  `components/text/type`; `Text`, which renders spec text with its links and badges, `WebLink`,
  with `look` `link`, `plain` or `bare`, `InlineCode`, `ReferencesProvider`,
  `InlineBadgesProvider`, which renders an inline code span whose text is a key as that key's
  badge, and `WithoutReferences`, each in `components/text/<kebab-name>`; and `ScrollTable`, a
  table that keeps its inline code whole and scrolls sideways, in `components/table/scroll-table`.
  A shared component takes variants, never a `className`.
- **Controls:** `Badge` (`tone`, `shape`, `outline`, `linked`, `quiet`, `interactive`), `Button`
  (`variant`, `size`), `Dialog`, with its body in a `content` slot, `Field`, `Select`, `Panel`,
  `Tab`, `TabList`, `ToneDot`, `Fill` and `CodeBlock` in `components/ui/<kebab-name>`.
- **Page shell:** `Navbar`, `PageTabs`, `SubjectSidebar`, `PageShell` and `StatusBadge` in
  `components/shell/<kebab-name>`; `HeadingBlock`, `Metrics` and `ProgressCard` in
  `components/summary/<kebab-name>`.
- **Sections:** `SectionCard`, with an optional `icon` and `small` title, `SectionLayout` and
  `DashboardSection`, which lay out and render sections through the renderer
  `SectionRendererContext` supplies, `CountChip`, `SegmentedTabs`, `Fold`, a titled panel the
  viewer opens and closes, keeping that choice for the browser session, with `look` `section`,
  `row` or `framed`, `CopyBlock`, copyable text with a copy button, `Paged` and `DetailsDialog`,
  each in `components/section/<kebab-name>`. One view per section type, such as `TableView`,
  `ChartView` or `TimelineView`, in `components/sections/<type>-view`, beside `LinkChip`, a
  labeled link pill, in `components/sections/link-chip`. `MarkdownBody` in
  `components/markdown/markdown-body`, with `BlockAttributesContext` in `lib/markdown` setting data
  attributes on the rendered blocks covering given source lines.
- **Pills and pull requests:** `Pill` and `PillsProvider` in `components/pill/<kebab-name>`;
  `PrIcon`, sized `sm`, `md` or `lg`, `PrBadge` and `PullRequestsProvider` in
  `components/pull-request/<kebab-name>`; `PR_STYLES`, the per-state label and color,
  `PULL_REQUEST_EXTENSION` and the pull request types in `lib/pull-requests`.
- **Extensions:** `ExtensionProvider` in `components/extension-provider`, and `useEntryIcon` and
  `useDiagramFrames` in `hooks/<kebab-name>`: the slots through which a feature gives headings,
  sidebar subjects and `links` items an icon and frames diagram boxes; their types are in
  `lib/extensions`.
- **Spec content:** `SpecDashboard`, `SidebarView`, `SubjectView` and `SpecSections` in
  `spec/<kebab-name>`, each installing the spec's section renderer and extensions.
- **Hooks:** `useSelfReload()`, which reloads the page when a render changes it;
  `useHashLocation`, whose `page` is the page's address name, with `pageTabs` beside it;
  `useStoredState(area, key, initial)`, state kept in the browser's session or local storage; and
  `useLabelTone`, each in `hooks/<kebab-name>`.
- **Library:** `isWebUrl` in `lib/links`, `cn` in `lib/utils`, `TONES`, one style record per
  tone, in `lib/tones`, `SectionRendererContext`, `SectionScope` and `decisionNote` in
  `lib/sections`, and `lib/references`.
- **Types:** the spec's types, such as `DashboardSpec`, `Subject`, `Section`, `NavTab` and
  `SidebarEntry`, in `types`.
