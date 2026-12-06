---
description: Apply when writing interface copy, confirmation dialogs, or forms in React.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
- '**/*.jsx'
---

# React Copy and Forms

## Interface Copy

- Headings, labels, buttons, tabs and menu items share one capitalization, sentence case unless the
  product settled on another; proper nouns keep theirs. The source string is in that case; uppercase
  rendering is styling.
- Write for a reader who trusts the product: don't warn them about their own ordinary action, such
  as that a submission they're allowed to make is logged. An internal admin, staff or operator
  surface carries no end-user copy at all: no warnings, legal or authorization statements,
  attestations or policy reminders.
- Name a surface for what it holds, never the reader's role in it: "Events", not "Organizer events".
- Side-by-side features need names no reader could confuse ("Collections" beside "Groups" fails).
  Read the names together before settling either.
- Every heading and title (page, section, card, dialog, and empty, error or refusal states) is a word
  or short phrase: "Contact details", "No playlists yet". A sentence or a phrase addressed to the
  reader ("Let's get you set up") goes in the line beneath. A title too long for its place gets fewer
  words, never an ellipsis in text or styling.
- Every section, flow step and dialog has a one-sentence description under its heading, inside its
  surface, in every state including loading and failed: what the reader does there, what it holds,
  or why the dialog appeared ("The people who can see and edit this project"). A flow's first step
  may have two.
  - A heading alone, or with only a badge, is the defect. A shared dialog component makes the
    description a required prop.
  - About one line at the surface's width; never chained clauses.
  - Name the task, not how it unfolds (steps, what a provider does, routine procedure). Keep one
    short result clause when the reader needs it ("This hides the playlist from everyone it was
    shared with."). A step the reader must know to act goes in the body beside what it concerns.
  - Never narrate controls ("Click below to…", "Pressing Next opens…").
  - No sentence floats between the top bar and the first section; it belongs to the section it
    describes.
- Say the one thing the reader needs. Prefer no field description to one that repeats the label,
  narrates the obvious or hedges. Leave out what the product already knows about the reader (their
  own email in a label), sentences that only cover the product, who performs which step, and side
  effects nobody asked about.
- Never state what readers assume (encrypted, stored securely, private); mention a property only if
  they must act on it or it departs from what they'd assume.
- Keep implementation out: storage, masking, hashing, jobs, retries and internal state names stay in
  the code. A field's description says what it is for, in the reader's words.
- Never state product state nobody confirmed ("coming soon", "not yet supported"); confirm it with
  the user first.
- The interface writes its own text. A message a service wrote for another reader (an agent, API
  client or log) is never shown; the service sends a reason code and the interface words it.
- Never hand the reader a workaround: no reload, sign out and in, or clear the cache. When an action
  reveals stale data, the page fetches current data itself as a background transition (settled view
  kept, no skeleton or full reload, no shift of the reader's position) and the message states only
  the condition: "This playlist was deleted."
- Spell out an unfamiliar abbreviation on first use per surface: "Service Level Agreement (SLA)".
- A known zero shows in the metric's usual format, currency included. An unavailable or inapplicable
  labeled value in a loaded summary shows `N/A`. Drop captions that repeat the zero; keep ones that
  add context, such as the period.
- A bare verb labels a control only where its object is plain from context; otherwise name it
  ("Shuffle queue").
- A list filter uses tabs only for a few top-level groups that fit one phone row (all, mine, shared).
  More options, or a set likely to grow such as status, is a select in the filter bar, with no counts
  on its options.
- A status reads from the viewer's side: the sender sees "Submitted", the reviewer "Pending review"
  and "Approved". Internal causes the viewer waits through share one label; tone separates only
  outcomes that change what the viewer does next. Map each status to each audience's label in one
  place.
- A notice about something not yet possible says who must do what to enable it ("This member must
  confirm their email to enable exports"), never that it is held back; keep blocked, locked, denied,
  stay and until for refusals the reader can't change. A badge names its state plainly. A notice only
  the product's team reads states the observed condition and values, with no guessed cause or
  request.

## Dialogs

- A dialog title names the action flatly, never as a question: "Archive record". It uses the
  record's noun, not one record's name.
- A confirmation body opens with "Are you sure you want to …", then one sentence on the consequence
  (what is lost, what stops, whether it can be undone), and serves as the description. It never
  repeats the title's words.
- The commit button never repeats the trigger and title: "Save" for a form that adds or changes, the
  bare verb for a confirmation ("Delete" under "Delete playlist"). When that verb is the dismiss word,
  add the object ("Cancel booking").
- Typing to confirm is only for the most severe actions, such as deleting an account or workspace:
  the reader types an identifying value and the action stays unavailable until it matches. Every
  other action, irreversible ones included, confirms with the button.
- One shared component owns the dialog shape; never hand-build one from primitives.

## Forms

- Choose each control from the values the field accepts. A choice from a defined list uses the
  shared dropdown or combobox with its complete option source, wherever the field appears; country
  and state never become text inputs in a generic renderer.
- Check locally known prerequisites before opening a dialog; an unmet one keeps it closed unless the
  dialog is the necessary entry point. Kept closed: disable the entry action when the reason is
  visible, otherwise keep it clickable and show the actionable reason in the page's shared error
  banner on click. A necessary dialog opens, shows the reason in its banner, and disables its final
  action until met. Ordinary incomplete fields just keep the action disabled, with no banner.
- Leave an unavailable action out when another beside it is available. Show it disabled only when
  nothing else in its group is available, when a plan locks a paid control, or while its
  prerequisite can still be met (incomplete input, unchanged values, already running).
- A form's save stays disabled until a value differs from what was loaded.
- Never show a form the product would refuse in full. Show why, the way forward and one action to
  leave, and have the server refuse that submission too.
- A page that edits saved values (settings, a profile, a record's edit page) saves through one shared
  floating save panel fixed to the viewport bottom, never page buttons:
  - hidden until a field differs from its saved value, then animating up from below the bottom edge
    to rest just above it, with cancel (restores saved values) and save;
  - floating over the page, taking no room, so nothing beneath it moves;
  - staying in view while scrolling with unsaved changes, and sliding away once saved, canceled, or
    the values return to saved.
  - No per-section save or reset buttons, end-of-form button row, or always-sticky footer. A
    creation form or flow step keeps its own footer; a form in a dialog uses the dialog's actions.
- A form a person signs, certifies or attests to starts empty, with nothing seeded from a profile or
  earlier submission.
- A form where the signed-in person enters someone else's details turns browser autofill off for
  every field, selects included, from one boundary around the form rather than per-field tokens.
  "Off" means what browsers and common password managers honor; a bare `autocomplete="off"` isn't
  for name, email and address fields. A form for the person's own details keeps accurate tokens.
- A search or picker box offers nothing the browser saved: `autocomplete="off"` with a `search` name.
  The shared input and combobox components own these attributes.
- A search box that picks a consequential record (person, account, project) shows nothing and sends
  no request until the reader types; a low-stakes vocabulary such as tags may suggest on focus. The
  shared search component makes each caller declare which kind it picks.
- A suggestion list opens only with results or its finished empty message; while loading it stays
  closed and the field shows the loading state.
- A form longer than a handful of fields is grouped into titled sections, each answering one
  question, with one layout shared by sibling forms. Never a section per input: a control that
  qualifies another (combine mode, unit, range end) sits directly under it in the same section.
- Group fields by the question answered, not value length: fields answered together sit side by side
  where width allows; independent decisions take separate rows.
- A small independent setting is edited where its value is shown, sized for its values, stacked when
  narrow, with its label association kept. A separate editing flow is only for coupled fields,
  detailed validation or sensitive confirmation, and keeps the product's save and cancel behavior.
- Same-role inputs share width or grid span and control height unless value format or space
  justifies a difference. A form ready for input uses direct controls throughout, never read-only
  values each behind an Edit button; sensitive values stay masked.
- One act gets one confirmation: a single checkbox worded as the whole statement.
- Long fixed text the reader accepts (terms, a certification, a disclosure) is smaller muted type
  scrolling inside a maximum height.
- A placeholder shows a realistic example (`555-0100`, `2030-01-31`), never zeros, dots or a mask
  that looks like a hidden value.
