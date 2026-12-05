# Dashboard Spec

`scripts/render.py` enforces this shape; it is declared once in `scripts/` (enums in `models.py`,
shapes in `render.py`), which also generates the app's TypeScript types.

## Top level

Required: `title` (the name plus "Dashboard", such as `Garden Dashboard`), `topic` (what this render
covers in a few words), `icon`, `updated_at` (ISO 8601), `pages`. The page's own name is
"`title` - `topic`". Any other field may be absent, which leaves its part out.

| Field | Shape |
| --- | --- |
| `subtitle` | One line under the title on the first page only; other pages show their own `subtitle` or none. |
| `status` | `{label, tone?}`: navbar badge. While any question is `open`, the renderer shows `Waiting on you` (`warning`) there and as the Proposals page's `status`; a spec that sets either then is refused. |
| `notice` | `{title, body, tone?}`: a banner on every page for the one thing the reader must see first. |
| `progress` | `{value: 0–1, label, detail?, segments?}`: a double-width stat card with a bar. `segments` `[{label, details?, tone?, weight?}]`, one block per unit of work in order, `weight` a whole number ≥ 1 (default 1), label and details in a tooltip. |
| `metrics` | `[{label, value, detail?}]`: at most four stat cards. |
| `pages` | `[{title, icon, layout?, subtitle?, status?, progress?, locked?, sections}]`. The first is `Overview` (icon `overview`), which shows the progress and metrics. `Proposals` (icon `proposals`) comes right after it and is the only page holding `questions`, in tabs and dialogs too. A `locked` page has `sections: []` and its link can't open. `status` shows as a dot after the page name. `layout` `columns` (default) gives boards, tables, outlines, trees, tabs, diagrams, figures and timelines a full row and flows the rest into columns; `rows` gives every section a row. |
| `references` | `[{text, url?, details?}]`, exactly one of `url` and `details`: each whole-word `text` anywhere becomes a link or opens `details` (one section) in a dialog — except in the navbar, page heading, stat figures, badges, segment tooltips and a dialog-opening row's first cell. |

`icon`: `overview`, `proposals`, `progress`, `board`, `checklist`, `list`, `chart`, `activity`,
`compare`, `diagram`, `document`, `guide`, `legal`, `shield`, `people`, `data`, `package`, `release`,
`pull-request`, `settings`, `alert`, `check`, `calendar`. The dashboard's and every page's icons all
differ.

`tone`: `good`, `warning`, `critical`, `accent`, `next`; omit for neutral.

`links`: `[{kind, label, url, state?}]` pills, `kind` one of `doc`, `code`, `diff`, `spec`, `config`,
`test`, `page`, `data`, labeled briefly (`export.py L40–L58`). Kind `pull-request` draws GitHub's
icon and color for its required `state` (`open`, `draft`, `merged`, `closed`) with the label alone
(`garden-api#42`); `state` is refused on any other kind.

`at`: an ISO 8601 timestamp, shown in the viewer's timezone on a 12-hour clock.

Every section takes `description` (one sentence) and `counted` (shows the item count of a `table`,
`notes`, `links` or `changes`) — set `counted` only on a list whose length changes with the work.

## Sections

