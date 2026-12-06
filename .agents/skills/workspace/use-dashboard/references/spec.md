# Spec

Contents: **Top Level**, **Addresses, Tones And Repository Names**, **Sections**, **Filters**,
**Spec Files**, **Diagrams**, **Diffs**, **Markdown**, **Tabs**, **Links, Names And Mentions**,
**Example**.

## Top Level

Top level: `title` and `updated_at` (an ISO 8601 date and time with its offset, such as
`2026-01-05T14:20:00Z`) are required, and so is exactly one of `pages` and `sidebar`. The page's own
name, which a browser tab or a published link shows, is always `Dashboard - <title>`. Every other
field is optional, and an absent one leaves its part of the page out.

| Field | Shape |
| --- | --- |
| `status` | `{label, tone?}`: the badge at the right of the top bar, only while the dashboard reports state that needs the reader's attention, such as unresolved issues, an open decision, or a blocker. A dashboard with nothing needing attention has none; identifiers, versions, heads, counts and other facts go in the page body. |
| `heading` | `{title, url?, pull_request?, notice?, subtitle?}`: the block above the content. `title` links to `url`, after the icon of `pull_request: {state}`, `open`, `draft`, `merged` or `closed`, colored by state; the next line shows `notice: {label, tone?}` in bold, a `·` and `subtitle`; then the update time in the viewer's local time. Without `heading` the block shows `title`. |
| `progress` | `{value: 0–1, label, detail?, segments?}`: the percentage and its bar on the first page. `segments` is `[{label, tone?, weight?}]`, one block per unit of work in order, each as wide as its `weight`, a whole number of at least 1, relative to the others, a missing weight counting as 1; without `segments` the bar is a plain fill. |
| `metrics` | `[{label, value, detail?, tone?}]`: one to four cards on the first page, `tone` coloring the value. |
| `pages` | `[{title, layout?, disabled?, status?, highlight?, sections, aside?}]`: tabs in the top bar switch between them, each showing its page's `title`, which names the page's topic, never the label of a choice or decision on it, such as a letter or a number. `aside` holds sections shown in a right-hand column beside `sections` on wide screens, staying in view while the page scrolls, and below them on narrow ones, for what the reader keeps beside the main content, such as review comments on a draft. `highlight: true` keeps a page's tab title in the foreground color while unselected, for the one page the reader works in most, such as the draft under review; its box matches every other tab's, and it carries no tone, so it never reads as a status or a link. `status`, `{label, tone?}`, marks a page only while it needs something from the reader, such as a decision, an approval, or unresolved issues, and is left out otherwise: a dot in its tone after the tab's title, with `label` on hover and read out to screen readers. `disabled` is the reason a page cannot be opened yet: its tab shows dimmed with a lock and the reason on hover, and its `sections` may be `[]` until it has content. The first page cannot be disabled. `sections` render in order; with `layout` `columns`, the default, boards, tables, outlines, diagrams, images, diffs, Markdown, tabs, tree and timeline sections, and any section with `wide: true`, take the full row and neighboring other sections share one, and with `rows` every section takes its own row. Any section takes `hide_count: true` to leave the count of its entries out of its title, `weight`, a whole number of at least 1, to set its share of a row it shares, relative to its neighbors' weights, a missing weight counting as 1, and `collapsed: true` to start it folded. Every section folds from its title, a chevron and the clickable title in its header, and opens expanded unless it sets `collapsed`; the viewer's choice is kept in the URL hash beside the filter state, so a shared link opens with the same sections folded. |
| `sidebar` | `{title, subtitle?, items}`: subjects listed at the left, each `{title, pull_request?, badge?: {label, tone?}, heading?, progress?, metrics?, pages, references?}` and shown with its state icon and its badge colored by tone. Selecting one shows its heading, its `progress` and metrics on its first page, and its pages in the top bar. Item titles are unique, and a subject's own `references` link its text ahead of the top-level ones. A sidebar dashboard takes no top-level `heading`, `metrics` or `progress`; each subject carries its own. |
| `references` | `[{text, url}]`: every whole-word occurrence of `text` in the page's text becomes a link to `url`. |
| `pills` | `[{label, tone?}]`: every inline code span, in any text field or Markdown section, whose text is exactly a `label`, such as `` `Add` ``, renders as that label in a badge colored by its `tone` instead of as code, on one line, never wrapping. The caller picks the labels. A label has one tone across the whole dashboard, and a status `{label, tone}` anywhere must give it that tone too. `neutral` is only for a value that calls for no action, such as `skip`, `none` or `unchanged`, and `critical` only for an error, failure or blocker. The check refuses a known no-action label in any other tone than `neutral`, an untoned pill, a tone other than `critical` that renders red or one other than `neutral` that falls back to gray, judged by hue rather than exact color, and two action pills shown on one page whose tones render alike. |
| `pull_requests` | `[{text, url, state, title?}]`: every inline code span whose text is exactly a `text`, such as `` `repo#45` ``, renders as that pull request's badge: its state's pull-request icon, the state's name unless it is `open`, and `text`, linked to `url`, with `title` on hover. Each `text`, written as that inline code span, also counts as a linked mention for the `repo#123` check; a plain-text mention needs a `references` entry. A badge does not count inside a diagram's node `label` and `detail` or edge `label`, which render without badges, so a mention there needs a `references` entry. |

