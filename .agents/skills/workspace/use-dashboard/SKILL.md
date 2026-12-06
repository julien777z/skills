---
name: use-dashboard
description: Render a dashboard page from a JSON spec, or from a skill's own React page built on the shared shadcn component set, and deliver it to the user through the route the session's harness offers. Use as a dependency whenever a skill delivers a dashboard page, so every dashboard shares one look and the caller writes data or its own page from shared components, never HTML. Also owns every correction to a dashboard that would hold for any dashboard, such as how it looks, reads, counts or responds.
short_description: 'Turn a dashboard spec or a custom page into the shared HTML page and deliver it.'
---

# Use Dashboard

Render every dashboard as a React page built from one shared shadcn/ui component set in
[resources/web/](resources/web/), written to one static file that opens offline, and deliver it to
the user.

**A correction to one dashboard that would hold for any dashboard belongs here**, never in the
skill that built it: how a figure is written, what a chart shows on hover, what is clickable, which
colors mean what, how text reads. The calling skill takes only what concerns its own data, such as
which pages it has, what it counts and what its observations cover. When a correction does both,
split it between the two.

## Dependencies

- `pages:write-page`
- `use-browser`
- `session-ledger`

## Making A Dashboard

Dashboards look alike because they are built alike. [references/conventions.md](references/conventions.md)
sets the page order and the section choices; these hold for every dashboard:

- **Overview first, then one page per subject.** The first page tells the reader where things
  stand: the `progress` and `metrics`, then sections that summarize. It repeats no item another
  page lists, apart from a summary row that opens an item's full write-up, or a link to it; each
  later page goes deeper on one subject and is named for it.
- **A page serves a stage of the reader's work, never one narrow artifact.** When a request asks for
  a page about one thing, find the stage that thing belongs to and build the page for that stage,
  with the requested thing as one section among what the reader needs there.
- **Pages run in the order the reader's work does.** Pages that help the reader understand the work
  come together, followed by pages for acting on it, which come last.
- **Pick the section by the reader's question.** Where is each item? `board`. What needs my answer?
  `questions`. Where do I click? `links`. What does each part say? `outline`. What was added or
  removed? `changes`. Values across the same columns? `table`. Short remarks? `notes`. How do the
  parts connect? `diagram`. What is this made of, part by part? `tree`, never a flat table whose
  rows name their parent. When did work run, and what ran in parallel? `timeline`. How does a whole
  split, or how do amounts compare? `chart`, never a table of numbers to compare by eye. One
  subject in several kinds, read one kind at a time? `tabs`.
- **A figure is a real quantity in a unit the reader knows.** A duration is clock time, and a total
  over work that ran in parallel counts overlapping time once. Every elapsed or estimated time,
  in text as in figures, reads in its two largest units, starting from the largest that is not
  zero, such as `2d 7h`, `5h 42 min` and `12 min`, never `55h` or `2d 7h 12 min`; a one-letter
  unit sits against its number and a longer one follows a space.
- **A piece of work's tone shows where it stands.** An entry that stands for work, such as a step
  or a run, takes the tone of its state: `good` done, `accent` active, `critical` blocked and
  `neutral` not started. A group's state comes from its members: active while any runs, blocked
  while one waits and done once all are finished.
- **A model is named exactly.** Wherever a dashboard names a model, such as the one an agent ran
  on, it gives the model and its version as the provider names it, such as Corvid 2.4, never the
  family alone, the raw ID or the alias a launch passed. Read the model from the run's own
  records, and name one the records do not show as unknown rather than guess it.
- **Text says what it means where it stands.** A line never sends the reader elsewhere to make
  sense of it, such as "see above". A label names only what it marks and never restates the
  heading above it.
- **Blue text is a link.** Only links take it; a tone colors a dot, border, line or bar, never text.
- **A tone says what the value asks of the reader.** Red, `critical`, marks only an error, failure
  or blocker. A value that calls for no action, such as `skip`, `none` or `unchanged`, is `neutral`
  gray, so not every pill has a color; every value that does call for action takes its own non-gray,
  non-red tone, never one another action value in its column has.
- **A pill says something the entry does not already say.** A field whose value is the same on
  every entry is said once in the section instead, and a pill another pill on the same entry
  implies is left out; declare such a pair in `implies`, such as
  `{"merge": {"State": "differs"}}`, and the check refuses the redundant cell.
