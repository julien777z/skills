---
name: interface-doctor
description: Find and fix what a product's interface gets wrong for its reader in its text, forms and layout — idle text, route prose where a link belongs, refusals that pass a verdict or repeat input, system internals shown to end users, headings and dialogs out of shape, one thing under two names, forms that hide or mishandle input, content squeezed, truncated or hidden at a width, uneven surfaces, misplaced controls, banners, toasts and failures in the wrong place, and one thing drawn two ways. Use to audit a site's or app's interface copy, forms, layout or consistency, or one of its apps, pages or lenses. Run only when the user asks for it.
short_description: 'Find and fix interface copy, form and layout defects across a product.'
---

# Interface Doctor

An interface is judged by what its reader meets: the words on the page and the room each value
gets, at every width the product supports. This doctor reads the source for the first and the
rendered pages for the second. Run `doctor-protocol` with this rubric; every reviewer reads
[the lenses](references/lenses.md) whole. The React rules (`general-react.md`, `react-layout.md`, `react-feedback.md`,
`react-copy-and-forms.md`), `engineering-conventions`' product-copy reference and the repository's
own interface rules are the standard the lenses apply.

## Scope

- Web apps and shared UI packages. Native clients get the copy and form lenses from source, with no
  walkthrough.
- Inventory every end-user text wherever it is written (source, message catalogs, API and tool
  messages that reach users, constants and enums holding text, email and notification templates);
  team-only text (internal panels, operator tools, internal API messages) separately; and every
  form, dialog, multi-step flow, banner, notice, toast, empty or loading state and failure
  presentation with its owning shared component, or `none`.
- Exclude generated code and catalogs (fix the generator), vendored components, marketing pages
  (layout lenses only), legal text, and tests and fixtures, except fixture text restating a changed
  message, which moves with it.

## Pre-pass

- Tables: the copy table (text, slot, source line), the page list, and a component-use table. Copy
  searches run over the copy table's text column only. Source searches cover closed disclosures,
  truncation and line clamps, fixed pixel widths, breakpoint-hidden elements, hidden scrollbars, raw
  spacing, stretched buttons and autofill attributes, in each framework's spelling. Hits are
  candidates.
- The walkthrough, run once by the parent as one scripted loop (no subagent; `run-site`, with the
  browser `use-browser` selects): serve a local production build, load the scenario data, sign in as
  each role, and capture each page full-page at every `run-site` width including phone, dialogs at the
  smallest desktop and phone widths. It opens pages and dialogs and submits nothing. Cap at 120 rows
  unless the project sets another; past it, take top-level pages, flow steps, nested pages, then
  dialogs, and record the rest unwalked. A stack that won't start is repaired at its owner; if sign-in
  or the browser is impossible, record the walk as not run and judge from source.
- At each capture record: sideways document scroll, clipped, ellipsized or clamped text, wrapped
  button labels and cells, text present at the widest width but missing at this one, overflow with no
  visible scrollbar, full-width buttons, heading sizes, distance to content start, section padding and
  gaps, banners and toasts by tone.
- Reviewers read the captures; they never render again. A reviewer reads each capture whole, region
  by region, before its measurement rows, which narrow nothing.
- Rerun the walkthrough on the final head with the same rows, widths and roles, so every row has a
  before and after.

Measures, before and after: copy rows; search hits; pages walked and unwalked; captures;
sideways-scrolling pages; hand-built shapes; two-name and two-way items. Each fix lens reads zero at
the end apart from instances with a recorded `retained` disposition (`doctor-protocol`).

## Reviewers

Partitions follow app areas (their pages, the components only they render, their captures), at most
15 walked rows each; a shared UI package is its own partition, audited through the component-use
table. The cross-cutting reviewer owns Two Names, Drawn Two Ways and the whole-repository half of
Uneven Surfaces. The final review challenges kept and changed texts; fit fixes that squeezed,
shrank, truncated or hid instead; rows whose second capture differs with no recorded disposition;
retained truncations, fixed widths and hidden elements; and findings rejected because a rule's
example differed.

## Findings

- A finding's location is the source line that owns the defect — the shared component where one
  owns the shape. Source evidence quotes the text or code with its copy-table slot; rendered
  evidence names the capture, width, role, region and measurement row plus the source line.
- The proving check: the search or table check returns nothing for the row, or the capture and
  measurement read clean on the second walk.

## Boundary

- Change interface text, component and page source, the shared components that own a shape, and the
  variants or props a fix adds; add no feature, page or flow (`scope-of-change`, `pre-production`).
- Fix a rule-named defect on every page that has it, at the shared component owning the shape,
  moving every page that builds its own copy onto it.
- Correct wrong or inconsistent text: untrue labels, one thing under two names, messages that don't
  match what happens. Fix wrong refusal copy at the service that words it.
- Make content fit at whatever width the defect shows with a remedy that keeps every value
  readable; never squeeze, truncate, shrink or narrow.
- Decide routine presentation yourself and state it; follow a detail the user already decided on a
  page. The run decides — through `council` where checks can't — removing or hiding content that
  can't get room, large designed remedies, rewording correct text, which of two names or drawings
  wins, more than two non-error banners, and copy for unconfirmed product state. List every page a
  large remedy changes. Show layout, control and hidden-content decisions as before-and-after
  captures of representative pages at the widths where they differ, and wording as old and new text
  with one capture.
- Fix defects the walk meets that no lens names (a failed request, an error boundary, a wrong value).
- Guard a recurring shape structurally: make the shared component unable to take it (a mandatory
  description prop, no width or class prop), or add a lint rule where lint is configured.
- Hand-written class strings, wrapper components, file layout, hard-coded option lists and docs
  belong to other doctors and are named.

## Report

Pages walked and unwalked; counts per lens; changed pages with before-and-after captures; text
changes (old, new, slot); shapes moved to shared components; decisions; rule departures.
