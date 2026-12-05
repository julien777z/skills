# Interface Lenses

Each lens lists the shapes to flag and fix, then what stays. Run each over every page and text in
the partition and report every result.

## Idle Text

- Delete, or cut to the one needed thing, a description, hint or helper that restates the label,
  heading, control or value beside it.
- Delete statements of properties the reader takes for granted (secure, encrypted, private, safe,
  protected) where they act on nothing; of costs the reader isn't paying (free, no charge,
  included); and warnings about the reader's own ordinary action (logged, recorded, audited, make
  sure you, be careful).
- Cut multi-sentence descriptions explaining mechanics or side effects nobody asked about, and
  descriptions narrating the surface's own controls (click, press, tap, "below to", "select the …
  button").
- Remove labels holding what the product already knows about the reader (their own address in a
  confirmation label).
- A dialog's commit button doesn't repeat its trigger and title; it takes the commit-button shape the
  copy rules set.
- Stays: properties the reader acts on or that depart from assumption; mandatory section, step and
  dialog descriptions; legal text.

## Routes And Workarounds

- Replace route prose ("go to", "navigate to", "under X", "in settings", "A > B") with the place's
  name as a link; plain-text messages from APIs, tools, emails and commands use an absolute address.
- A toast never names another place (toasts hold no link); the way forward moves onto the page.
- Text about a control on the same page names the control where the reader sees it and what it acts
  on, never quoting its label as an instruction or linking to the page it sits on.
- Remove workarounds handed to the reader (refresh, reload, restart, sign out and in, clear cache,
  another browser): the page fetches current data and the message states only the condition.
- Stays: retry controls the product offers; links that already take the reader there.

## Refusals

- Reword refusals and failures that pass a verdict (can't, not allowed, invalid, forbidden, denied,
  failed to, unable to) as a short, friendly request for the reader's next step. Never interpolate
  the value the reader just entered or chose.
- Banners about something still possible (blocked, locked, denied, until, restricted) say who does
  what and what that enables, not a penalty.
- One message per problem, each on its field or its own notification: no joined lists, error-array
  joins, or summary banners duplicating field errors.
- Word each refusal once, at the service that produces it; the interface shows that message and
  writes its own words only from a reason code. No interface copy tables keyed by status or error
  class for a first-party API; never show a message written for an agent, API client or log.
- Trace each expected refusal that reaches the reader as a generic failure to its raising handler and
  fix it.
- One status, one label for every audience; statuses aren't worded from the product's side.
- Stays: unavoidable refusals stated plainly, status badges naming state, the single
  status-independent fallback, the generic safe server-failure message.

## System Internals

- End-user text exposing status or error codes, exceptions, stacks, timeouts, rate limits, quotas,
  queues, locks, jobs, workers, caches, databases, servers, deploys, versions or migrations says in
  plain words what the reader cares about; causes go to logs.
- Never show enum members, snake- or camel-case tokens, identifiers or internal state names to end
  users, or field descriptions saying how a value is stored, masked, hashed or processed.
- Exact counts, durations, sizes and timestamps only where the reader chooses, pays or compares by
  them; no "almost", "about" or "roughly" on plain words.
- Team-only text states the observed condition and lists its values: no guessed cause (probably,
  likely, seems, out of date, misconfigured), no errand (please ask, contact, check, fix), and a
  plain term rather than the product's in-world word for player, account or item.
- Stays: prices, chosen quantities, compared figures, proper-name currency, versions on version pages.

## Headings And Descriptions

- Headings and titles are names in a few words — not sentences, questions, verb phrases or
  reader-addressed ("you", "your", "let's", "welcome", "here"); the sentence moves to the line below.
  Never truncate or ellipsize a heading. Name surfaces for what they hold, not the reader's role.
- Every section, flow step and dialog has a one-sentence description under its heading in every
  state it renders; the shared component's description prop is mandatory. No sentence between a
  page's top bar and its first section.
- Spell out every abbreviation at its first mention on a surface. No bare verb on a control where
  several things could be acted on.
- Confirmation dialogs: the title is neither a question nor the record's name; the body asks the
  question without repeating the title, holding only the question and one consequence; typing to
  confirm only for the most severe action; built from the one owning component, not primitives.
- Stays: correct plain headings and labels, marketing headlines, titles whose length the layout
  holds whole.

## Two Names

- Group copy by the model, route, component or enum it labels; one thing under two names takes the
  name the product, navigation and most rows use, in the same change, fixture text included.
- Each navigation item matches its page heading and each button its dialog title; resolve
  near-synonym siblings (items, tabs, features) a reader could confuse.
- Each status's labels live in one place, mapped per audience; one label shown to audiences that
  need different ones is a finding.
- Capitalization is consistent per slot (heading, label, button, tab, menu item) with most rows; no
  source strings in a case a type variant then changes.
- A product page is one consistent word (not screen, view and page in turn); one condition is stated
  in the same words everywhere.
- Where neither name is established, or features need new names, the run decides. Stays:
  proper-noun capitals, audience status labels, variable and file names.

## Form Shape

- Never start closed a section holding a field the form needs, or one that becomes needed and doesn't
  open; sections of only optional input may start closed.
- The right control: a choice from a defined list isn't free text; no domain field rendered by a
  second control beside its owner.
- Disable submit, Next or Save while a locally known prerequisite is unmet; no error banner for
  incomplete input. No disabled action with nothing to act on beside working ones; don't show a form
  the product would refuse in full.
- Pages editing saved values: no per-section or footer buttons shown regardless of change, no save
  enabled with nothing changed.
