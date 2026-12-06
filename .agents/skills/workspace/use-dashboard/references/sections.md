# Sections

Contents: **Section Types**, **Filters**, **Diagrams**, **Diffs**, **Markdown**, **Tabs**. The
top level is in [the spec](spec.md).

## Section Types

Each section is a card titled with its `title` and, except a diagram, image, Markdown, `notes`,
`flows` or tabs section, a count of its entries. Section types:

| `type` | Fields | Item fields |
| --- | --- | --- |
| `board` | `title`, `columns: [{title, tone?, page_size?, items}]` | `title`, `detail?`, `meta?`, `tag?`, `url?` |
| `questions` | `title`, `items`, `page_size?` | `question`, `status` (`open`; `answered`, the reader's own answer, shown as theirs; or `settled`, a choice the evidence decided, shown as approved once: the question states it, and a `recommendation` adding to it shows as one `Approved:` line; the check fails a resolved question carrying `options`, a recommendation its question already says, or a context point opening `Approved`, `Recommended` or `Decided`), `context?`: one point as a string, or a list shown as bullets; a string making more than one point fails, `options?`: a numbered list, one choice per entry, `recommendation?`: marked `Recommended` on its option, or on its own bullet when it matches none and differs from the question, `answer?`, `meta?`, `links?: [{text, url, label?}]`: pills under the context opening each artifact in a new tab, each URL once, prefixed with its `label`, a short kind the caller picks such as `Tech spec`; `copy?: {label, text}`: copyable text under them, shown as a diff item's `copy` is |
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
| `tree` | `title`, `items`, `open_depth?`, `open_all?`, `filters?` | `label`, `note?`, `struck?`, `url?`, `detail?`, `meta?`, `tone?`, `facets?`, `children?`: nested entries for a whole made of parts, counted by the leaves or the entries carrying `facets`. A `label` (at most 140 characters) names the entry; longer text goes in `detail` or `children`. An entry with `children` opens in place from a chevron; the first `open_depth` levels (default 1) start open, or every level with `open_all: true`, and each entry the viewer toggles is kept in the URL hash. Parents are bold; leaves below the top level are muted body-size bullets, never more prominent than their parent. `meta` shows small beside the label, `note` (at most 100 characters, a short qualifier such as an earlier name) directly under it, then `detail`. `struck: true` strikes the label only, for an entry the change removes. `url` links the label, written without backticks; every label on one level links or none does. A tree entry opens no dialog: the check refuses `details` on one |
| `timeline` | `title`, `lanes`, `gaps?: [{start, end, label}]` | lane: `label`, `tag?`, `tone?`, `details?`, `bars: [{start, end, tone?, label?}]`: one Gantt row per lane on a shared axis in the viewer's local time, dated where the span crosses days; `start` and `end` are ISO 8601 times with an offset, `end` not before `start`; a bar takes its own `tone`, else its lane's, and shows its lane, label, times and duration on hover or focus; a lane's `details` opens a dialog as a table row's does; each gap (a stretch with nothing to show, such as an idle night) draws as a labeled hatched break across every lane; the check refuses repeated lane labels, a lane without bars, overlapping or zero-length gaps and more than 10 gaps; a narrow screen scrolls it sideways |
| `chart` | `title`, `kind` (`pie`, `bar` or `paired`), `items`, `total?`, `before_label?`, `after_label?` | `label`, `value`, `figure`, `detail?`, `tone?`, `details?`: `value`, a number of at least 0, sizes the item and `figure` is its shown text, such as `42 min`; a `pie` draws a ring with `total` in its middle and a legend of each item's figure and share, a `bar` chart one bar per item scaled to the largest; an untoned pie item takes its own series color, distinct from the chart's tones, and untoned bars share one; hovering or arrowing through items dims the others, a pie slice showing its label, figure and share; `details` opens a dialog as a table row's does; labels are unique, at least one value is above 0, and a pie holds at most 8 items; `paired` items take `before` and `after` for `value`, `figure` optional, drawn as two bars on one scale with the change (`−67%`, `new` from 0, none for 0 → 0), the bars named by `before_label` and `after_label` |
| `flows` | `title`, `columns: [{label, steps}]` | `text`, `note?`, `state?`: `kept` (default), `removed` struck through, or `conditional` dashed; columns of steps side by side, joined by arrows |
| `tabs` | `title`, `active?`, `tabs` | `title`, `badge?: {label, tone?}`, `sections`: one tab of sections, which may not hold tabs themselves, though a `details` dialog opened from a tab may; the check refuses a badge every tab in the set shares |

A section held in a table row's `details` opens in a dialog and ignores `wide`, `weight` and
`collapsed`; `hide_count` still applies. `page_size`, a whole number of at least 1, shows a long
table, board column or questions list that many entries at a time, with Previous and Next under it.

## Filters

A table or tree shows a filter bar above its entries: a search box past ten entries, one dropdown
per declared filter (All, then each value with its count of matches), and a Clear control. Filters
combine; the title's count becomes `3 of 14`, and a tree keeps each match's parents open. The choices are kept in the address after the page, such as
`#main?items.state=merge`, so a link opens the same view. Only declared fields are filtered.
`filters`, `[{field, kind?, values?}]`, at most four: `field` is a column title, or a key of the
tree entries' `facets`, an object of field names and text values, or a list of them for an entry
that holds several, written in title case, and `kind` is `values`, a dropdown, by default, or
`range`, from–to boxes for a field of numbers or ISO dates. A filter's options are the values of the
field it names. `values` declares the values a
dropdown's field may hold, and the check refuses an entry whose value for that field is not one of
them, naming the entry. The options of one filter share one casing. `filters: false` turns the
search off. A table or tree of more than ten entries must declare filters while any column or facet
groups its entries, holding more than one value and fewer than one per entry; one whose fields are
each constant, unique per entry, or a measure, every value a number, ISO date or duration such as `4
min`, needs none. `implies`, on the dashboard or a table, is `{<pill label>: {<column>: <value>}}`:
the check refuses a row that shows a value its own pill already implies. The check also refuses a
declared filter on a field with one value across the section, and a pill column holding one value on
every row or entry.

Counts, in the title and on each option, count the entries a reader reads as items: a table's rows,
and a tree's outermost entries that carry `facets`, each once however many of its children match,
or its leaves when no entry has facets.

## Diagrams

A diagram draws each node as a box inside a frame titled with the `ref` its `pr` names, and each
edge as an arrow numbered with its `step`; the numbered `steps` are listed beside or under it.
`change` is `added`, `changed` or `removed` and colors the box or arrow; omit it for an unchanged
part. Every change state renders in one tone everywhere it shows, in the legend, boxes, arrows,
badges and diff lines alike: added green, changed blue, removed red and unchanged gray; yellow means
a warning only. One diagram draws one subject, such as one repository or service, and content
spanning several gets one diagram per subject, each in its own tab titled with that subject. No
edge may cross a node's box other than its two ends; the layout check refuses one that does, so
reorder or split the nodes until every edge runs clear. A node's `url` links its label, opening in a new tab, and its name in the connection list shown
when Mermaid cannot load. Every `pr`, `from` and
`to` names a listed `ref` or node `id`, and every `step` a position in `steps`.

## Diffs

A diff item shows a header, only with a `title` or `tag`: its `title` in monospace, linked to `url`
(shown only with a `title`), and its `tag`; then its `caption`; then its `lines` in a height-capped
block that scrolls both ways and opens at its first added or removed line, so it may hold a whole
document; then `detail`; then `copy`, its `text` under its `label` with a button copying it as
Markdown, as written, each `references` link the block shows written as a Markdown link (never
inside an existing link, image, reference definition, code block, raw HTML or URL, nor after an
escaping backslash).

Each line is `{marker: "..."}` for skipped lines, or `{marker, number?, text}` with `marker` `+`,
`-` or a space. `number`, when present, is a positive whole number from the complete source revision
(old for removals, new for additions and context); keep source offsets when clipping, and omit it
when reliable coordinates are unavailable. Added lines are tinted green, removed red; `text` keeps
its whitespace and may be empty. A block with no numbered lines has no gutter.

With `markdown: true` an item is a whole Markdown document, with no skipped-line markers, and opens
on a `Preview` tab (the document its lines leave, rendered as a Markdown section, scrolled to the
first block an added line falls in) beside a `Diff` tab, keeping the viewer's choice for the browser
session; one with no added or context line opens on `Diff`.

## Markdown

A Markdown section renders `text`, and each fold's `text`, as CommonMark with GitHub's tables, task
lists, strikethrough and autolinks. With `source: true` it shows each under `Preview` and `Markdown`
tabs, `Preview` first and keeping the viewer's choice for the browser session: the rendered
document, and the source exactly as written. Headings sit under the card title,
tables scroll sideways, task-list items are read-only checkboxes and fenced code shows its
language. A link opens only when its URL is `http` or `https`, an image shows as a link to its
source, and raw HTML shows as its literal text. A `repo#123` mention used as a Markdown link's label
counts as linked.

## Tabs

A tabs section shows its tabs as buttons in one row, each title with its badge, above the selected
tab's sections; a row wider than the card scrolls sideways. `active` must name one of its tabs, and
the check refuses any other; the section opens on that tab, or the first without one, and remembers
the viewer's selection for the browser session until a render names a different `active` tab. Use it
for alternatives side by side, such as one tab per proposal. Tab titles
within one section are unique.