- **A reader can slice every long list.** A table or tree gets a search box once it holds more than
  ten entries, and a dropdown filter for each field its `filters` declares. Decide what a reader
  would slice it by, such as repository, owner, status, kind, verdict, date or whether it has open
  items, and declare at most four, titled in title case, such as `Repository`, `Status` and `Kind`,
  as a column or a tree entry's `facets` when the entries lack it; nothing is filtered undeclared.
  Write every option of one filter in one casing. The check refuses a table or tree of more than
  ten entries with nothing to filter by, a filter whose field holds one value, mixed-casing
  options, and more than four filters. `filters: false` turns the search off.
- **Summaries say what changes in plain words.** A tree or change entry starts with what it does,
  such as `Shows the merge state on each row`, never with a file path, link, inline code or section
  name, such as `Rewrites section X in …`; the file or link goes in its name or links. A label
  naming a repository uses its full `owner/name`, the one form the page uses for it everywhere,
  never its bare name, its owner alone or an abbreviation; a bare name stays only when two
  repositories on the page share that name. A page, tab or section
  showing a plan or proposed changes is titled `Proposals`. The check refuses each of these.
- **The same thing looks the same everywhere.** A label keeps one tone on every page, tab, table,
  tree and dialog; an item keeps one name, one format and one link, and no name reads as the folder of
  another; within a table column every name is linked
  or none is, and an empty cell always shows the same placeholder.
- **Scope is stated, never inferred.** A tab or section whose content spans several scopes, such
  as repos, environments or services, names the scopes it covers in its title, and each item
  shows its own scope, such as a `badge` on each change item, toned like any other label.
- **One diagram, one subject.** A diagram draws one subject, such as one repository, service or
  environment, named in its title or its tab; content spanning several gets one diagram per
  subject, in tabs. A node's badge states only what differs node to node, never the subject, so the
  check refuses a node badge repeated on several nodes of one diagram or repeating its tab's title.
- **Decisions fold.** A questions section, or a table with `decisions: true`, folds from its title,
  starting closed only when every decision is resolved and open while any is open, with a count
  such as `22, all resolved` or `22, 3 open`.
- **Text shows the current state and earns its line.** A description, subtitle or note says what is
  true now and only what the title and the contents do not; a sentence that restates the title,
  describes the section's form, narrates the controls or how the dashboard was built is left out.
- **Sources are links, never paths in text.** Anything a reader can check goes in a link that opens
  it at that exact place, and a pull request is named `repository#number`, never `#number` alone.

## Previews

A preview, sample or test render, showing a caller's layout, a page someone asked for before real
data exists, or a change to the shared page, runs on one made-up scenario, never on real data.

- **Invent the scenario first**: a fictional product, its repositories, people, pull request
  numbers, environments, settings and dates, then a task that fits them. Its domain shares nothing
  with the user's own projects, so nothing in the preview reads as their work.
- **Every value comes from that scenario.** No real repository, pull request, person, task, setting
  or address appears, and links point at `example.com`.
- **Every page the caller's skill defines is there**, filled, even when the change being previewed
  touches one, and the pages agree with one another: the same pull requests, counts and names recur
  on every page.
- Its title names it a synthetic preview, and the subtitle says what made-up task it shows.

## Render

Change a delivered dashboard only by re-rendering its whole spec or data, never by editing the
page's HTML, which skips the renderer's validation.

1. Write the spec in the shape **Spec** in [references/spec.md](references/spec.md) defines,
   following **Conventions** in [references/conventions.md](references/conventions.md). Save it as
   a JSON file in the task directory the calling skill names, or in the session's scratch directory
   when it names none, outside every repository checkout, and choose a page path the delivery route
   below can read. A large spec goes in a folder instead, one file per page or section and a rows
   file per long table, as **Spec Files** in [references/spec.md](references/spec.md) lays out, so
   a change to a few rows is a few lines in one file.
