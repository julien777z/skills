# Product Copy

## Forms

- Sections requiring input start expanded; a section whose input becomes required during the flow
  expands when it does.

## Copy

- **Every line changes what the reader does or understands; cut the rest.** No label restating a
  control, price or heading, and no reassurance about a cost not paid or what still works while they
  wait ("Sharing is free" beside a paid plan's share button).
- **A label names its action plainly, never who acts against whom:** "Book a table", not "Book for
  yourself" beside "Book for them". One action with a target is one label.
- **Send the reader to another place with a link on its name, never a route** ("Open Library, then
  Shared albums"). Plain-text surfaces (API or tool messages, email bodies, command output) carry the
  absolute URL. A surface that can't hold a link, such as a toast, refers to no other place; the way
  forward goes on the page.
- Text about a control on the same page names it where the reader sees it ("Turn on Sync above"),
  never links to its own page, and never quotes a label that is already an instruction: a switch
  labeled "Enable offline mode" is "Turn on offline mode".
- **A refusal an end user reads is a short, friendly request for their next step:** "This library
  card cannot be used. Please use a different card.", not "You can't use this library card." Never
  repeat back what they entered or chose. This holds wherever the text is written: API or tool errors
  reaching end users, server-side enums or constants holding text, test fixtures, wording in briefs.
- **End-user text speaks in what the reader cares about.** Use plain words where exact values change
  nothing they do ("empty", "a minute"), and one state and message for causes they wait through
  alike. Keep exact values they act on (a price, a chosen quantity, a compared figure), and never add
  "almost" or "about" just to stay exact.
- Keep the system's own causes out of end-user text, status labels, toasts and empty states: a
  version, update or release, deployment or rollback, migration or maintenance, rate limit, lock,
  queue, service or component name, internal state or error code. "We couldn't save your booking
  right now. Please try again in a few minutes.", never "Error 503 from the calendar API". The full
  cause goes to the log and team-only text.
- **Team-only text (internal panels, operator and support tools, internal APIs) states the observed
  condition and its values:** "Unrecognized shelf codes: B7, Q2". It guesses no cause, asks nothing
  of anyone, and uses plain terms (player, account, item) rather than in-world words, proper names
  such as a currency excepted.
