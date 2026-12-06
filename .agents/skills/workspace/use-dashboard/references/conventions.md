# Conventions

Contents: **Page Order**, **Pull Requests And Sources**, **Folding, Counts, Pills And Tones**,
**Decisions**, **Diagrams, Filters And Diffs**, **Review Before Delivery**.

## Page Order

A dashboard that proposes work for the user to approve keeps one page order, adapting titles to its
domain and leaving out a page or section its evidence cannot fill:

1. **Overview**, in this order: a `Summary` `notes` section with the problem, the intended outcome
   and the proposed result in one to three items, `wide`; a `Next step` `notes`
   section naming the pending action, which is settling the open decisions while any remain and
   otherwise the exact reply that approves, `wide`; then the page's other sections, such as related
   pull requests; and a `Sources` `links` section of the sources the proposal rests on. `metrics`
   count the proposal's scope and its open decisions.
2. **Proposals**, titled exactly that and never `disabled`, so the reader can review the result
   while decisions are open. It holds everything the dashboard proposes: the proposed result
   itself, such as a plan, a draft or a table of changes, every decision that shaped it, and every
   alternative proposed for one, none of them on a page of their own or one titled otherwise; see
   the decision rules below. It is the one page with `highlight: true`, and it holds, as its tabs,
   what the reader reviews alongside the result, such as issues found in it, with comments on the
   result in its `aside` so they stay beside every tab.
3. The pages of evidence behind the result, such as validation, risks or a catalog.
4. The page that carries the result out, such as Publish or Apply, last. It is `disabled` while any
   decision is open, with a reason that counts them, and lists the destination and the checks that
   run before the action.

## Pull Requests And Sources

Show every pull request the way the code host does: list pull requests in a `links` section with
each one's `state`, so it draws that state's pull-request icon, its review as `status`, such as
`Approved` toned `good` or `Changes requested` toned `warning`, and its changes as `items`; give a
subject or heading that stands for one its `pull_request` state; and frame diagram nodes by the pull
request that changes them through `prs`. A pull request that marks an item, such as one already
changing it, appears as its `pull_requests` badge after the item; one mentioned inside running text
links its short `repo#number` reference. Never show a pull request as a colored pill. Every web
link, a `links` row included, takes the standard link color, never body text color.

A `Sources` section, listing what a page's content rests on, is always that page's last section,
the way citations close a paper; on a columns page it shares the last row with the section before it
when that section is not wide, at `weight` 1 beside that section's `weight` 2.

## Folding, Counts, Pills And Tones

Every section, table, tree and changes list included, folds from its header, and the fold state
lives in the URL hash beside the filters. Sections open expanded; set `collapsed: true` on a long
section, over about ten entries, that holds detail behind what the page asks the reader to act on,
such as a full catalog or a per-item breakdown. Leave small summary cards and what the reader acts
on open.

Count a section's entries only when the count tells the reader something, such as how many table
rows, decisions, findings or pull requests there are; give any other section, such as steps that
are already numbered, `hide_count: true`. A tab that holds items the reader
acts on, such as issues, comments, or risks, shows their count as its `badge` when it has any, and
the section inside it that lists them takes `hide_count: true`, so the count shows once; a tab that
holds reference material, such as a glossary, shows none.

Pill only what a reader scans a list for, such as a status or the action an item asks for. Leave a
label as text, or out, when every item in its list would carry it, when its heading or position
already says it, or when a neighboring pill or the text already does. Give pills that can appear in
the same section, or on one item, different tones, so the reader tells them apart by color.

Use a state tone, `good`, `warning`, `critical`, `accent`, `done` or `neutral`, only for a status
or a severity, never for a category such as the service, team, or layer an item belongs to; a
category pill takes one of the palette hues the [spec](spec.md) lists for pills instead.

Show every status, such as new, done or waiting, as a pill: in a status field such as `status`,
`badge`, `tag` or `notice` where the shape has one, and otherwise as a `pills` label written as
inline code next to the item it describes. Place a pill on the line of the text it describes, after
that text. The top bar's `status` badge, and a page's `status` dot after its tab title, appear
only while they report state that needs the reader's attention, such as unresolved issues, an open
decision, or a blocker, and are left out otherwise. Identifiers, versions, heads, counts and other
facts go in the page body, so a dashboard with nothing needing attention has no status badge.

## Decisions

