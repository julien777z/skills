# Dashboard Design

Dashboards look alike because they are built alike.

- **Stock shadcn, neutral theme.** Navbar: text links without icons, the open one underlined. A
  section is one `Card` (background color, thin border, no fill, gradient or shadow) with a plain
  title, description and a muted count `Badge`; everything inside is flat, rows split by thin
  dividers, no nested bordered boxes. Compact type. Diagram nodes are square thin-bordered boxes. A
  frameless `Table`; pills are outline `Badge`s whose tone shows only as a dot or icon (except the
  pull-request pill); `Tabs`, `Dialog`, `Collapsible`, `Tooltip`, `Separator`, `Sheet`.
- **Pages.** `Overview` first: progress, metrics and summaries, repeating no item another page lists
  (except a row or link opening its write-up). Then one page per stage of the reader's work, named
  for the stage — a request for one narrow artifact becomes a section of the page for its stage.
  Pages that explain come together, pages for acting come last. A page other than Proposals holding
  something the reader must act on sets a `warning` `status`; one without carries none. Each icon
  names what it holds.
- **Section by the reader's question:** where is each item — `board`; what needs my answer —
  `questions`; where do I click — `links`; what does each part say — `outline`; what was added or
  removed — `changes`; values across columns — `table`; short remarks — `notes`; how parts connect —
  `diagram`; what is this made of — `tree`, never a flat table whose rows name their parent; one
  subject in kinds — `tabs`; what it looks like — `figures`; when did work run — `timeline`; how a
  whole splits or amounts compare — `chart`, never a table to compare by eye.
- **Detail opens in place.** A tree entry's parts are `children`; a dialog (`details`) holds what is
  not a part of it. Everything clickable shows the pointer cursor.
- **Pills** mark a state the reader scans for that nothing else on the entry shows (a tree entry's
  `status`, never words in `meta`); a short label telling alike entries apart is a tree `tag`; a
  longer kind or group label is plain text. Drop a pill that restates a dot, column or pull-request
  icon (Done, Active, Up next, Open) unless the owning skill keeps it at the user's word; keep an
  attention pill (Damaged) in `warning` or `critical`.
- **Tone means the same everywhere:** `good` done or fine, `warning` needs the reader, `critical`
  wrong or blocking, `accent` running or informational, `next` still to do; none for neutral, never
  decoration. A tree entry for work takes its state's tone whatever its pill; a group's state comes
  from its members (active while any runs, blocked while one waits, done when all are).
- **Color.** Only links are blue. A tone colors a dot, border, line or bar, never text; a figure
  meant to stand out sits in a neutral badge or muted tabular figures.
- **Figures** are real quantities. A compared quantity (a tree `figure`) is right-aligned at the row
  end, never a badge. Durations are clock time in their two largest units from the largest nonzero —
  `2d 7h`, `5h 42 min`, `12 min`, never `55h` or `2d 7h 12 min`; one-letter units touch the number.
  A total over parallel work counts overlap once; a figure summed over parallel work is agent time,
  said in its chart's `description`, with no `total`. A figure never says how it was computed.
- **Text** states what is true now, in plain words a reader scans for, sentence case (the `title`
  and the preview topic `Synthetic Preview` are title case). A description earns its line: never
  restating the title, describing the form ("as a list"), narrating controls or how the page was
  built, or adding a caveat that changes nothing. Text never leans elsewhere ("at step 2", "see
  above"). A label never repeats the `topic`, the heading or what a pill, tag or figure beside it
  shows — label a segment "Offer rules", not "Plot waitlist: Offer rules".
- **Names.** A pull request is `repository#number`, never `#number`. A model is named as its
  provider names it with version (Corvid 2.4), read from the run's own records, never the family,
  raw ID or launch alias; unknown when the records don't say.
- **Sources** go in `links` with a URL opening the exact place (a permalink to the line range at the
  commit read, or the pull request's diff for that file), never a path in a title, `detail` or
  `meta`; a branch, commit, pull request or file named in text gets a `references` entry. Moments go
  in `at`, never as clock times in text.
- **Accessibility:** no element, root and navbar included, takes style or script text into its
  accessible name.