## Addresses, Tones And Repository Names

The position is kept in the address by name: `#<page>` on a page without a sidebar, and
`#<subject>/<page>` with the sidebar item's title as `<subject>`, URL-encoded. `<page>` is the tab's
title in lower case with each run of characters other than letters and digits turned into `-`, such
as `#trade-offs`, so a reload stays where the user was even after the sidebar gains an item or a
page is added. An address that names no page, or a disabled one, opens the first. The check refuses
a page title that converts to nothing and two titles in one subject that convert alike. `tone` is
`good`, `warning`, `critical`, the red reserved for errors, failures and blockers, `accent`, the
page's text color for emphasized work, `done`, a purple for finished or merged work, or `neutral`,
gray for what calls for no action; blue marks links only. Pills, which name categories rather than
states, also take `sky`, `fuchsia`, `cyan`, `teal`, `lime`, `yellow`, `brown`, `olive`, `indigo`,
`plum`, `forest`, `violet`, `magenta`, `tan` or `slate`, a palette the check keeps apart by hue and clear of red and gray, assigned one
per label. In both themes the check also requires every tone but `neutral` to reach a 4.5:1 contrast
between a pill's text and its tinted fill, so no pill fades into the page. Category tones stay muted rather than neon:
the check refuses a dark-theme tone above 85% saturation at more than 50% lightness.
A page names each repository in one form throughout, its full owner/name, in tabs, section titles,
pills, labels and prose alike; a bare name stays only where two repositories on the page share it.
The check collects every repository the page's GitHub links name by owner/name and refuses a title,
tab or label naming one bare, by its owner alone or abbreviated, and prose naming a hyphenated
repository name bare.
## Sections

Each section is a card titled with its `title` and, apart from a diagram, an image, a Markdown
section, a `notes` section, whose items are prose, and a tabs section, whose tabs are controls rather than
entries, a count of its entries. Section types:

