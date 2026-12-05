---
description: Apply when building or changing shared surfaces, page layouts, spacing, or responsive behavior in React.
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
- A change to a shared mechanism lands in the same change on every surface rendering it and every
  sibling (a document's variants, a record's create and edit, one surface for two audiences). A page
  left behind is a defect unless the pull request names it and why. A user's correction to one page
  spreads only when they make it a rule or give a reason that holds everywhere.
- A surface doing for one audience what a sibling does for another matches the sibling; only content
  differs.
- A recurring interaction (selecting, changing, removing items) follows comparable screens' placement
  and viewing/editing split.
- Verify the whole rendered surface at every responsive mode and in every shell it renders in: each
  control's purpose, count, accessibility and behavior, including computed styles that keep
  alternatives exclusive. Fix duplicated or wrongly visible controls at the shared owner.

## Loading and updates

- A shared page section shows one noninteractive skeleton until every request for its initial
  content resolves, then reveals it whole: content, empty or error. Nothing is called missing until a
  request said so.
- Refresh, revalidation, pagination and retries keep the settled view, controls and layout mounted.
  Timer reads refetch the resource, never the route. Keep Suspense boundaries mounted; run suspending
  updates in a transition; stage a suspending external-store update until it can render.
- After a successful load, retry transient refresh failures silently and keep the data, unless a
  response establishes loss of the subject or access. Undismissed feedback stays through retries; a
  dismissed repeat stays dismissed; a materially changed failure is new. Missing data alone can't
  tell a first load from a retry.
- Validate slow cold and repeated loads (populated, empty, failed), recovery, transient failure then
  success, same and changed failures after dismissal, and a definitive failure's route.
- State that changes on its own (a status, job progress, others' edits) updates in the background
  without shifting the reader's position. End-user pages have no Refresh control; retrying a failure
  and staff tools are fine.
- Tabs, disclosures and row actions load with the page, after visible data, and are reused on open;
  an action opening another window hands it the data. Verify starting on another tab, caches empty.
- A navigating click shows the destination at once. Load it ahead on pointer rest, focus or a cheap
  link in view; for costly destinations, only the signaled row. After about 200 ms its frame and
  skeleton replace the page. Each waiting route segment owns its loading boundary; independent
  requests start together. Time hover and cold clicks against a slowed backend.

## Layout And Spacing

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
  what to hide when narrow is the user's call. Keep established control sizes.
- Align paired editable and read-only values on the same row.
- An overflowing frame always shows its scrollbar, overlay platforms included (shared scroll
  component).
- A stacked table row left-aligns each value under its label; only "⋯" takes the right edge.

## Navigation and access

- Navigation decides who reaches a page, and the same check refuses to serve it: an address the
  viewer's role, plan or permissions don't offer redirects home. A "this page is for…" or "no access"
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

## Controls and actions

- Page actions (create, import, a mode toggle) sit directly above their content, below banners and
  failures, never in the header; the layout owns that order. Item actions stay with their item.
- One control per destination or action; duplicates go or become text.
- A row that opens its record is the control (click, Enter), without Edit or View buttons; its other
  controls act without opening it.
- Row actions go in one "⋯" menu at the end, destructive last; row-content controls (role picker,
  switch) and remove buttons on form entries stay inline.
- A graver action is set apart: last below a divider, or separated in a button group.
- No button beside a field for what editing does: an in-place edit shows save alone; Escape or
  leaving cancels. A clear "×" inside a search field is fine.
- Hover and focus hints use the product's one tooltip, keyboard-reachable when it holds a link.
- Action rows sit together: on a page bottom-left, primary last; in a dialog bottom-right, primary
  rightmost, cancel beside it; centered only under centered content. A dialog pointing to one next
  step shows it alone; one collecting input, payment or confirmation keeps cancel.

## Dialogs and flows

- A flow starts at its first question; intro steps go, their needed context becoming one or two
  sentences in the first step's description. A one-step flow is a page without a stepper.
- Multi-step flow steps are pages in the flow's chrome, never dialogs.
- A short-form record is created in a dialog from its list; a create page is for document-like
  records.
- A dialog takes the smallest scale width fitting its widest control group (add a scale step, never a
  custom width); an option grid keeps its scanning width.
- A dialog holds one form; choosing between forms happens on the trigger menu, never tabs inside.
- Step footers put "Back" at the start and the forward action at the end, or a lone forward action at
  the start, labeled "Next", then "Submit" on the last step, never by content ("Save address").
- "Next" only moves on. A required action (linking, uploading) gets its own button in the step, with
  "Next" disabled until done; steps never auto-advance.
- Every page, state pages included, renders in the product layout with headed, described sections
  holding what the reader needs next; never a lone centered label and button, or a card under stale
  chrome. A confirmation thanks the reader, says what they have and what comes next (never "appears
  here"), and ends on one action back to where they started. The unknown-address page is a centered
  message outside the navigation with one action home.

## Banners, toasts and errors

- A boxed banner only when the reader must act, something is wrong, or their submission awaits a
  decision; other information is a slim notice (one line, soft tint, no border). Success shows at
  most a toast; delete dismissible "done" banners and their stored dismissal.
- A toast reports a result the page doesn't show, or a flow's completion; none between steps, never
  repeating on-screen text or claiming what didn't happen. Save stays disabled until a value differs.
- Account and workspace banners show only on top-level pages, decided by navigation level in one
  place; one explaining why this page's actions are refused shows wherever they are.
- At most two non-error banners per surface; errors may coexist. Fix states that shouldn't coexist at
  their owner; more than two legitimate ones go to the user with alternatives, rendered as is
  meanwhile, never combined or hidden.
- A whole-subject state (suspended, read-only) is one persistent top banner; sections show what they
  can; failures report alongside it.
- A refusal of a field's value is its inline error, cleared on change. Every other failed action
  reports the API's human-readable reason (or the generic fallback) through the shared bottom
  notification owner, never a new banner, modal or stack. Classify by intent, not status or method.
  Keep entered values and unrelated errors; release pending state.
- One message, one error: one inline error per field, each field its own.
- A full-page error replaces content only when the whole subject is unavailable: specific reason,
  applicable recovery actions only, navigation kept, short heading, body-text explanation, no
  duplicate banner.
- A load failure on a usable surface is a persistent, dismissible shared error banner with retry in
  the page's top error area, naming what failed: never feature-local error text, a banner inside a
  section, row, card or save panel, or a toast. In a dialog it sits atop the fields; a
  prerequisite-only dialog reports it on the page. It never replaces a heading or description.
- Scroll a new or changed load-failure banner into view, never on ordinary edits; verify it in the
  real viewport.

## Tone

- The destructive tone marks only failures, refusals and irreversible removals. Rejecting a submission
  is neutral, beside its counterpart; a non-error blocking state (a hold, a limit) takes the warning
  tone.
