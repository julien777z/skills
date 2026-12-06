---
description: Apply when building or changing shared surfaces, page layouts, spacing, responsive behavior, navigation, controls, dialogs, or flows in React.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
- '**/*.jsx'
---

# React Layout

## Shared Surfaces

- A repeated section, menu, input, loading state or action is extracted from its working owner into
  a generic shared component; local ones supply content and pick a variant, never recreating
  structure, styling, fetching or interaction.
- Before editing a shared component or hook, search every surface that renders it. A change to a
  shared mechanism lands in the same change on every surface rendering it and every
  sibling (a document's variants, a record's create and edit, one surface for two audiences). A page
  left behind is a defect unless the pull request names it and why. A user's correction to one page
  spreads only when they make it a rule or give a reason that holds everywhere.
- A surface doing for one audience what a sibling does for another takes the sibling's component,
  placement, size and controls; only content differs. Read the sibling first.
- A recurring interaction (selecting, changing, removing items) follows comparable screens' placement
  and viewing/editing split.
- Verify the whole rendered surface at every responsive mode and in every shell it renders in: each
  control's purpose, count, accessibility and behavior, including computed styles that keep
  alternatives exclusive. Fix duplicated or wrongly visible controls at the shared owner.

## Layout and Spacing

- A page takes its kind's content frame from a layout component: a centered column for a page passed
  through to finish one task (flow step, standalone form, confirmation), full width for a navigated
  page. Pages never set their own width, centering or outer padding.
- Application text stays within the product's heading scale; display type is for marketing pages.
- Check padding on every touched screen at every width against one spacing scale; fix it in the
  owning component, never with page overrides.
- Headers, toolbars and footers take their own flex or grid row; absolute chrome hides content.
  Sticky headings leave content readable.
- A surface is as tall as its content, empty states included, with no filler pushing a control down.
  Paired surfaces split width evenly (except a main area beside a rail) and end level by balancing
  content, never stretching. Overflow scrolls inside a maximum height; fixed heights only for charts,
  maps, media, or reader- or viewport-sized sections.
- Size interactive content for its values: sections keep their frame width, control groups stay
  bounded, tables get their columns' room. Never squeeze values until they wrap, truncate or shrink;
  what to hide when narrow is the user's call. Keep established control sizes; don't shrink the
  section or add a new peer-section row. At narrower widths, wrap or stack related content and
  controls, keeping values readable, context visible, labels accessible and each action with its
  content.
- Align paired editable and read-only values on the same row.
- An overflowing frame always shows its scrollbar, overlay platforms included (shared scroll
  component), over general advice to hide scrollbars.
- A stacked table row left-aligns each value under its label; only "⋯" takes the right edge.

## Navigation and Access

- Navigation decides who reaches a page, and the same check refuses to serve it: an address the
  viewer's role, plan or permissions don't offer redirects home, except a feature a higher plan
  includes, which is offered locked (next bullet), never redirected. A "this page is for…" or "no access"
  screen is deleted; its check becomes the redirect.
- A feature the plan lacks is shown working: free actions usable, paid controls disabled and refused
  by the server, never a sentence saying it's missing. At the limit, create stays disabled with a
  tooltip linking the plan allowing more; one notice by the upgrade action lists what it unlocks.
- A collapsing menu button is for phone and tablet; a desktop bar fills the frame, then scrolls.
- Settings is the last navigation group; workspace settings precede the reader's own account.
- A finished flow leaves the navigation and redirects home: a toast at most, or a pending banner while
  a decision is awaited, never a status page. An external service's return page stays as its last
  step.
- Offer only what applies to this reader: omit the item, keeping its section while anything remains.
  Don't ask a field the context fixes; show its value as text where it matters.

## Controls and Actions

- Page actions (create, import, a mode toggle) sit directly above their content, below banners and
  failures, never in the header; the layout owns that order. Item actions stay with their item; never
  move a contextual action to a detached row.
- One control per destination or action; duplicates go or become text.
- A row that opens its record is the control (click, Enter), without Edit or View buttons; its other
  controls act without opening it.
- Row actions go in one "⋯" menu at the end, destructive last; row-content controls (role picker,
  switch) and remove buttons on form entries stay inline.
- A graver action is set apart: last below a divider, or separated in a button group. A shared red
  tone doesn't tell two destructive actions apart.
- No button beside a field for what editing does: an in-place edit shows save alone; Escape or
  leaving cancels. A clear "×" inside a search field is fine.
- Hover and focus hints use the product's one tooltip, keyboard-reachable when it holds a link.
- Action rows sit together: on a page bottom-left, primary last; in a dialog bottom-right, primary
  rightmost, cancel beside it; centered only under centered content. A dialog pointing to one next
  step shows it alone; one collecting input, payment or confirmation keeps cancel. A control beside
  a heading, in a toolbar, at a table row's end or in a floating save panel follows that layout.

## Dialogs and Flows

- A flow starts at its first question; intro steps go, their needed context becoming one or two
  sentences in the first step's description. A one-step flow is a page without a stepper. This holds
  over onboarding advice to open with a welcome screen or concept tour.
- Multi-step flow steps are pages in the flow's chrome, never dialogs; one form serves both the page
  and the dialog.
- A short-form record is created in a dialog from its list; a create page is for document-like
  records.
- A dialog takes the smallest scale width fitting its widest control group (add a scale step, never a
  custom width); an option grid keeps its scanning width.
- A dialog holds one form; choosing between forms happens on the trigger menu, never tabs inside. A
  field the form submits (a type selector) stays inside the dialog.
- Step footers put "Back" at the start and the forward action at the end, or a lone forward action at
  the start, labeled "Next", then "Submit" on the last step, never by content ("Save address"),
  whether or not each step saves as it advances, and over general advice to name a button for its
  action.
- "Next" only moves on. A required action (linking, uploading) gets its own button in the step, with
  "Next" disabled until done; steps never auto-advance.
- Every page, state pages included, renders in the product layout with headed, described sections
  holding what the reader needs next (the record, its status, and the action in the section footer);
  never a lone centered label and button, or a card under stale chrome. A confirmation thanks the
  reader, marks the success (never a neutral status panel), says what they have and what comes next (never "appears here"), and ends on one action
  back to where they started, or home. The unknown-address page is a centered message outside the
  navigation with one action home.