| `type` | Fields | Item fields |
| --- | --- | --- |
| `board` | `title`, `columns: [{title, tone?, page_size?, items}]` | `title`, `detail?`, `meta?`, `tag?`, `url?` |
| `questions` | `title`, `items`, `page_size?` | `question`, `status` (`open`; `answered`, the reader's own answer, shown as theirs; or `settled`, a choice the evidence decided, shown as approved once: the question states it, and a `recommendation` adding to it shows as one `Approved:` line; a resolved question carries no `options`, no recommendation its question already says and no context point opening `Approved`, `Recommended` or `Decided`, and the check fails each), `context?`: one point as a string, or a list of points shown as bullets; a string making more than one point fails, `options?`: shown as a numbered list, one choice per entry, `recommendation?`: marked `Recommended` on its option, or on its own bullet when it matches none and differs from the question, `answer?`, `meta?`, `links?: [{text, url, label?}]`: pills under the context that open each artifact in a new tab, each URL once, each prefixed with its `label`, a short name the caller picks for the kind of artifact, such as `Tech spec` or `Skill`, and unlabeled without one; `copy?: {label, text}`: copyable text under them, shown as a diff item's `copy` is |
| `findings` | `title`, `items` | `title`, `tone?`, `meta?`, `context?`, `links?`, `copy?`: one issue the page reports, such as a review finding, that asks the reader for no decision; its icon is a warning sign in its `tone`, or a check when the tone is `good` or `done`, so an unresolved finding never shows as resolved; `meta`, its severity, shows beside the title in the same tone, and `links` and `copy` show as a question's do |
| `links` | `title`, `items` | `label`, `url`, `detail?`, `status?`, `tone?`, `state?`: a pull request's `open`, `draft`, `merged` or `closed`, drawn with its state icon in place of the link icon; `items?`: sub-bullets under the link's title, such as the changes a pull request makes; when any item has them, every item's title and sub-bullets share one column that ends before the widest `detail` or `status`, so all their text lines up |
| `table` | `title`, `columns`, `rows`, `details?`, `decisions?`, `open_rows?`, `page_size?`, `filters?`, `implies?` | each row a list of strings, one per column; short columns, such as pills and names, take only their widest value and free text takes the rest, wrapping in full; within a column every name is linked or none is, in one format, and a cell that is one whole Markdown link, `[text](url)`, renders as that link; empty cells share one placeholder; `decisions: true` marks a table of decisions, with `open_rows` the numbers, from 1, of rows still open; `details`, one section or `null` per row in order, makes a row open a dialog holding its section, titled with that section's `title`, when the viewer clicks the row or presses Enter on it; a row whose section is `null` or shows only text its own cells already show is not clickable, and a click that ends a text selection or lands on a link opens nothing |
| `notes` | `title`, `items` | each item a string |
| `changes` | `title`, `items` | `name`, `change` (`added`, `changed`, `removed`) or `pill: {label, tone?}`, exactly one, `detail?`, `badge?: {label, tone?}`: a named part with its change as a colored badge, or, for a caller whose changes take their own pills, as that pill in its label's global tone, and an optional pill after its name, such as the item's repo, in the label's global tone; the check refuses a badge every item shares |
| `outline` | `title`, `groups: [{title, items}]` | `title`, `detail`, `tone?`: a headline over its detail, which starts open and closes when the viewer selects the headline |
| `diagram` | `title`, `nodes`, `edges`, `prs?`, `steps?` | node: `id`, `label`, `detail?`, `url?`, `pr?`, `change?`, `badge?: {label, tone?}`, a pill under the label stating what sets that node apart, never the diagram's subject, in the label's global tone; the check refuses a badge repeated on several nodes or repeating the tab title, since a diagram draws one subject; edge: `from`, `to`, `label?`, `step?`, `change?`; pr: `ref`, `url`; each step a string; a diagram whose smallest legible size (0.65 scale) is up to 1.25 times the card's width opens scaled to fit, and a wider one opens at that size and scrolls sideways |
| `image` | `title`, `src`, `alt`, `caption?` | none: `src` is a base64 `data:` URI of an SVG, PNG, JPEG, GIF or WebP image, such as a drawing, a rendered diagram or a screenshot, shown at its own width up to the card's, `alt` describes it for screen readers, and `caption` shows under it |
| `diff` | `title`, `tone?`, `items` | `title?`, `markdown?`, `url?`, `tag?: {label, tone?}`, `caption?`, `lines`, `detail?`, `copy?: {label, text}`: an excerpt of a file or document, titled with its file path or the document's name |
| `markdown` | `title`, `text?`, `source?`, `folds?: [{title, text}]` | none: `text` is one Markdown document, and each fold is a panel titled `title` that starts open and closes when the viewer selects its title, and whose `text` is a Markdown document; a section needs `text`, `folds`, or both |
| `tree` | `title`, `items`, `open_depth?`, `open_all?`, `filters?` | `label`, `note?`, `struck?`, `url?`, `detail?`, `meta?`, `tone?`, `facets?`, `children?`: nested entries, for a whole made of parts made of parts, counted by its listed entries, the leaves or the entries carrying `facets`; a `label` holds at most 140 characters and names the entry, and longer text goes in `detail` or `children`; an entry with `children` opens and closes in place from a chevron before its label; leaves below the top level render as bullets at body size in the muted color, never more prominent than their parent, and the first `open_depth` levels, a whole number of at least 1 and 1 by default, start open, and `open_all: true` starts every entry at every level open instead; each entry the viewer opens or closes against that default is kept in the URL hash; a tree entry opens no dialog, and the check refuses `details` on one; leaf labels use the body text size and weight, and parents are bold; `meta` shows as small text beside the label and `detail` under it; `note`, at most 100 characters, shows directly under the label in smaller muted text, for a short qualifier such as an earlier name, above any `detail`; `struck: true` draws a line through the label only, for an entry the change removes, leaving its note, detail and pills as they are; `url` links the label, written without backticks, to the artifact the entry names in the ordinary link style, and every label on one level links or none does |
| `timeline` | `title`, `lanes`, `gaps?: [{start, end, label}]` | lane: `label`, `tag?`, `tone?`, `details?`, `bars: [{start, end, tone?, label?}]`: one Gantt row per lane on one shared time axis ticked in the viewer's local time, with the date shown where the span crosses days; `start` and `end` are ISO 8601 times with a UTC offset, `end` no earlier than `start`; a bar takes its own `tone`, else its lane's; hovering or focusing a bar shows its lane, label, start, end and duration; a lane's `details`, one section, opens in a dialog as a table row's does; each gap, a stretch with nothing to show such as an idle night, draws as a hatched break of fixed width across every lane, labeled; the check refuses repeated lane labels, a lane without bars, gaps that overlap or have no length, and more than 10 gaps; on a narrow screen the timeline scrolls sideways inside its card |
| `chart` | `title`, `kind` (`pie` or `bar`), `items`, `total?` | `label`, `value`, `figure`, `detail?`, `tone?`, `details?`: `value` is a number of at least 0 that sizes the item, and `figure` is the text shown for it, such as `42 min`; a `pie` draws a ring with `total` in its middle and a legend giving each item's figure and share, and a `bar` chart draws one bar per item scaled to the largest; an untoned pie item takes its own series color, distinct from the tones the chart uses, and untoned bars share one color; hovering an item or moving through items with the arrow keys dims the others, and a pie slice shows its label, figure and share; `details` opens in a dialog as a table row's does; labels are unique, at least one value is above 0, and a pie holds at most 8 items |
| `tabs` | `title`, `active?`, `tabs` | `title`, `badge?: {label, tone?}`, `sections`: one tab of sections, which may not hold tabs themselves, though a `details` dialog opened from a tab may; the check refuses a badge every tab in the set shares |

A section held in a table row's `details` opens in a dialog and ignores `wide`, `weight` and
`collapsed`; `hide_count` still applies. `page_size`, a whole number of at least 1, shows a long
table, board column or questions list that many entries at a time, with Previous and Next under it.

## Filters

A table or tree shows a filter bar above its entries: a search box once it holds more than ten
entries, one dropdown per declared filter, listing All and then each value with its count of
matching entries, and a Clear control. Filters combine, so `merge` under State with `alice` under
Owner shows Alice's merged rows; the count in the title becomes `3 of 14`, and a tree keeps the
parents of each matching entry open. The choices are kept in the address after the page, such as
`#main?items.state=merge`, so a link opens the same view. Only declared fields are filtered.
`filters`, `[{field, kind?, values?}]`, at most four: `field` is a column title, or a key of the tree
entries' `facets`, an object of field names and text values, or a list of them for an entry that
holds several, written in title case, and `kind` is
`values`, a dropdown, by default, or `range`, from–to boxes for a field of numbers or ISO dates.
A filter's options are the values of the field it names, so a Repository filter lists only
repositories. `values` declares the values a dropdown's field may hold, and the check refuses an
entry whose value for that field is not one of them, naming the entry.
The options of one filter share one casing. `filters: false` turns the search off. `implies`,
on the dashboard or a table, is `{<pill label>: {<column>: <value>}}`: the check refuses a row that
shows a value its own pill already implies, and it refuses a pill column that holds one value on
every row or entry.

Counts, in the title and on each option, count the entries a reader reads as items: a table's rows,
and a tree's outermost entries that carry `facets`, each once however many of its children match,
or its leaves when no entry has facets. The check refuses a declared filter on a field with one
value across the section.

## Spec Files

`--input` takes a folder in place of one file: its `index.json` is the spec, and any object in it, or
in a file it includes, that is exactly `{"$file": "<path>"}` is replaced by that JSON file, its path
relative to the including file and inside the folder. Put each page, or each large section, in its
own file, in the order the index lists them. A `table` may take `rows_file` in place of `rows` and
`details`: a `.jsonl` file of one object per line, or a JSON array of objects, keyed by the
`columns` it declares as `[{key, title, pills?}]`, where `pills` maps each value of a pill column to
its tone once, and a row's `details` key holds its dialog section. The render assembles the folder
before it checks it, and an error in an included part names its file and, for a row, its line.

```json
{"type": "table", "title": "Decisions", "decisions": true, "open_rows": [],
 "rows_file": "decisions.jsonl",
 "columns": [{"key": "item", "title": "Item"},
             {"key": "verdict", "title": "Verdict", "pills": {"port": "teal", "skip": "neutral"}},
             {"key": "reason", "title": "Reason"}]}
```

```jsonl
{"item": "`lint-config`", "verdict": "port", "reason": "Both copies need the new rule."}
{"item": "`old-hook`", "verdict": "skip", "reason": "Removed upstream."}
```

## Diagrams

A diagram draws each node as a box inside a frame titled with the `ref` its `pr` names, and each
edge as an arrow numbered with its `step`; the numbered `steps` are listed beside or under it.
`change` is `added`, `changed` or `removed` and colors the box or arrow; omit it for an unchanged
part. Every change state renders in one tone everywhere it shows, in the legend, boxes, arrows,
badges and diff lines alike: added green, changed blue, removed red and unchanged gray; yellow means
a warning only. One diagram draws one subject, such as one repository or service, and content
spanning several gets one diagram per subject, each in its own tab titled with that subject. No
edge may cross a node's box other than its two ends; the layout check refuses one that does, so
reorder or split the nodes until every edge runs clear. A node with a `url` draws its label as a link and opens the URL in a new tab when selected,
and its name links in the connection list shown when Mermaid cannot load. Every `pr`, `from` and
`to` names a listed `ref` or node `id`, and every `step` a position in `steps`.

## Diffs

A diff item with `markdown: true` is an excerpt of a Markdown document and opens on a `Preview` tab,
the document as its lines leave it rendered as a Markdown section renders it, the view scrolled to
the first block an added line falls in, beside a `Diff` tab holding the block described next,
keeping the viewer's choice for the browser session. A diff item with `markdown: true` holds the
whole document with no `{marker: "..."}` entries, since the Preview joins the lines it keeps, and
one with no added or context line opens on `Diff`. A diff item shows a header, only when it has a
`title` or `tag`, holding its `title` in monospace, linked to `url`, which shows only with a
`title`, and its `tag`; then its `caption`, then its `lines` in a block capped in height that
scrolls both ways and opens scrolled to its first added or removed line, so an item may hold a whole
document, then `detail`, then `copy`: its `text` under its `label` with a button that copies `text`
as Markdown, for text the reader pastes elsewhere: as written, backticks included, with each
`references` link the block shows written as a Markdown link, in its text and single-backtick code
spans, but not within a link, image, reference definition, code block, raw HTML, or URL it already
holds, nor a reference ending in a backslash that escapes the next character. Each line is
`{marker: "..."}` for skipped lines, or `{marker, number?, text}` with `marker` `+`, `-` or a space.
When present, `number` is a positive whole number from the complete source revision: the old source
for removals and the new source for additions and context. Keep source offsets when clipping an
excerpt; omit `number` when reliable source coordinates are unavailable. Added lines are tinted
green and removed ones red, and `text` keeps its whitespace and may be empty for a blank source
line. A block with no numbered lines has no line-number gutter.

## Markdown

A Markdown section renders `text`, and each fold's `text`, as CommonMark with GitHub's tables, task
lists, strikethrough and autolinks. With `source: true` it shows each under `Preview` and `Markdown`
tabs, `Preview` first and keeping the viewer's choice for the browser session: the rendered
document, and the source exactly as written. The rendering covers headings sized under the card
title, paragraphs, emphasis, inline code, lists, task-list items as read-only checkboxes, block
quotes, rules, tables that scroll sideways, and fenced code blocks in monospace under their
language. A link opens only when its URL is `http` or `https`, an image shows as a link to its
source, and raw HTML shows as its literal text. A `repo#123` mention used as a Markdown link's label
counts as linked.

## Tabs

A tabs section shows its tabs as buttons in one row, each title with its badge, above the selected
tab's sections; a row wider than the card scrolls sideways. `active` must name one of its tabs, and
the check refuses any other; the section opens on that tab, or the first without one, and remembers
the viewer's selection for the browser session until a render names a different `active` tab. Use it
to compare alternatives side by side inside one page, such as one tab per proposal. Tab titles
within one section are unique.

## Links, Names And Mentions

Link each artifact a page names through its own link. A title or other text that names several
artifacts, such as a skill and the repository it moves to, links each one separately through its
`references` entry and leaves out `url`, which would turn the whole text into one link; give a
heading or item `url` only when its text names one artifact. Give each diagram node that stands for
code, such as a file, symbol, operation, route, component or service, a `url` to the exact lines
that implement it: a GitHub link pinned to a commit with a line range, or a Sourcegraph link to the
same range. Link a planned part to the existing code it extends or follows. A node gets no `url`
only when no verified source exists. Give board cards and diff items their verified `url`, and add a
`references` entry for each short identifier the text shows.

In every text field but a diff line's `text`, a backtick span such as `` `name` `` renders as inline
code, and every whole-word occurrence of a `references` `text`, the longest first, becomes a link,
inside code spans too, including a table row's first cell and a tree entry's label that open a
dialog. Text that is itself a link or a control, such as a `links` item, a sidebar entry, a tab, an
outline headline, a fold title, a section's title, a badge, or a linked title, keeps its
own behavior instead and shows a `pull_requests` code span as plain code, so a mention there is not
linked, and a diagram's node and edge labels drop the backticks.

Titles of the same kind read alike: on one tree level, and in one table column of names, every title
links or none does, whether by `url`, a Markdown link or a `references` match, so a reader never
sees some skills or rules linked and their siblings plain. The check refuses a level or column that
mixes them, naming a plain entry and a linked sibling.

An item has one name everywhere on a page: every tab, tree and table names it the same way, or with
its path in front, so `notes/today.md` may stand beside `today.md` while `today` or `Today notes`
for the same link is refused. A link to a folder may stand for several items inside it, such as files
not yet published there. A file's name keeps
its extension, so no name reads as the folder of another, such as `notes` beside `notes/today.md`;
the check refuses a name with no extension that another name continues with a `/`.

Every other text field is a non-empty string; unknown fields are refused, so a typo fails the render
instead of vanishing from the page. `ref`s, node `id`s, reference `text`s, pill `label`s and
`pull_requests` `text`s are each unique; every list in the spec holds at least one entry, apart from
a board column's cards, so a list with nothing to show is left out, and so is the entry that
requires it. A spec is refused when any of its text mentions a pull request as `owner/repo#123` or
`repo#123`, with a `repo` of at least two characters including a letter, unless the mention is
exactly the `text` of a `references` entry or, written as an inline code span, of a `pull_requests`
entry; diff lines, diagram `prs`, `pull_requests` entries and the `title`, `label` or `text` of an
object with its own `url` are not checked. The error names the field and the mention, so add a
references entry with its URL. A bare `#123` and a commit hash, seven to forty hex digits, are
refused the same way unless a `references` entry with that exact `text` links them, so write a pull
request in full as `owner/repo#123`. A spec is also refused when any displayed text outside a
`source: true` Markdown section names a file, alone or with its directory or a line range, such as
`Router.cs`, `src/Router.cs` or `Router.cs L10-L24`, that no Markdown link, item `url`, or
`references` entry in scope covers, unless it is written as inline code in a clause that says it
is unresolved or proposed, so a reader never has to find a file by name. A URL renders as a link
only when it is `http` or `https`, so only such a link, `url` or `references` entry covers a
mention. Text that is a control, as listed above, shows no `references` link or badge, so a file
or pull request it names is refused there unless its own object's `url` links it or, for a file,
it is inline code in such a clause; a sidebar subject that stands for one pull request through
`pull_request` may carry its short reference as its title.

## Example

```json
{
  "title": "Search rewrite",
  "updated_at": "2026-01-05T14:20:00+00:00",
  "heading": {
    "title": "Search rewrite",
    "notice": {"label": "In progress", "tone": "accent"},
    "subtitle": "Index work in search#12"
  },
  "progress": {
    "value": 0.5,
    "label": "Overall progress",
    "segments": [{"label": "Index", "tone": "good"}, {"label": "Query"}]
  },
  "metrics": [{"label": "Time remaining", "value": "~20 min"}],
  "references": [{"text": "search#12", "url": "https://github.com/acme/search/pull/12"}],
  "pages": [
    {"title": "Progress", "sections": [{"type": "notes", "title": "Notes", "items": ["`SearchIndex` format settled."]}]}
  ]
}
```
