# Progress Dashboard Spec

Durations are written as `use-dashboard` writes them (`~18 min`, `~3h 10 min`). Pull requests are
named "<owner>/<repo>#<number> - <short title>" (`acme/garden-api#1337 - Add bulk export`), the
repository always by its full owner/name, except in the "Pull requests" links. Every list and table
is sorted by a logical key — group, then merge order, plan order or status — never by when it was
recorded. Leave out withdrawn plans and questions and empty sections, except the board's columns.
The links "Pull requests", the tables "Plans" and "Ready to merge", and the changes "Config
changes" and "Migration changes" show their count; every other section that would show one sets
`hide_count: true`. A `filters` entry is declared only while its field holds more than one value
across the section, except a `range` filter, which is always kept.

## Header

`title` `Progress Dashboard`; `heading` with `title` the task in a few words and `subtitle` its
goal; no `status`.

- **progress:** `value` per the skill's Figures; `detail` "<done> of <total> steps done" (+ "across
  <n> plans"). One segment per step with work, in plan order: `label` the step title, `weight` its
  minutes, tone `good` done, `accent` active, `critical` blocked, `neutral` not started or skipped.
- **metrics,** in order: Time remaining (`~<n>`, no detail for what the user owes); Waiting on you
  (open questions); Pull requests (open plus draft, detail "<n> open · <n> draft"); Elapsed (since
  the first plan was shown or approved).
- **`heading.notice`,** only while something waits: `warning` `label` "<n> question(s) waiting on
  you"; otherwise `critical` "<step> is blocked". The question and what a blocked step waits for
  show on Proposals and the Plan tree.
- **references:** each pull request as its name and as "<owner>/<repo>#<number>", one entry per
  form, with its `url`.

## Pages, in order

1. **Overview** (`rows`): the links "Pull requests", then the table "Plans".
2. **Proposals**: questions "Open" (with `recommendation`) and "Answered" (the user's words as
   `answer`, `meta` "Answered <time>", `page_size` 5). `disabled` "No questions yet" with
   `sections: []` until there is a question.
3. **Plan** (`rows`): the tree "Plan tree", then one write-up per plan. `disabled` "No plan shown
   yet" until a plan is shown.
4. **Progress**: the board "Work", the notes "Decisions and notes" (assumptions labeled as
   assumptions), and any table of facts worth a grid.
5. **Architecture** (`rows`), once a pull request is covered: the diagram, the tree "What each pull
   request changes", the tabs "Change details", the outline "Keep in mind".
6. **Wrap up** (`rows`), while an open or draft pull request exists: table "Ready to merge", diagram
   "Merge and deploy order", outlines "Between merges", "Deploy", "Once live". Its `status` is "<n>
   need you" (`warning`) while anything there waits on the user — a pull request held on their
   review or answer, a between-merges action only they can take, or a Deploy item
   `user-facing-output` makes theirs.

## Sections

- **links "Pull requests":** open and draft only, repositories in the order their first pull request
  merges (else `<owner>/<repo>`), then merge order, then number, so each repository's stand
  together. `label` `<owner>/<repo>#<number>`, `detail` short title, checks and review state,
  `state`; `status` Failing checks (`critical`) only when head checks fail.
- **table "Plans":** one row per plan — Plan, Steps done ("<done> of <n>"), State (as the Plan tree's
  tone names it, "Done", "Active"), Active, Waiting on you, Time left, Shown (`YYYY-MM-DD`) — with
  `details` holding the plan's write-up; `filters` State, and Shown as a `range`.
- **tree "Plan tree"** (`open_depth` 2): per plan in shown order, `label` its title, `tone` from its
  steps, `meta` "<done> of <n> steps · ~<n> min left", `note` "Proposed" while waiting on a decision
  or approval. Per step, `label` "<n>. <title>", tone as its segment, `note` only when blocked
  (naming exactly what it waits on, "Waits on your answer: date format") or "Skipped", `meta` the
  estimate or measured duration (none when the notes lack either end). Steps carry `facets` Plan,
  State and Step (its number); `filters` Plan, State, and Step as a `range`.
