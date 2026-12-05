# Progress Dashboard Spec

Durations are written as `use-dashboard` writes them (`~18 min`, `~3h 10 min`). Pull requests are
named "<repository>#<number> - <short title>" (`garden-api#1337 - Add bulk export`) except in the
"Pull requests" links. Every list and table is sorted by a logical key — group, then merge order,
plan order or status — never by when it was recorded. Leave out withdrawn plans and questions and
empty sections, except the board's columns and the "Change details" tabs. `counted` is set only on
the links "Pull requests", the tables "Plans" and "Ready to merge", the changes "Config changes" and
"Migration changes", and the notes "Decisions and notes".

## Header

`title` `Progress Dashboard`; `topic` the task in a few words; `subtitle` its goal; no `status`;
`icon` `progress`.

- **progress:** `value` per the skill's Figures; `detail` "<done> of <total> steps done" (+ "across
  <n> plans"). One segment per step with work, in plan order: `label` the step title, `details`
  [status, "~<n> min estimated", "took <n> min" once done], `weight` its minutes, tone `good` done,
  `accent` active, `critical` blocked, `next` not started, none skipped.
- **metrics,** in order: Time remaining (`~<n>`, no detail for what the user owes); Waiting on you
  (open questions); Pull requests (open plus draft, detail "<n> open · <n> draft"); Elapsed (since
  the first plan was shown or approved).
- **notice,** only while something waits: `warning` "<n> question(s) waiting on you" with the first
  open question and the step it blocks; otherwise `critical` "<step> is blocked" with what it waits
  for.
- **references:** each pull request as its name, "<owner>/<repo>#<number>" and
  "<repository>#<number>", with its `url`.

## Pages, in order

1. **Overview** (`overview`, `rows`): the links "Pull requests", then the table "Plans".
2. **Proposals** (`proposals`): questions "Open" (with `recommendation`) and "Answered" (the user's
   words as `answer`, `at`, `page_size` 5). `locked` with `sections: []` until there is a question.
3. **Plan** (`checklist`, `rows`): the tree "Plan tree", then one write-up per plan. `locked` until a
   plan is shown.
4. **Progress** (`board`): the board "Work", the notes "Decisions and notes" (assumptions labeled as
   assumptions), and any table of facts worth a grid.
5. **Architecture** (`diagram`, `rows`), once a pull request is covered: the diagram, the tree "What
   each pull request changes", the tabs "Change details", the outline "Keep in mind".
6. **Wrap up** (`release`, `rows`), while an open or draft pull request exists: table "Ready to
   merge", diagram "Merge and deploy order", outlines "Between merges", "Deploy", "Once live". Its
   `status` is "<n> need you" (`warning`) while anything there waits on the user — a pull request
   held on their review or answer, a between-merges action only they can take, or a Deploy item
   `user-facing-output` makes theirs.

## Sections

- **links "Pull requests":** open and draft only, `group_label` "Repository", repositories in the
  order their first pull request merges (else `<owner>/<repo>`), then merge order, then number.
  `label` `<repository>#<number>`, `group` `<owner>/<repo>`, `detail` short title, checks and review
  state, `state`; `status` Failing checks (`critical`) only when head checks fail.
- **table "Plans":** one row per plan — Plan, Steps done ("<done> of <n>"), Active, Waiting on you,
  Time left — with `details` holding the plan's write-up.
- **tree "Plan tree"** (`open_depth` 2): per plan in shown order, `label` its title, `tone` from its
  steps, `figure` "<done> of <n> steps", `meta` "~<n> min left", or `status` Proposed while waiting
  on a decision. Per step, `label` "<n>. <title>", tone as its segment, `status` only when blocked
  (naming exactly what it waits on, such as "Your answer: date format", `critical`) or Skipped,
  `meta` the estimate or measured duration (none when the notes lack either end).