2. Note whether a page is already at the output path, since delivery opens a page on its first
   render at that path. The render needs Node.js 20 or newer with npm and Python 3.11 or newer.
   Then run
   `python3 -B scripts/main.py --input <spec.json or folder> --output <page.html> --layout <dir>`,
   resolving `scripts/` from this skill's directory; `-B` keeps the run from writing bytecode into the skill. Add `--fragment`
   when the host wraps the page in its own document, as the publishing route below says. On success
   the script prints the written path to standard output. On failure it names the first field that
   does not match the spec, or the build step that failed with the tool's own message, on standard
   error and exits non-zero; fix the cause and run it again. `--check` in place of `--output` only
   validates the spec, printing nothing on success, so a caller can vet spec content it embeds in
   its own page.
3. Before delivering a page, read every screenshot `--layout` saved: each page at desktop and
   phone width, folded and fully expanded, in the light and dark themes, a page taller than 8,000
   pixels saved as numbered parts no taller than that. The run fails on a pill or badge that wraps or cuts its label short, sideways overflow outside a
   scrolling table or diff, clipped text or text cut off with an ellipsis, punctuation wrapped away
   from the inline code or link it follows, a diagram node out of view when the diagram fits, a
   diagram edge drawn across a node's box other than its own two ends or under another edge's label,
   table rows of widely uneven height, a column mixing linked and plain cells, and a label shown in
   two colors. Fix each failure, and anything wrong the screenshots show, then render again.