A page that waits on the user's choice presents it as a decision, never as blocked or failed work.
While any decision is open, `status` is `Decisions needed`, toned `warning`. The Proposals page
opens with a `Decisions` `questions` section, ahead of the result, holding every decision, open
ones first: each `open` item states in `context` why it was raised and what each option changes
and gives its `recommendation`; each settled one is `answered` with the user's choice, or `settled` with the
option the evidence decided, as its `answer`. Present each choice as its own list entry, never as
prose: every option is one numbered entry and the recommendation is marked `Recommended` on its own
line, and a `context` that makes more than one point is a list, one point per entry, shown as
bullets. A decision whose options a `tabs` section compares
names that section in `meta` and omits `options`, and other text refers to each option by its tab's
title. Any other decision lists its `options`, which render as a numbered list. Each option's text
says what the option is, with no label of its own, and any text on the page that refers to an
option by number, such as the recommendation, a tab or another section, uses its list position, so
one option has one number everywhere. One `tabs` section follows per compared choice, one tab per
option, each badged with the first that applies:
`Selected` toned `good`, `Recommended` toned `accent`, else `Open` toned `warning`, with `active`
the highest-ranked tab. Title each tab with the option's name in one to three words, never a label
that stands for it, such as a letter or a number, so the row stays scannable. Each tab opens with
an `Option` `notes` section stating the option in full, then an
`outline` with `Strengths` and `Costs` groups, leaving out an empty one, and a `diagram` of the
option when the options differ in flow. A board column or metric that groups work waiting on those
decisions is titled `Decisions needed` and toned `warning`. Keep `critical` for removals,
exclusions, and failures no choice by the user resolves.

## Diagrams, Filters And Diffs

Draw a `diagram` for a flow among a handful of parts. Show a hierarchy, such as a dependency tree,
as a `tree` section, a nested Markdown list in a `markdown` section, or an `outline`: one parent with
many children draws as a fan of crossing arrows that cannot be read. Put what a reader consults about
one table row, such as its full breakdown, in its `details` section rather than in the row itself,
and what belongs under a `tree` entry in its `children`, which expand in place. Tree children
render as bullets, and a child is never more prominent than its parent: no larger, bolder or
brighter than the parent's title.

Filter controls look the same at rest, on hover, when focused and when open: one border with one
radius, which only takes the theme's focus color when focused, with no ring drawn outside it, no
browser outline over it and no shift in size, and an option list in the theme's colors.
A dropdown's chevron keeps inner padding from the right border, and its text never runs under it.
Every top-bar tab draws the same box, with the same size, padding, radius, position and fill,
whether it is selected, unselected, highlighted or carries a status dot; only its text color and
underline change. The top bar wraps its tabs onto another line on a
narrow screen, so every tab stays in view without scrolling sideways.

Title a page, tab or section that shows a plan or proposed changes `Proposals`, never `Changes` or
`Proposed changes`.

Write differences between two versions of a prose artifact, such as a skill, rule or document, as
short bullets naming what each side has that the other lacks. In any Markdown list, nest each action
or fact as its own sub-bullet under the item it belongs to instead of joining several on one line.
Mark what a bullet is, such as an action to take or a side of a difference, with a `pills` badge.
In a tree of proposed changes, a leaf that changes something that already exists states the change,
and a nested muted child starting `Now:` states in at most 95 characters what it does today; a leaf
that only adds or only removes something gets no `Now:` line. A tree entry's `detail` that opens
with a one- or two-word label and a colon, such as `Now:` or `Caveat:`, shows that label in bold.
Keep a `diff` section for changes the reader judges line by line, such as code or an exact edit to
approve.

## Review Before Delivery

The agent that rendered the page reviews it after the checks pass and before any delivery. State
the reader's goal in one sentence, then view every tab at 1440 and 390 and answer each question in
writing:

- Can the reader reach the goal from what they see?
- Does every filter, pill, column and line earn its place?
- Is the text plain, scannable and complete, with nothing truncated and no noise such as restated
  names, paths or counts?
- Does every summary and leaf name the concrete case it covers, such as the rule or behavior it
  changes, rather than a vague category such as "hard calls" or "various fixes"?
- Do the filters, labels and casing look like a normal website?
- Are large sections collapsible, and is the action obvious?
- Are lists and choices shown as bullets, with children no louder than parents?
- Click every filter: do focus and open states look clean?
- What would confuse or annoy the reader?

Fix every no, render again and review again. The page is done only when every answer is yes.