- **Plan write-up:** an `outline` titled with the plan. First group "Goal": one item "Shown · ~<total>
  min", "Approved · ~<total> min" (only when the user's words approved it) or "Proposed · ~<total>
  min", `detail` the goal. Then, when non-empty: Context; Steps (title "<n>. <title> · ~<n> min",
  tone by status, `detail` what it changes and how, closing with what a blocked step waits on or
  Skipped, and "Added by agent" for agent-origin steps); Decisions (option taken and why);
  Verification; After the plan (what it leaves the user, never with a time).
- **board "Work":** Active (`accent`): active and blocked steps — `detail` what it changes, opening
  "Blocked:" and what it waits on when blocked, `tag` the plan when there are several, `meta`
  estimate — and questions whose evidence is still owed (`tag` Question, `detail` the
  evidence being gathered). Up next (`neutral`, plan order) and Done (`good`, measured duration when
  known), each `page_size` 5.
- **diagram "Architecture diagram":** one diagram over every covered pull request: `prs` each name and
  url; `nodes` the modules, services or files they add, change or remove (`pr`, `change`) plus the
  unchanged parts they connect to, `label` the name in the code, `detail` its role; `edges` what
  passes between them (`change` when added or removed); `steps` how it works, numbered on the
  arrows. A dozen boxes at most.
- **tree "What each pull request changes"** (`open_depth` 2): pull request (`meta` "<n> changes") →
  area as in its outline (`meta` count), plus Config and Migrations when non-empty → each change,
  `meta` Added, Changed or Removed for config and migrations, `tone` `good`, `accent` or `critical`
  to match. Changes carry `facets` Pull Request, Area and Change ("Code" outside config and
  migrations), all three declared as `filters`.
- **tabs "Change details":** Code (an outline "What changed in <short title>" per pull request, tree
  order), Config (changes "Config changes"), Migrations (changes "Migration changes"); an empty tab
  is left out, and a lone remaining tab's sections stand on the page instead of the tabs.
- **outline "What changed in <short title>":** grouped by the area touched (never the task), moves
  and renames last under "No behavior change"; `title` what now happens, `detail` how and why in one
  or two sentences readable without the diff, then each file by its path, its `references` entry
  opening its diff in the Files changed view.
- **changes "Config changes":** every value the application reads at runtime that a pull request
  adds, changes or removes (environment variable, settings field or default, feature flag, secret,
  config key) — not CI, workflow or pipeline settings. `detail` "Default <value>, or New value
  <value> · <what the user must do, or No action needed> · <file>", the file linked by a
  `references` entry to the line in the diff that sets it.
- **changes "Migration changes":** each migration, `detail` "<what it does to schema or data> · <user
  action or No action needed> · <file>", the file linked to the migration in the diff. In both changes
  sections, items from more than one pull request take a `badge` with its short title.
- **outline "Keep in mind":** risks, limits and surprising behavior of the changes, grouped by area;
  never delivery mechanics (Wrap up holds those). `critical` breaks something if missed, `warning`
  needs an action.
- **table "Ready to merge":** per open or draft pull request in merge order — Pull request;
  Repository (`<owner>/<repo>`); Checks ("Passing", "Failing: <check>", "Running"); Conflicts
  ("None", "With <base>"); Threads (unresolved); Waits on (pull requests by name or actions first
  needed, or "Nothing"); Ready ("Yes", or the first thing missing) — with `filters` Repository,
  Ready, and Threads as a `range`.
- **diagram "Merge and deploy order":** open and draft pull requests as nodes (`label` the name,
  `detail` `<owner>/<repo>`, no `prs` frames), a merged one still depended on with `change`
  `removed`, and each environment ("deploys on merge" or "deployed by hand"). Edges to the next
  merge, labeled what it needs ("its migration"), and to each environment a merge deploys. `steps`
  say what to merge or deploy and what that sets off; unordered pull requests share a step.
- **outline "Between merges":** actions a merge needs before the next can go, grouped "After <pull
  request> merges" — repoint a dependency, regenerate a lock, publish a build; `critical` when
  skipping breaks the next step, else `warning`.
- **outline "Deploy":** per environment, what the pull requests don't carry (a secret, setting,
  grant, build, manual migration) and what deploying sets off. Items `user-facing-output` makes the
  user's take Between merges' tones; others none.
- **outline "Once live":** per environment, what the user can check after deploy (a page, a job, a
  log line), linked where possible, no tone.