4. Once the checks pass, review the page yourself before any delivery; a passing check is never
   completion. Write the reader's goal in one sentence, from the caller's purpose; a caller that
   delegates rendering hands the goal to the agent that renders. View every tab top to bottom at
   1440 and 390 as viewport-sized crops of the layout screenshots, never only the first screen,
   and answer each review question in
   [references/conventions.md](references/conventions.md#review-before-delivery) in writing,
   including whether lists and choices show as bullets, with children no louder than parents.
   Click every filter: do focus and open states look clean? Does every top-bar tab draw the same
   box size, padding, radius, position and fill, selected or not, highlighted or with a dot? Fix
   every no, render again and review again; deliver only when every answer is yes.
5. Keep the output path stable for one dashboard, so each render replaces the page the user has
   open, and leave its version file beside it.

[scripts/main.py](scripts/main.py) builds each page's template once per version with Node.js into
`~/.cache/use-dashboard/`, which needs the machine's npm registry and takes about a minute; every
later render fills the cached template and writes one static file, readable only by its owner, that
opens offline. The page holds its data deduplicated and gzipped, inflated in the browser, so a
dashboard with many diffs stays a few megabytes. The page follows the system's dark or light preference, lays out wide on a desktop
and stacks on a phone, and renders every value as text, so data never runs as markup or script. A
full page carries a stamp of its content, and its render also writes that stamp to
`<page file name>.version.js` beside it. While the page is visible it loads that file as a script
every 15 seconds, which works for a local file, and reloads only when the stamp differs and the user
is not selecting text, typing or using a menu or dialog. So a render that changes the page shows in
the tab already open, keeping each outline item's and Markdown fold's open or closed state and the
sideways scroll of diffs and tables, and a page no render changed never reloads; an app page does
the same through `useSelfReload`. A `--fragment` page carries no stamp and never checks, and a page
with no version file beside it keeps checking until one appears. A diagram is drawn by Mermaid,
loaded from jsDelivr, with its connections, and each box no arrow touches, listed as text when
Mermaid cannot load.

## Render A Custom Page

A skill whose page needs more than the [spec](references/spec.md) keeps its own web source folder
holding `src/App.tsx`, which exports `App({ data })`, and renders it in app mode:

```bash
python3 -B scripts/main.py --app <web-dir> --data <data.json> --output <page.html> --title <page title> [--icon <lucide icon>] [--fragment]
```

- `--title` is the page's name in the browser tab, filled in at render time. `--icon` names the
  tab's lucide icon, such as `UserRoundPen` or `user-round-pen`, and defaults to `LayoutDashboard`.
- The build places the caller's `src/` beside this skill's web workspace and bundles it with two
  import aliases: `@dashboard/*` resolves to this skill's `resources/web/src/*`, and `@/*` to the
  caller's own `src/*`.
- The shared exports are the shadcn components in `@dashboard/components/ui/*`; the page shell in
  `@dashboard/components/shell` (`Navbar`, `PageTabs`, `SubjectSidebar`, `PageShell`,
  `StatusBadge`); `CountChip` in `@dashboard/components/count-chip`; `SegmentedTabs` and its
  classes in `@dashboard/components/segmented-tabs`; `HeadingBlock`, `Metrics` and `ProgressCard`
  in `@dashboard/components/summary`; `SectionCard`, with an optional `icon` and `small` title, in
  `@dashboard/components/section-card`; `SectionLayout` and `DashboardSection`, which lay out and
  render sections through the renderer a `SectionRendererProvider` supplies, in
  `@dashboard/components/section-layout`; one view per section type in
  `@dashboard/components/sections`, apart from `DiagramView`, `DiffView` and `MarkdownView` in
  `@dashboard/components/diagram`, `diff` and `markdown`, which also exports `MarkdownBody` and
  `MarkdownBlockAttributes`, which sets data attributes on the rendered blocks covering given
  source lines; `Text`, `WebLink`, `ReferencesProvider`, `InlineBadgesProvider`, which renders an
  inline code span whose text is a key as that key's badge, `InlineCode` and `ScrollTable`, a table
  that keeps its inline code whole and scrolls sideways, in `@dashboard/components/text`; `Pill` and
  `PillsProvider` in `@dashboard/components/pill`; `PrIcon`, `PR_STYLES`, the per-state label and
  color, `PrBadge`, `PullRequestsProvider`, `PULL_REQUEST_EXTENSION` and the pull request types in
  `@dashboard/components/pull-request`; `ExtensionProvider`, `useEntryIcon` and `useDiagramFrames`,
  the slots through which a feature gives headings, sidebar subjects and `links` items an icon and
  frames diagram boxes, in `@dashboard/extensions`; `LinkChip` and `LinkChips`, the labeled link
  pills, in `@dashboard/components/link-chip`; `CopyBlock`, copyable text with a copy button, in
  `@dashboard/components/copy-block`; `Fold`, a titled panel the viewer opens and closes, keeping
  that choice for the browser session, in `@dashboard/components/fold`; `useSelfReload()`, which
  reloads the page when a render changes it, in `@dashboard/hooks/use-self-reload`;
  `useHashLocation`, whose `page` is the page's address name, in
  `@dashboard/hooks/use-hash-location`; `isWebUrl`, `cn`, the tone classes, and `useSessionState`
  and `useLocalState` in `@dashboard/lib/*`; and the spec's types, such as `DashboardSpec`,
  `Subject` and `Section`, in `@dashboard/types`.
- Shared parts stay domain-neutral: text, cards, the shell, layout and the validator's generic
  checks never import a feature. A feature tied to one domain, such as pull requests, builds on the
  shared parts, and they reach it only through a slot, such as `InlineBadgesProvider` or an
  `ExtensionProvider` extension, which `@dashboard/spec` and the validator's spec wiring install.
- An app can show spec content another skill writes: `@dashboard/spec` exports `SpecDashboard`,
  `SidebarView`, `SubjectView` and `SpecSections`, each installing the spec's section renderer and
  extensions. Wrap the content in `ReferencesProvider` with the spec's `references`,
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
  links as **Spec** in [references/spec.md](references/spec.md) describes, and every other link
  goes in the row's link chips.
- The caller cannot add npm packages: this skill's `package.json` is the one dependency set. The
  build type-checks with `tsc --noEmit`, so a type error fails the render with the compiler's
  message. `data` is embedded as inert JSON without validation.
- A template is cached per version of the shared sources, the caller's `src/` and the icon. Change
  the shared look only in this skill, never in one caller's copy: every dashboard shares it.

## Delivery

A dashboard is rendered and delivered only when the user asks for it, by invoking the skill that
builds it or in words, on an update schedule that skill states itself, or when a workflow the task
runs states a step that shows one. Finished work, a merge, a changed record or an earlier one-time
request to update it never re-renders one on its own.

Every render the user is shown goes out through this section, and only after the review in step 4
of **Render** answers yes to every question. This includes a preview, a sample, or a
test of a change to the page: a screenshot of a render is a capture of the page, never its delivery.
Deliver through the routes the **Harness Router** below selects for the harness this session runs
in, in their order, and through the same route for every update of one dashboard within that
harness. A local file or a screenshot does not replace a publishing route the harness's file names.
A dashboard an earlier session delivered through a route this harness does not offer is delivered
here through this harness's route, never held for that route or put to the user as a step; the
report says in one line that the earlier link stays at its last version. A calling skill may also
name a local page beside the route's page, rendered from the spec it names; that page is written
and opened through the browser route, with its own output path, `.version.js` file, and
first-render check.

- **One page per purpose, kept in the session ledger.** Each published page or opened local page is
  a `session-ledger` `artifact` entry of kind `dashboard`, whose data holds the dashboard's
  `purpose`, a short phrase naming what it is for, such as `weekly release review`, its
  `link`, and its `publish_target`: the route, and for a hosted copy the tool or the repository,
  branch and directory it is published through. Before publishing, read the ledger's entries and
  look up the purpose. When an entry holds it, publish the update to that entry's link and target
  and update the entry; only a purpose no entry holds gets a new page and a new entry. A dashboard
  whose look, data or inputs change, such as a new commit, SHA or run of what it shows, keeps its
  purpose, its link and its target: the target, its directory and its file name come from the
  entry, never from the inputs, so a changed input never starts a new page. Where the lookup looks
  depends on what the dashboard shows, which the caller states:
  - **Session work**, such as work in hand this session or a preview, looks only at this task's
    entries. A new task publishes a new page and never updates one another task published.
  - **A subject that outlives the session**, such as a repository's structure, also looks at every
    task's `dashboard` entries and the user's published pages with the same title, through the
    publishing tool's own listing. Before publishing to a page found that way, read it through the
    tool to confirm this session can update it and to build on its current version; when it cannot,
    publish a new page, record it, and say why.
- Publish a page as a plain HTML page, never through a page type the host offers for dashboards, so
  every dashboard keeps this look; render with `--fragment` when the host wraps the page in its own
  document.

A dashboard is a working view of the task, even when other people read it. When a copy of it is
published outside the route, such as a hosted static page the caller or the user set up, record it
in the same ledger entry, adding the copy's link and publish target when a session publishes it or
the user names one.
Republish to that copy every later render, or the render of the spec the calling skill names for it,
the same way, as part of the render and without asking: a full page with its `.version.js` file, or
a `--fragment` page when the host wraps the page in its own document. When publishing commits to a
repository, follow the GitHub rules for that commit. When the copy cannot be updated, leave it as it
is and publish no replacement. The document or change the dashboard presents keeps its own approval
step.

## Harness Router

The harness is the app the user reads this conversation in, as the session's own description of its
environment names it. Settle it before calling any delivery tool. A host app can run another
harness's agent inside it; the app the user reads
in decides, never the agent runtime or which tools the session happens to list. A session has one
harness, so one file applies.

| Harness | Delivery routes |
| --- | --- |
| Claude Code, in the terminal, the desktop app or on the web | [references/harnesses/claude-code.md](references/harnesses/claude-code.md) |
| Codex | [references/harnesses/codex.md](references/harnesses/codex.md) |
| T3 Code, whichever agent runs inside it | [references/harnesses/t3-code.md](references/harnesses/t3-code.md) |

**The user's own browser is every harness's last route**: write the full page where `use-browser`
puts a page of its kind, read once or one the user comes back to, unless the calling skill or the
user names another path, and open it through `use-browser`'s **Showing A Local Page**, never by
starting a browser directly, on the dashboard's first render at that path, when no page was there
before the render, and on a later render when the user asked to see the page and this session has
not opened it. Every other render only rewrites the file and any published copy; the open tab shows
it when it reloads. A harness takes this route when the routes its file lists are unavailable or
refuse the session, or beside them where its file says so, and a harness no row names takes it
alone. Where that route does not apply, send the full page with a tool that sends a file to the
user, or, with none, give its absolute path.

## Recovery

Fix a bundled script failure, wrong output, or wrongly rejected input in this
skill's scripts, their data, or these instructions, then rerun the failed step.
Report a cause outside them, such as a missing credential or an outage, with
its exact message unless this skill documents its recovery.

## Output

Give the user what the route delivered: the published page's link, the sent page, or the page's
absolute path as a clickable file link, with the fallback command `use-browser` returned when it
opened the page. After a render that opened no tab, say the page was updated and give the same
link or clickable path. After a render that republished a copy, also give that copy's link, and
after one whose copy could not be updated, give the exact error and that copy's link.

## Guardrails

- A spec or app data carries what every reader of the page may see: never a credential, token or
  secret.
