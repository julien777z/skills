---
name: use-dashboard
description: Render a dashboard page from a JSON spec, or from a skill's own React page built on the shared shadcn component set, and deliver it to the user. Use as a dependency whenever a skill delivers a dashboard page, so every dashboard shares one look and the caller writes data or its own page from shared components, never HTML. Also owns every correction to a dashboard that would hold for any dashboard, such as how it looks, reads, counts or responds.
short_description: 'Turn a dashboard spec or a custom page into the shared HTML page and deliver it.'
---

# Use Dashboard

Every dashboard is a React page built from one shared shadcn/ui component set in
[resources/web/](resources/web/), written by [scripts/main.py](scripts/main.py) to one static file
that opens offline, follows the system's dark or light preference, stacks on a phone, and renders
every value as text, so data never runs as markup or script. Diagrams use Mermaid from jsDelivr,
falling back to a text list of connections.

A correction to one dashboard that would hold for any dashboard (how a figure is written, what is
clickable, which color means what, how text reads) belongs here; the calling skill keeps only what
concerns its own data. Split one that does both.

## Summary pages

A single-scroll summary (results, a report, a before-and-after comparison) uses its own renderer
instead of the shared page, in every harness, taking the theme of a harness that renders it inline:
run `python3 -B scripts/render_summary.py --input <spec.json> --output <page.html>`. The spec has
`title`, optional `eyebrow` and `lede`, and `sections`, each with a `type`, `title` and optional
`description`:

- `stats`: headline figures (`value` such as "−79%", `label`, `detail` such as "9,218 → 1,968");
- `bars`: `rows` of `label`, `before`, `after`, drawn to one scale with each row's change (`new` for
  one growing from zero), optional `before_label`, `after_label` and `note`;
- `flows`: `columns` of `label` and `steps` (`text`, `note`, `state` `kept`, `removed` struck
  through, or `conditional` dashed);
- `table`: `columns` and `rows`, a cell being text or `{pill, tone, text}` with a state tone
  (`good`, `warning`, `critical`, `accent`, `done`, `neutral`), optional `note`;
- `list`: `items` of `lead` and `text`.

Include a section only where it has something to show. Values render as text; a bad spec fails
naming the field path. **Render**'s review applies. T3 Code shows it through `html_render`
([its harness file](references/harnesses/t3-code.md)); elsewhere it is a standalone file delivered
by the harness file's route. Multi-page dashboards use the shared page.

## Making a dashboard

Read [the design rules](references/design.md) and [conventions](references/conventions.md) before
writing a spec or judging a render: page order, sections, pills, tones, figures, filters, text,
names, sources, pull requests, decisions, and the review questions. A spec or app data never
carries a credential, token or secret.

## Previews

A preview, sample or test render (a caller's layout, a page before real data, a change to the
shared page) uses one invented scenario — a fictional product, repositories, people, pull
request numbers, environments, settings and dates in a domain sharing nothing with the user's
projects — and every value comes from it; links point at `example.com`. Fill every page the
caller's skill defines, consistent across pages. Its title names it a synthetic preview; the
subtitle names the made-up task.

## Render

1. Write the spec in the shape [the spec](references/spec.md) and [its sections](references/sections.md)
   define, under the task's `.agent_sources/`; a dashboard of a subject that outlives the session
   keeps it in its own folder under `$XDG_STATE_HOME` (default `~/.local/state`). A large spec is a
   folder, one file per page or section and a rows file per long table (**Spec Files**), so a change
   to a few rows is a few lines in one file.
2. Note whether a page is already at the output path (delivery opens a page on its first render
   there). With Node.js 20+ and npm and Python 3.11+, run from this skill's directory:

   ```bash
   python3 -B scripts/main.py --input <spec.json or folder> --output <page.html> --layout <dir>
   ```

   Add `--fragment` when the host wraps the page in its own document. It prints the written path, or
   names the first bad field or failed build step and exits non-zero. `--check` in place of `--output` only validates, so a caller can vet spec content it
   embeds in its own page. The first render of a version builds the template with npm into
   `use-dashboard/` under `$XDG_CACHE_HOME` (default `~/.cache`), about a minute.
