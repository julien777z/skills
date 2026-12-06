# Custom Pages

A skill whose page needs more than the [spec](spec.md) keeps its own web source folder
holding `src/App.tsx`, which exports `App({ data })`, and renders it in app mode:

```bash
python3 -B scripts/main.py --app <web-dir> --data <data.json> --output <page.html> --title <page title> [--icon <lucide icon>] [--fragment]
```

- `--title` is the page's name in the browser tab, filled in at render time. `--icon` names the
  tab's lucide icon, such as `UserRoundPen` or `user-round-pen`, and defaults to `LayoutDashboard`.
- The build places the caller's `src/` beside this skill's web workspace and bundles it with two
  import aliases: `@dashboard/*` resolves to this skill's `resources/web/src/*`, and `@/*` to the
  caller's own `src/*`.
- **Exports** below lists the shared components, hooks and types a page imports and the path of
  each.
- Shared parts stay domain-neutral: text, cards, the shell, layout and the validator's generic
  checks never import a feature. A feature tied to one domain, such as pull requests, builds on the
  shared parts, and they reach it only through a slot, such as `InlineBadgesProvider` or an
  `ExtensionProvider` extension, which the spec views and the validator's spec wiring install.
- An app can show spec content another skill writes through the spec views in
  `@dashboard/spec/*`. Wrap the content in `ReferencesProvider` with the spec's `references`,
  `PillsProvider` with its `pills`, and `PullRequestsProvider` with its `pull_requests`, so its text
  links the same way, and vet it with `--check` first, since app data is not validated.
  `SidebarView` with `embedded` renders the subject list and the selected subject with its pages as
  tabs inside the content, leaving the top bar to the host, and keeps its position under the
  `hashPrefix` the host passes, such as `reviews/`, so the host routes every hash that starts with
  it to that view.
- A banner, such as a warning about what a render could not read, goes at the top of the page it
  concerns, above that page's content.
- Pills and badges show their whole label on one line, and the check refuses a label over 32
  characters, or one that starts with `port to`, so say the rest, such as the repository a change
  targets, in the section or the row. Body text wraps and is never cut short;
  only a path segment too long for its line shortens, with the full text on hover. A column whose
  values all fit in 40 characters keeps each value whole on one line, and the layout check fails
  one that wraps or shortens.
- Text never overflows its card: the shared styles wrap a long unbroken token, such as an
  identifier in inline code, at the card's edge, and a table keeps its tokens whole and scrolls
  sideways. On a custom page, build a table with `ScrollTable`, give a flex item that holds
  prose, code, or copied text `min-w-0`, and keep that text wrapping rather than fixing its width
  or adding `whitespace-nowrap`; a short label, such as a badge, button, tab, or timestamp, may
  stay on one line.
- A row's title is a short name of a few words, with longer prose in a detail line beneath it. It
  links as [the spec](spec.md) describes, and every other link
  goes in the row's link chips.
- The caller cannot add npm packages: this skill's `package.json` is the one dependency set. The
  build type-checks with `tsc --noEmit` and lints with `biome check`, so a type or lint error
  fails the render with the tool's message. `data` is embedded as inert JSON without validation.
- A template is cached per version of the shared sources, the caller's `src/` and the icon. Change
  the shared look only in this skill, never in one caller's copy: every dashboard shares it.

## Exports

What a custom page imports from `@dashboard/*`, which resolves to this skill's
`resources/web/src/*`. Each component module exports one component; import it from its own path,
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
