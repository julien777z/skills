---
name: use-dashboard
description: Render a dashboard spec into the shared HTML dashboard page and deliver it to the user. Use as a dependency whenever a skill delivers a dashboard page built from its data, so those dashboards share one look and the caller writes data, never HTML. Also owns every correction to a dashboard that would hold for any dashboard, such as how it looks, reads, counts or responds.
short_description: 'Turn a dashboard spec into the shared HTML page and deliver it.'
---

# Use Dashboard

A caller writes a JSON spec ([its shape](references/spec.md)); [scripts/render.py](scripts/render.py)
validates it and fills the shared page built from [app/](app/) (React, Tailwind, stock shadcn/ui on a
near-black neutral surface). The page is one self-contained file with its font bundled; diagrams use
Mermaid from jsDelivr, falling back to a text list of connections. It is dark unless the host sets
`data-theme="light"`, and renders every value as text, so data never runs as markup or script. A
dialog opens just below what opened it, at most 640 px tall (less in a shorter frame), scrolling
inside; nothing else is sized by viewport height. Content is left-aligned up to 72rem; navbar links
scroll sideways and fold into a menu below 1024 px.

A correction to one dashboard that would hold for any dashboard (how a figure is written, what is
clickable, which color means what, how text reads) belongs here; the calling skill keeps only what
concerns its own data. Split a correction that does both.

## Summary pages

A single-scroll summary (results, a report, a before-and-after comparison) uses its own renderer
instead of the shared app, in every harness: write a JSON spec and run
`python3 -B scripts/render_summary.py --input <spec.json> --output <page.html>`. The spec has
`title`, optional `eyebrow` and `lede`, and `sections`, each with a `type`, a `title` and an
optional `description`:

- `stats`: headline figures (`value` such as "−79%", `label`, `detail` such as "9,218 → 1,968");
- `bars`: `rows` of `label`, `before`, `after`, drawn to one scale with each row's change;
- `flows`: `columns` of `label` and `steps` (`text`, `note`, `state` `kept`, `removed` struck
  through, or `conditional` dashed);
- `table`: `columns` and `rows`, a cell being text or `{pill, tone, text}` with tone `good`,
  `warning`, `critical`, `accent` or `next`;
- `list`: `items` of `lead` and `text`.

Include a section only where it has something to show. Every value renders as text. **Render**'s
look-over applies before delivery. In T3 Code, deliver the page through `html_render` as
[its harness file](references/harnesses/t3-code.md) says. In a harness without an inline renderer
(Claude Code, Codex), the page is a standalone file delivered by that harness file's route, without
`--fragment` or `--compress`, which apply only to the shared app. The shared app stays for
multi-page dashboards a reader navigates.

## Making a dashboard

Read [the design rules](references/design.md) before writing a spec or judging a render: page order,
which section answers which question, pills, tones, figures and durations, text, names and sources.
A spec never carries a credential, token or secret.

## Previews

A preview, sample or test render uses one invented scenario — a fictional product, repositories,
people, pull request numbers, environments and dates in a domain sharing nothing with the user's
projects — and every value comes from it; links point at `example.com`. Fill every page the caller's
skill defines, consistent across pages. `topic` is `Synthetic Preview`; the subtitle names the
made-up task.

## Render

1. Write the spec and page under the task's `.agent_sources/`; a dashboard of a subject that outlives
   the session keeps them in its own folder under `$XDG_STATE_HOME` (default `~/.local/state`). Copy
   to the host's scratch directory only when the delivery route reads from there alone.
2. `python3 -B scripts/render.py --input <spec.json> --output <page.html>` (add `--fragment` and
   `--compress` when the harness file says). It prints the path or names the first bad field and
   exits non-zero. The first render after an app change builds it with npm into
   `$XDG_CACHE_HOME/use-dashboard` (Node.js 20+, npm registry access).
3. Keep one output path per dashboard. An open local copy picks up a new render's data in place
   through `<page>.update.js`; only an app change reloads it.
4. **Look it over yourself before delivery** — never a subagent. Render to a working copy, open every
   page, entry and dialog, and judge as the user will: does it make sense, are colors, pills and
   labels standard, names exact, times in two largest units, and is anything raw, repeated,
   confusing or contradictory (an internal ID or path as a label, a name in both label and tag).
   Fix the spec or the caller's data and re-render; only a clean page goes to the delivered path.

Change a delivered dashboard only by re-rendering its whole spec, never by editing its HTML. Change
the page only in `app/`: new parts are stock shadcn components (`npx shadcn@latest add <component>`
into `app/src/components/ui/`, kept as generated); custom markup or CSS only where none fits, removed
once one does. After an app or spec change run `npm ci` then `npm run check` in `app/`.

## Delivery

Render and deliver only when the user asks (the building skill or in words), on a schedule that
skill states, or at a workflow step that shows one — never on its own after finished work, a merge
or a changed record. Every render shown to the user goes through this section, previews included; a
screenshot is a capture, never delivery, and a local file never replaces the harness's route.

- **Built-in routes first.** Use what the harness renders itself (an inline renderer, its theme)
  before a published page or a browser.
- **One published page per dashboard.** Update the link already published for its purpose; a new
  look or new data is still the same dashboard. *Session work* searches only the caller's task state
  and this session, and never updates another session's page. *A subject that outlives the session*
  also searches the user's published pages by title and topic, and reads one before publishing to
  confirm it can be updated (else publish new and say why).
- Record each new link or opened local page where the caller keeps task state.
- A dashboard an earlier session delivered through a route this harness lacks is delivered here by
  this harness's route; say in one line that the earlier link stays at its last version.

The harness is the app the user reads in (T3 Code runs Claude Code and Codex inside it), never the
agent runtime; use the same route for every update.

| Harness | Routes |
| --- | --- |
| T3 Code | [references/harnesses/t3-code.md](references/harnesses/t3-code.md) |
| Claude Code (terminal, desktop, web) | [references/harnesses/claude-code.md](references/harnesses/claude-code.md) |
| Codex | [references/harnesses/codex.md](references/harnesses/codex.md) |

The last route everywhere is the user's own browser through `use-browser`'s **Showing A Local Page**
— only when the harness's routes are unavailable or refuse, never beside one that worked; failing
that, send the file or give its absolute path.