3. Read every screenshot `--layout` saved: each page at desktop and phone width, folded and fully
   expanded, light and dark, a page taller than 8,000 px in numbered parts. The run fails on layout
   defects it names (a wrapped or cut pill, overflow, clipped text, a hidden node, an edge crossing a
   box, uneven rows, mixed link cells, a label in two colors); fix each, and anything else wrong, and
   render again.
4. **Review the page yourself before delivery** — never a subagent; a passing check is never
   completion. Write the reader's goal in one sentence from the caller's purpose (a caller that
   delegates rendering hands it over). View every tab top to bottom at 1440 and 390 as viewport-sized
   crops, click every filter, and answer each question in
   [the review](references/conventions.md#review-before-delivery) in writing. Fix every no, render
   and review again; only a clean page is delivered.
5. Keep one output path per dashboard, with its `<page>.version.js` beside it. While visible, the
   page loads that file every 15 seconds and reloads only when its content stamp changed and the
   reader is not selecting, typing or using a menu or dialog, keeping folds and sideways scroll; a
   `--fragment` page never checks.

Change a delivered dashboard only by re-rendering its whole spec or data, never by editing its HTML.

## Render a custom page

A skill whose page needs more than the spec renders its own React page from the shared components
with `scripts/main.py --app`; read [custom pages](references/app.md) before writing one.

## Delivery

Render and deliver only when the user asks (the building skill or in words), on a schedule that
skill states, or at a workflow step that shows one — never on its own after finished work, a merge
or a changed record. Every render shown to the user goes through this section after **Render**'s
review, previews included; a screenshot is a capture, never delivery, and a local file never
replaces the harness's route.

- **Built-in routes first.** Use what the harness renders itself (an inline renderer, its theme)
  before a published page or a browser.
- **One page per purpose.** Each published or opened page is a `dashboard` artifact in the task notes
  (`session-ledger`) holding its `purpose` (a short phrase, such as `weekly release review`), `link`
  and `publish_target` (the route, and for a hosted copy its tool or repository, branch and
  directory). Before publishing, look the purpose up and update that entry's page and target; only a
  new purpose gets a new page. New looks, data or inputs keep the purpose, link and target.
  *Session work* searches only this task's entries and never updates another task's page. *A subject
  that outlives the session* also searches every task's entries and the user's published pages by
  title, reading one before publishing to confirm it can be updated (else publish new and say why).
- Publish plain HTML, never a host's own dashboard page type.
- A copy published elsewhere (a hosted static page) is recorded in the same entry and republished on
  every render, without asking; a copy that can't be updated is left as is. Committing it follows the
  GitHub rules. What the dashboard presents keeps its own approval step.
- A dashboard an earlier session delivered through a route this harness lacks goes out by this
  harness's route; say in one line that the earlier link stays at its last version.

The harness is the app the user reads in (T3 Code runs Claude Code and Codex inside it), never the
agent runtime; use the same route for every update.

| Harness | Routes |
| --- | --- |
| T3 Code | [references/harnesses/t3-code.md](references/harnesses/t3-code.md) |
| Claude Code (terminal, desktop, web) | [references/harnesses/claude-code.md](references/harnesses/claude-code.md) |
| Codex | [references/harnesses/codex.md](references/harnesses/codex.md) |

The last route everywhere is the user's own browser through `use-browser`'s **Showing A Local Page**
— only when the harness's routes are unavailable or refuse, never beside one that worked; it opens on
a first render at a path, or when the user asks to see the page; other renders only rewrite the file.
Failing that, send the file or give its absolute path.

## Recovery and output

Fix a bundled script failure, wrong output or wrongly rejected input in this skill's scripts, data or
instructions, then rerun the step; report an outside cause (a missing credential, an outage) with its
exact message. Give the user what the route delivered — the link, the sent page, or the absolute path
as a clickable file link with any fallback command `use-browser` returned — and each republished
copy's link, or its exact error.