- **Plan write-up:** an `outline`, `expanded` and `stacked`, `title` the plan, `description` its goal
  then "Shown · ~<total> min", "Approved · ~<total> min" (only when the user's words approved it) or
  "Proposed · ~<total> min". Groups when non-empty: Context; Steps (title "<n>. <title>", `detail`
  what it changes and how, `meta` estimate, tone by status, `tag` what a blocked step waits on or
  Skipped, plus "· added by agent" for agent-origin steps); Decisions (option taken and why);
  Verification; After the plan (what it leaves the user, never with a time).
- **board "Work":** Active (`accent`): active and blocked steps — `detail` what it changes, `tag` the
  plan when there are several, `status` what a blocked step waits on (`critical`), `meta` estimate —
  and questions whose evidence is still owed (`tag` Question, `detail` the evidence being gathered).
  Up next (`next`, plan order) and Done (`good`, measured duration when known), each `page_size` 5.
- **diagram "Architecture diagram":** one diagram over every covered pull request: `prs` each name and
  url; `nodes` the modules, services or files they add, change or remove (`pr`, `change`) plus the
  unchanged parts they connect to, `label` the name in the code, `detail` its role; `edges` what
  passes between them (`change` when added or removed); `steps` how it works, numbered on the
  arrows. A dozen boxes at most.
- **tree "What each pull request changes"** (`open_depth` 2): pull request (`figure` "<n> changes") →
  area as in its outline (`figure` count), plus Config and Migrations when non-empty → each change,
  with `status` Added (`good`), Changed (`accent`) or Removed (`critical`).
- **tabs "Change details":** Code (an outline "What changed in <pull request>" per pull request, tree
  order), Config (changes "Config changes"), Migrations (changes "Migration changes"); an empty tab
  keeps `sections: []`.
- **outline "What changed in <pull request>":** grouped by the area touched (never the task), moves
  and renames last under "No behavior change"; `title` what now happens, `detail` how and why in one
  or two sentences readable without the diff, `diff` links to each file in the Files changed view.
- **changes "Config changes":** every value the application reads at runtime that a pull request
  adds, changes or removes (environment variable, settings field or default, feature flag, secret,
  config key) — not CI, workflow or pipeline settings. `group` the pull request, `detail` "Default
  <value>, or New value <value> · <what the user must do, or No action needed>", a `diff` link.
- **changes "Migration changes":** each migration, `detail` "<what it does to schema or data> · <user
  action or No action needed>", a `diff` link. Both changes sections use `group_label` "Pull
  request".
- **outline "Keep in mind":** risks, limits and surprising behavior of the changes, grouped by area;
  never delivery mechanics (Wrap up holds those). `critical` breaks something if missed, `warning`
  needs an action.
- **table "Ready to merge":** per open or draft pull request in merge order — Pull request; Checks
  ("Passing", "Failing: <check>", "Running"); Conflicts ("None", "With <base>"); Open threads; Waits
  on (pull requests or actions first needed, or "Nothing"); Ready ("Yes", or the first thing
  missing).
- **diagram "Merge and deploy order":** open and draft pull requests as nodes (`detail` repository, no
  `prs` frames), a merged one still depended on with `change` `removed`, and each environment
  ("deploys on merge" or "deployed by hand"). Edges to the next merge, labeled what it needs ("its
  migration"), and to each environment a merge deploys. `steps` say what to merge or deploy and what
  that sets off; unordered pull requests share a step.
- **outline "Between merges":** actions a merge needs before the next can go, grouped "After <pull
  request> merges" — repoint a dependency, regenerate a lock, publish a build; `critical` when
  skipping breaks the next step, else `warning`.
- **outline "Deploy":** per environment, what the pull requests don't carry (a secret, setting,
  grant, build, manual migration) and what deploying sets off. Items `user-facing-output` makes the
  user's take Between merges' tones; others none.
- **outline "Once live":** per environment, what the user can check after deploy (a page, a job, a
  log line), linked where possible, no tone.
