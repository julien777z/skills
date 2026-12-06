# Spec

Contents: **Top Level**, **Addresses, Tones And Repository Names**, **Spec Files**,
**Links, Names And Mentions**, **Example**. Section types are in [sections](sections.md).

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
`plum`, `forest`, `violet`, `magenta`, `tan` or `slate`, a palette kept apart by hue and clear of
red and gray, assigned one per label.
A page names each repository in one form throughout, its full owner/name, in tabs, section titles,
pills, labels and prose alike; a bare name stays only where two repositories on the page share it.
The check collects every repository the page's GitHub links name by owner/name and refuses a title,
tab or label naming one bare, by its owner alone or abbreviated, and prose naming a hyphenated
repository name bare.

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
inside code spans too, including a table row's first cell that opens a dialog. Text that is itself a
link or a control, such as a `links` item, a sidebar entry, a tab, an outline headline, a fold
title, a section's title, a badge, or a linked title, keeps its own behavior instead and shows a
`pull_requests` code span as plain code, so a mention there is not linked, and a diagram's node and
edge labels drop the backticks.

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