| `type` | Fields | Items |
| --- | --- | --- |
| `board` | `title`, `columns: [{title, tone?, page_size?, items}]` | `title`, `detail?`, `status?`, `meta?`, `tag?`, `url?`, `at?`, `links?`; `status` `{label, tone?}` pill for what the column doesn't say; `tag`, `meta`, `at` share a small line |
| `questions` | `title`, `items`, `page_size?`, `group_label?` | `question`, `status` (`open`, `answered`), `context?`, `options?`, `recommendation?`, `answer?`, `meta?`, `at?`, `group?` |
| `links` | `title`, `items`, `page_size?`, `group_label?` | `label`, `url`, `detail?`, `status?`, `tone?`, `state?`, `group?`; with `state` (a pull request's) the label is `repository#number` and `detail` says what it does |
| `table` | `title`, `columns`, `rows`, `details?` | rows are string lists; `details` (one section per row) makes each row open a dialog |
| `notes` | `title`, `items` | strings |
| `changes` | `title`, `items`, `page_size?`, `group_label?` | `name`, `change` (`added`, `changed`, `removed`), `detail?`, `current?`, `proposed?`, `links?`, `group?`; added sets only `proposed`, removed only `current` |
| `outline` | `title`, `groups: [{title, items}]`, `expanded?`, `stacked?` (groups in one column, read in order), `collapsible?` (false: everything shown, title as label) | `title`, `detail?`, `current?`, `proposed?`, `tone?` (dot), `tag?`, `meta?`, `links?`, `points?` (bullets); at least one of `detail`, `current`, `proposed` |
| `tree` | `title`, `items`, `open_depth?` (default 1) | `label`, `detail?`, `tag?` (outline badge), `figure?` (right-aligned quantity), `status?` (pill), `meta?`, `tone?` (the dot), `children?`, `details?` (one section in a dialog from the label) |
| `tabs` | `title`, `tabs: [{label, sections}]` | a tab with `sections: []` is dropped; one tab left shows no bar |
| `figures` | `title`, `items`, `stacked?` | `image` (base64 data URI of SVG, PNG, JPEG, WebP or GIF), `alt`, `caption?` |
| `timeline` | `title`, `lanes: [{label, tag?, tone?, details?, bars}]`, `gaps?: [{start, end, label}]` | bar `start`, `end` (ISO 8601 with offset, end ≥ start), `tone?`, `label?`; a gap is a fixed-width hatched break for a pause, its length in its label |
| `chart` | `title`, `kind` (`pie`, `bar`), `items`, `total?` | `label`, `value` (≥ 0, one > 0), `figure` (as read, `3h 20 min`), `detail?`, `tone?`, `details?` |
| `diagram` | `title`, `nodes`, `edges`, `prs?`, `steps?`, `legend?` (`[{tone, label}]`) | node `id`, `label`, `detail?`, `pr?`, `change?`, `tone?`, `details?`, `target?`; edge `from`, `to`, `label?`, `step?`, `change?`, `tone?`, `details?`; pr `ref`, `url`; steps are strings |

- **Diagram:** a node sits in the frame of the `ref` its `pr` names; edges are numbered by `step`.
  `change` colors a box or arrow and the diagram draws its own legend for it, so `legend` only
  explains `tone`s. `target` names a same-page section outside tabs to scroll to. Every `pr`, `from`
  and `to` names a listed `ref` or node `id`; every `step` a position in `steps`.
- **Chart:** a pie holds the parts of one whole, at most eight, its shares adding to the whole;
  bars compare everything else. Untoned slices take distinct non-gray series colors; untoned bars
  share one color. Labels unique.
- **Timeline:** lane labels unique, each lane at least one bar; gaps never overlap, each lasts, at
  most ten.
- **Paging and groups:** `page_size` (whole ≥ 1) pages a board column, `questions`, `links` or
  `changes`. When one item sets `group`, every item and the section's `group_label` must too; two or
  more groups add a filter select with All.

## Validation

Every text field is a non-empty string; unknown fields are refused. `ref`s, node `id`s and reference
`text`s are unique. Every list holds at least one entry except board cards, a locked page's and a
tab's `sections`; a `tabs` section has at least one tab with sections and unique labels. Only
`http`/`https` URLs become links.

## Example

```json
{
  "title": "Garden Dashboard",
  "topic": "Search rewrite",
  "icon": "progress",
  "updated_at": "2026-01-05T14:20:00+00:00",
  "progress": {"value": 0.5, "label": "Overall progress",
    "segments": [{"label": "Index", "tone": "good"}, {"label": "Query"}]},
  "metrics": [{"label": "Time remaining", "value": "~20 min"}],
  "pages": [
    {"title": "Overview", "icon": "overview",
      "sections": [{"type": "notes", "title": "Notes", "items": ["Index format settled."]}]},
    {"title": "Proposals", "icon": "proposals",
      "sections": [{"type": "questions", "title": "Decisions",
        "items": [{"question": "Rank exact title matches first?", "status": "open"}]}]},
    {"title": "Changes", "icon": "pull-request",
      "sections": [{"type": "changes", "title": "Changes", "items": [{"name": "Query parser",
        "change": "added", "links": [{"kind": "pull-request", "label": "garden-api#42",
        "url": "https://example.com/garden-api/pull/42", "state": "open"}]}]}]}
  ]
}
```