- Never prefill from a profile or earlier submission a form a person signs or certifies.
- Autofill attributes are set per field on forms about someone else's details and on search and
  picker boxes; own-details forms keep accurate autofill tokens. Pickers over consequential records
  don't list suggestions on focus, and no suggestion list opens empty while loading.
- Forms past a handful of fields get titled sections; no single-input sections; qualifying controls
  sit beside what they qualify. Fields with the same role share width and height; don't mix direct
  controls with read-only values that need edit controls.
- No second checkbox confirming part of what the first confirmed. Placeholders show an example of
  the format, not zeros, dots, masks or "n/a". Edit a setting where its value is shown.
- Fix at the shared form, field or save component so siblings take it. Stays: creation and flow-step
  footers, dialog forms saving through dialog actions.

## Squeezed Or Hidden Content

- No document scrolls sideways at any captured width.
- Fix clipped, ellipsized or clamped values the reader needs; tables, buttons, tabs, card titles and
  toolbar controls wrapped past one line; columns narrowed until values break word by word. Never
  shrink type by breakpoint to make content fit.
- Content present at a wide width and absent at a narrower one is a defect unless the user decided to
  hide it or another element shows the same value (navigation folded into a menu).
- Overflowing frames show a scrollbar before the reader touches them; no hidden scrollbars; style the
  scroll container once, in its shared component.
- No region covered by a header, toolbar, footer or sticky heading; chrome gets its own row. Stacked
  table rows on a phone keep values beside their labels, not at the far edge.
- Fix fixed-width containers whose content is cut or crowded in the owning component, at the width
  the defect shows. Which content to remove or hide when it can't get room is the run's decision;
  shorten too-long titles in words.

## Uneven Surfaces

- Headings use the product's heading scale for their component; no display-size lines inside the
  application shell.
- Section padding and gaps match the component's common values, set in the owning component; raw
  spacing producing deviations goes.
- Pages of one kind start content at the same distance from navigation, taking their frame from the
  layout component — never setting their own width, centering or outer padding.
- Surfaces are as tall as their content: no large empty areas, no stretching to match a taller
  neighbor, no dialog with an empty band; a dialog takes the smallest size step that holds it.
- No button as wide as its container. Side-by-side comparisons put editable and read-only values on
  the same row. A component rendered in several shells keeps its spacing.
- Stays: content-filling surfaces (chart, map, media), reader-sized surfaces, a main area beside a
  narrow side rail.

## Control Placement

- Page actions don't live in the header bar, top navigation or above banners; no page renders its own
  toolbar above the layout's order. Section and item actions stay with what they act on.
- No edit, view or pencil control beside a row that already opens its record; row actions are items
  of one menu, not inline buttons. The destructive item is last in its menu, never beside an action
  it could be mistaken for.
- No two controls in one page's content opening the same destination or doing the same action; no
  cancel or clear control outside a field for what leaving the field already does.
- Action rows aren't spread to opposite edges or against the surface's position; a dialog that only
  points to one next step shows no cancel.
- Multi-step flow footers: labels don't name step content, Back isn't beside forward, and forward
  neither does the step's work nor advances alone.
- No menu button folding navigation at desktop width; keep the primary navigation, settings group
  and account item in the rules' order. No list filter drawn as tabs past a few top-level groups; no
  count beside a select option.
- Text links change on hover; labeled form buttons don't read as text at rest; clickable cards and
  rows keep text selectable; a pending state changes neither a button's width nor its label.

## Messages And States

- A boxed banner only for what the reader must act on; a slim notice for information; no banner or
  stored dismissal for a success state. At most two non-error banners per surface (more is a run
  decision); no account or workspace banner on pages below top-level destinations.
- Failed or refused user actions are reported through the one notification stack, never page or
  dialog banners or modals. Resource-load failures render in the page's shared error area, not inside
  cards, rows, fields, footers or sections, nor as a toast or field message.
- A failure shows once; no whole-page error where part of the page works; sections don't repeat the
  page's subject state. Toasts don't repeat what the page or dialog shows, report an outcome that
  didn't happen, or fire on flow steps. Destructive tone only for errors or destructive actions.
- No empty or not-found state before its request answers; no second loader inside a section that owns
  its loading; never replace a loaded view with a skeleton on refresh.
- No Refresh, Reload or Update-now controls on end-user pages; state stays current in the background.
  Retry of a failed action or load, state-changing controls and staff tools stay.
- Delete pages and gates rendering "this page is for somebody else" and status pages standing in a
  finished flow (redirect, delete the stored state). Flow steps ask the reader for something rather
  than being dialogs; no create page for a short-form record; no dialog holding more than one form.
- State pages render inside the product's layout; paid features show locked paid controls, not a
  notice. Hover and focus hints use the product's one tooltip.
- Stays: the not-found page's full-page message, return pages outside a flow, an error banner beside a
  status banner. Refetch, caching and redirect logic changes only where the walk shows a failure.

## Drawn Two Ways

- A page hand-building a dialog, banner, notice, toast, tooltip, empty state, skeleton, table row,
  save control, form section or page frame moves onto the owning shared component, and its copy goes.
  One owner per shared shape: no two dialog shells, empty states, notification systems, tooltips or
  save controls.
- Compare sibling surfaces across audiences, plans and workspace kinds, create and edit of one
  record, document variants, recurring interactions, and same-kind states across pages, and make
  them consistent; pages of one kind match in content start, heading size and section padding;
  pages still carrying a redesigned shape's old form migrate.
- Each needed difference becomes a documented variant. Stays: differences the content explains,
  looks the user decided, documented variants.
