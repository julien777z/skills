---
description: Apply when building or changing loading states, refresh and revalidation, banners, toasts, error reporting, or status tone in React.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
- '**/*.jsx'
---

# React Feedback

## Loading and Updates

- A shared page section shows one noninteractive skeleton until every request for its initial
  content resolves, then reveals it whole: content, empty or error. Nothing is called missing until a
  request said so.
- Refresh, revalidation, pagination and retries keep the settled view, controls and layout mounted.
  Timer reads refetch the resource, never the route. Keep Suspense boundaries mounted; run suspending
  updates in a transition; stage a suspending external-store update until it can render. While an
  update is pending, unrelated controls stay enabled and action labels stay in place; automatic
  refresh keeps running.
- After a successful load, retry transient refresh failures silently and keep the data, unless a
  response establishes loss of the subject or access. Undismissed feedback stays through retries; a
  dismissed repeat stays dismissed; a materially changed failure is new. Missing data alone can't
  tell a first load from a retry.
- Validate slow cold and repeated loads (populated, empty, failed), recovery, transient failure then
  success, same and changed failures after dismissal, and a definitive failure's route.
- State that changes on its own (a status, job progress, others' edits) is current on load,
  revalidated in the background if preloaded, and updated in the background while it can change,
  without shifting the reader's position. End-user pages have no Refresh control; retrying a failed
  action or load, state-changing controls and staff tools are fine.
- Tabs, disclosures and row actions load with the page, after visible data, and are reused on open;
  row actions preload only shared or inexpensive data, costly per-row reads following the next
  bullet. An action opening another window hands it the data. Verify starting on another tab,
  caches empty.
- A navigating click shows the destination at once. Load it ahead on pointer rest, focus or a cheap
  link in view; for costly destinations, only the signaled row. After about 200 ms its frame and
  skeleton replace the page: a preloaded destination never flashes a skeleton, and the old page
  never lingers past the delay. Each waiting route segment owns its loading boundary; independent
  requests start together. Time hover and cold clicks against a slowed backend.

## Banners, Toasts and Errors

- A boxed banner only when the reader must act, something is wrong, or their submission awaits a
  decision; other information is a slim notice (one line, soft tint, no border). Success shows at
  most a toast; delete dismissible "done" banners and their stored dismissal.
- A toast reports a result the page doesn't show, or a flow's completion; none between steps, never
  repeating on-screen text or claiming what didn't happen.
- Account and workspace banners show only on top-level pages, decided by navigation level in one
  place; one explaining why this page's actions are refused shows wherever they are.
- At most two non-error banners per surface; errors may coexist. Fix states that shouldn't coexist at
  their owner; more than two legitimate ones go to the user with alternatives, rendered as is
  meanwhile, never combined or hidden. Verify an approved fix at the transitions producing it and on
  the whole resulting surface.
- A whole-subject state (suspended, read-only) is one persistent top banner; sections show what they
  can; failures report alongside it.
- A refusal of a field's value is its inline error, cleared on change. Every other failed action
  reports the API's human-readable reason (or the generic fallback) through the shared bottom
  notification owner, never a new banner, modal or stack. Locally known prerequisites checked before
  an action starts follow the React copy and forms rule's **Forms**. Classify by intent, not status
  or method.
  Keep entered values, the original notice with its state and remedy, and unrelated errors; release
  pending state and restore the retry controls.
- One message, one error: never several problems joined into one string, list or summary. One
  inline error per field, each field its own; a form failing on several fields reports each on its
  field, never in one combined banner; independent failures each needing a banner or notification
  get one each. Joining two messages to show both is the same defect.
- A full-page error replaces content only when the whole subject is unavailable: specific reason,
  applicable recovery actions only, navigation kept, short heading, body-text explanation, no
  duplicate banner.
- A load failure on a usable surface is a persistent, dismissible shared error banner with retry in
  the page's top error area, naming what failed: never feature-local error text, a banner inside a
  section, row, card or save panel, or a toast. In a dialog it sits atop the fields; a dialog that
  only states a prerequisite never opens on unloaded data, and its load failure reports on the page,
  worded as an error rather than the dialog's explanation. It never replaces a heading or
  description.
- Scroll a new or changed load-failure banner into view, inside dialogs too, never on ordinary
  edits; verify it in the real viewport.

## Tone

- The destructive tone marks only failures, refusals and irreversible removals. Rejecting a submission
  is neutral, beside its counterpart; a non-error blocking state (a hold, a limit) takes the warning
  tone, and a neutral status the neutral one, on badges, banners and text alike.
