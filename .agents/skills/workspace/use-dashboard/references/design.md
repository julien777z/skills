# Dashboard Design

Dashboards look alike because they are built alike. [Conventions](conventions.md) hold the page
order of a proposal, pull requests and sources, folding, counts, pills and status, decisions,
diagrams and diffs, and the review before delivery.

- **Overview first, then one page per subject.** The first page tells the reader where things
  stand: `progress` and `metrics`, then sections that summarize. It repeats no item another page
  lists, apart from a summary row that opens an item's write-up, or a link to it; each later page
  goes deeper on one subject and is named for it.
- **A page serves a stage of the reader's work**, never one narrow artifact: a request for a page
  about one thing gets the page for that thing's stage, with it as one section. Pages that help the
  reader understand the work come together; pages for acting on it come last.
- **Section by the reader's question:** where is each item — `board`; what needs my answer —
  `questions`; what issues does the page report — `findings`; where do I click — `links`; what does
  each part say — `outline`; what was added or removed — `changes`; values across the same columns —
  `table`; short remarks — `notes`; how do the parts connect — `diagram`; what is this made of, part
  by part — `tree`, never a flat table whose rows name their parent; what does it look like —
  `image`; when did work run, and what ran in parallel — `timeline`; how does a whole split, or how
  do amounts compare — `chart`, never a table of numbers to compare by eye; one subject in several
  kinds, read one kind at a time — `tabs`.
- **Detail opens in place.** A tree entry's parts are its `children`; what a table row holds that is
  not a part of it opens from its `details`. Everything clickable shows the pointer cursor.
- **A figure is a real quantity in a unit the reader knows.** A duration is clock time, and a total
  over work that ran in parallel counts overlapping time once, so no total is longer than the clock
  time it spans. A figure summed over parallel work instead is agent time: its chart's `title` says
  so, and it sets no `total`. Every elapsed or estimated time, in text as in figures, reads in its two
  largest units from the largest that is not zero — `2d 7h`, `5h 42 min`, `12 min`, never `55h` or
  `2d 7h 12 min`; a one-letter unit sits against its number and a longer one follows a space. A
  figure never says how it was computed.
- **A piece of work's tone shows where it stands.** An entry that stands for work, such as a step or
  a run, takes its state's tone: `good` done, `accent` active, `critical` blocked, `neutral` not
  started. A group is active while any member runs, blocked while one waits, done once all finish.
- **A tone says what the value asks of the reader.** Red, `critical`, marks only an error, failure
  or blocker. A value that calls for no action, such as `skip`, `none` or `unchanged`, is `neutral`
  gray, so not every pill has a color; every value that calls for action takes its own non-gray,
  non-red tone, never one another action value in its column has.
- **Blue text is a link.** Only links take it; a tone colors a dot, border, line or bar, never text.
- **A pill says something the entry does not already say.** A field whose value is the same on every
  entry is said once in the section instead, and a pill another pill on the same entry implies is
  left out; declare such a pair in `implies`, such as `{"merge": {"State": "differs"}}`, and the check
  refuses the redundant cell.
- **A reader can slice every long list.** A table or tree gets a search box once it holds more than
  ten entries, and a dropdown filter for each field its `filters` declares. Decide what a reader
  would slice it by, such as repository, owner, status, kind, verdict, date or whether it has open
  items, and declare at most four, in title case (`Repository`, `Status`), as a column or a tree
  entry's `facets` when the entries lack it; nothing is filtered undeclared. Write every option of
  one filter in one casing. **Filters** in [the sections](sections.md) says what the check refuses.
- **Summaries say what changes in plain words.** A tree or change entry starts with what it does,
  such as `Shows the merge state on each row`, never with a file path, link, inline code or section
  name; the file or link goes in its name or links. The check refuses each of these.
- **A repository has one name on a page**, its full `owner/name`, never its bare name, its owner
  alone or an abbreviation; a bare name stays only when two repositories on the page share it. A
  pull request is `owner/name#number`, never `#number` alone.
- **The same thing looks the same everywhere.** A label keeps one tone on every page, tab, table,
  tree and dialog; an item keeps one name, one format and one link, and no name reads as the folder
  of another; within a table column every name is linked or none is, and an empty cell always shows
  the same placeholder.
- **Scope is stated, never inferred.** A tab or section whose content spans several scopes, such as
  repositories, environments or services, names them in its title, and each item shows its own
  scope, such as a `badge` on each change item, toned like any other label.
- **One diagram, one subject.** A diagram draws one subject, such as one repository, service or
  environment, named in its title or its tab; content spanning several gets one diagram per subject,
  in tabs. A node's badge states only what differs node to node, never the subject.
- **Decisions fold.** A questions section, or a table with `decisions: true`, folds from its title,
  starting closed only when every decision is resolved, with a count such as `22, all resolved` or
  `22, 3 open`.
- **Text shows the current state and earns its line.** A description, subtitle or note says what is
  true now, in plain words a reader scans for, and only what the title and the contents do not: never
  a sentence that restates the title, describes the section's form ("as a list"), narrates the
  controls or how the dashboard was built, or adds a caveat that changes nothing. A line never sends
  the reader elsewhere to make sense of it ("see above"). A label names only what it marks and never
  repeats the heading above it or what a pill, tag or figure beside it shows — "Offer rules", not
  "Plot waitlist: Offer rules".
- **A model is named exactly**, as its provider names it with its version, such as Corvid 2.4, read
  from the run's own records, never the family alone, the raw ID or a launch alias; one the records
  do not show is unknown, never guessed.
- **Sources are links, never paths in text.** Anything a reader can check goes in a link that opens
  it at that exact place, such as a permalink to the line range at the commit read or the pull
  request's diff for that file.
- **Accessibility:** no element, root and navbar included, takes style or script text into its
  accessible name.
