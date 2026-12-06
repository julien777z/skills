---
name: progress
description: Show the current task's progress as a dashboard built from the session ledger — its plans, which steps are done, running, next or blocked, percent complete, estimated time remaining, questions waiting on the user, the answers already given, the task's pull requests, a Wrap up page with what is left to get them merged and deployed — readiness, merge and deploy order, deploy needs and checks once live — and an Architecture page with a diagram of how they work, what each changes, the settings they add, change or remove, and what to keep in mind. Use whenever the user asks for progress, status, a dashboard, what is left or what is waiting on them, at any point in a task.
short_description: 'Show the task’s progress as a dashboard.'
---

# Progress

Build the task's dashboard from what the ledger records, never from what the chat still remembers,
and deliver the same dashboard again on every request so the user keeps one page.

## Dependencies
- `session-ledger`
- `list-prs`
- `use-dashboard`
- `scope-of-change`
- `execute-task`
- `merge-gate`
- `user-facing-output`

## Workflow

1. **Read the ledger.** Resolve and read the task's ledger through `session-ledger`. A question the
   task has put to the user that the ledger lacks is reconstructed and recorded first, from verified
   task evidence, as that skill's recovery rules say, approved only where the user's own message
   approved it; so is a plan the task showed them, recorded as shown unless their own message
   approved it.
   The dashboard never shows a step the ledger does not hold. The figures cover the whole task since
   its first plan was shown or approved, so that check spans every plan it has had, finished ones included: a
   plan another entry names, such as one a later plan continues or supersedes, and finished work the
   task's record shows that no recorded step holds, such as completed items on the harness task
   list, are each a plan the ledger lacks. A plan that continues or supersedes another replaces only
   the steps it names; the earlier plan's finished steps stay in the count. An active or blocked
   step that verified task evidence shows with parts, held in the ledger without them, gets them
   recorded the same way, with the parts already finished marked done.
2. **Find the task's pull requests** with `list-prs`, requesting every state, then read each one's
   current state from its host: open, draft, merged or closed, the checks on its head, and review
   state.
3. **Write the Architecture page** once the task has a pull request the page covers. It covers the
   task's pull requests except those closed without merging, which the dashboard leaves out. The
   `dashboard` entry records the page's sections as last written and the head of
   each pull request they were written from: reuse them while the page covers the same pull requests
   and every head is unchanged; otherwise read the diffs of the pull requests it covers, write them
   again, and record them with the new heads.
4. **Build the spec** in the shape below, with `updated_at` set to now.
5. **Select the delivery route, then render.** Before invoking `use-dashboard`, choose the
   host's ongoing-work channel when authorized work remains, or the normal reply route for
   standalone reporting. Pass that route to the renderer for its delivery, as a dashboard of session
   work; whether it updates an earlier page is `use-dashboard`'s **Session work** rule. Record a
   new page in a `dashboard` entry with its path and any published link, so the next request finds
   it.
6. **Report and return to the caller.** Through the selected route, send the link or file and one
   line: percent complete, time remaining, and how many questions wait on the user, each the figure
   the dashboard shows. When reporting interrupts unfinished authorized work, carry out the active
   run's saved next action under `execute-task`'s **Waits And Awaited Results**. A report without
   that action does not complete this step; when an awaited result holds the action, retain that
   owner's wait and resume route.

## Spec

Each `<n> min` and `<total> min` below stands for a duration written as `use-dashboard` writes one, such as `~18 min`
or `~3h 10 min`.

- **Header.** `title`: `Progress Dashboard`. `heading`: `title` the task in a few words, such as
  "Bulk export", and `subtitle` the task's goal, such as "Let admins download a month of invoices
  as one file". It sets no `status`.
- **Progress.** A step's work is its estimate, or for a step with parts the estimates of its parts
  not skipped; a skipped step has none. `value`: finished work over all work, across every plan
  that is not withdrawn, where finished work is each done step's work and each done part of a step
  neither done nor skipped. `detail`: "<done> of <total> steps done", counting steps with work,
  adding "across <n> plans" when there are several.
  `segments`: one per step with work, in plan order, labeled with the step's title,
  `weight` that work in minutes, toned `good` when done, `accent` when active, `critical` when
  blocked, and `neutral` when not yet started or skipped. A step neither done nor skipped with done parts takes them as a
  first segment, toned `good`, then its remaining work as a second, toned by the step's status as
  above, when any remains, so the bar fills as the percentage does.
- **Metrics,** in this order: **Time remaining**, the work not yet finished, totaled as
  `session-ledger` totals a plan, prefixed `~` because it is an estimate, counting only the agent's
  work, with no `detail` for anything the user owes; **Waiting on you**, the count of open
  questions; **Pull requests**, the count of open and draft pull requests, with "<n> open · <n>
  draft" in `detail`; **Elapsed**, measured from the recorded time the first plan was shown or approved.
- **Counts.** The `links` "Pull requests", the `table`s "Plans" and "Ready to merge" and the
  `changes` "Config changes" and "Migration changes" show their count, whose length changes as the
  task does; every other section that would show one sets `hide_count: true`.
- **Order.** Every list and table on the page is sorted by a logical key — its group first, then
  merge order, plan order or status — never by when an entry was recorded. The `links` "Pull
  requests", for one, runs repository by repository, the repositories in the order their first pull
  request merges, or by `<owner>/<repo>` when no merge order is set, and each repository's pull
  requests in merge order, then by number.
- **Pull request names.** The page names each pull request "<owner>/<repo>#<number> - <short
  title>": its repository by its full owner/name, never bare, and a few words saying what it does,
  not necessarily its title, such as `acme/garden-api#1337 - Add bulk export`, apart from the
  `links` "Pull requests" item, whose own bullet below sets its label and `detail`.
- **Filters.** A `filters` entry is declared only while its field holds more than one value across
  the section, apart from a `range` filter, whose numbers or dates the check never counts as one
  value, which is always kept, so a section of more than ten entries keeps a filter.
- **Pages.** The dashboard's pages run in this order:
  - `Overview`, `layout` `rows`: the pull requests and the `table` "Plans", in that order.
  - `Proposals`: the `questions` "Open" and "Answered"; until the task has a question it is
    `disabled` "No questions yet", with `sections` `[]`.
  - `Plan`, `layout` `rows`: the `tree` "Plan tree", then one plan write-up per plan shown or
    approved, in that order; until a plan is shown or approved it is `disabled` "No plan shown
    yet", with `sections` `[]`.
  - `Progress`: the board, the notes and any other table.

  Once step 3 gives the page a pull request to cover, `Architecture` follows, with `layout` `rows`: the diagram, then the `tree` "What each pull
  request changes", then "Change details", then an `outline` "Keep in mind". While the task has an open or draft
  pull request, `Wrap up` comes last, with `layout` `rows`: the `table` "Ready
  to merge", the `diagram` "Merge and deploy order", then the `outline` sections "Between merges",
  "Deploy" and "Once live", each only when it has something in it. Its `status` is "<n> need you"
  (`warning`) while anything on it waits on the user — a pull request held on their review or
  answer, an action under Between merges that only they can take, or a Deploy item that
  `user-facing-output`'s rule for deploy-only steps makes a reader-owned action — and is left out
  once nothing does.
- **`table` "Plans"**: one row per plan that is not withdrawn, with the columns Plan, Steps done
  ("<done> of <n>"), State, the plan's state as the Plan tree's `tone` gives it, such as "Done" or
  "Active", Active, Waiting on you, Time left and Shown, the date the plan was first shown, as
  `YYYY-MM-DD`, the summary of what the board shows step by step, and `details` holding each row's
  plan write-up, so a row opens the plan. `filters`: State, and Shown as a `range`, always kept.
- **`tree` "Plan tree"**, with `open_depth` 2: one entry per plan that is not withdrawn, in
  the order they were shown or approved, `label` the plan's title, `tone` its state's, from its
  steps as `use-dashboard` gives a group's, `meta` "<done> of <n> steps · ~<n> min left", and
  `note` "Proposed" for a plan still waiting on a decision or an approval; under it one entry per
  step, in plan order, `label` "<n>. <step title>", `tone` its status's tone as its progress
  segment is, `note` only for a blocked step, naming briefly the very thing it waits on, such as
  "Waits on your answer: date format", never a bare "Waiting on your answer", or for a skipped one,
  "Skipped", `meta` "~<n> min" while it is not done or its measured duration once it is, none for
  a done step whose start or finish the ledger lacks, followed by "· <done> of <n> parts" for a
  step with parts, counting parts not skipped; and under such a step one entry per part, `label`
  its title, with `tone` and `note` set as for a step. Each step and part carries `facets` Plan,
  its plan's title, State, its status as its tone names it, such as "Done" or "Up next", and Step,
  its step's number; `filters`: Plan, State, and Step as a `range`, always kept.
- **Plan write-up**: the plan as a reader who missed the conversation needs it, from the ledger's
  `plan` entry: an `outline`, `title` the plan's title, whose first group, "Goal", holds one item
  titled "Shown · ~<total> min" for a plan shown with no open decision, "Approved · ~<total> min"
  only for one the user's words approved, or "Proposed · ~<total> min" for one still waiting on a
  decision or an approval, with `detail` the plan's goal. Its other groups, each only when it has
  something in it: "Context", why the plan exists and what it starts from, one item per point;
  "Steps", one item per step titled "<n>. <step title> · ~<n> min", `tone` its status's tone as
  the progress segments are, and `detail` what the step changes and how, closing, only when it has
  something to say, with what a blocked step waits on, named as on the Plan tree, or Skipped, and
  "Added by agent" for a step whose origin is `agent`;
  "Decisions", each choice the plan settled with the option taken and why; "Verification", how
  the result will be checked; and "After the plan", what it leaves to the user, such as reviewing
  and merging, never with a time, since the agent cannot know how long the user takes.
- **`heading.notice`**, only while something waits on the user: `tone` `warning` and `label`
  "<n> question(s) waiting on you" when a question is open; otherwise, while a step is blocked,
  `tone` `critical` and `label` "<step title> is blocked". The question and what a blocked step
  waits for show on the Proposals page and the Plan tree.
- **`board` "Work"**, three columns, with Up next and Done setting `page_size` 5 so each shows five cards at a time:

| Column | `tone` | Cards |
| --- | --- | --- |
| Active | `accent` | Active and blocked steps: `detail` what the step changes, from its ledger entry, `tag` the plan's title when the task has several plans, `detail` opening with "Blocked:" and the very thing it waits on, as on the Plan tree, when blocked, `meta` its estimate, adding "· <done> of <n> parts" for a step with parts, counting parts not skipped. Each question whose evidence is still owed: `title` the question, `detail` the evidence being gathered, `tag` "Question". |
| Up next | `neutral` | Steps not started, in plan order, with `meta` as above and `tag` the plan's title when the task has several plans. |
| Done | `good` | Finished steps, `meta` their measured duration, left out when the ledger lacks its start or finish. |

- **`diagram` "Architecture diagram"**: one diagram covering every pull request the page covers, so
  an arrow can run from one pull request's code to another's. `prs`: each pull request, `ref` its
  name and `url`. `nodes`: the modules, services, skills or files the pull requests add, change or
  remove, each with `pr` naming the pull request that changes it and `change`, plus the unchanged
  parts they connect to, without either; `label` the name a reader finds in the code and `detail`
  its role in a few words. `edges`: the calls, reads, writes and data that pass between them,
  `label` what passes and `change` when a pull request adds or removes the connection. `steps`: how
  the change works, in order, one sentence each, with each step's number on the arrows it describes.
  Keep to the boxes the explanation needs, a dozen at most.
- **`table` "Ready to merge"**: one row per open or draft pull request, in merge order, with the
  columns Pull request, Repository, its `<owner>/<repo>`, Checks, Conflicts, Threads, Waits on and
  Ready, with `filters` Repository, Ready, and Threads as a `range`, always kept. Checks is
  "Passing", "Failing: <check>" or "Running", over the checks the change answers for, including CI baseline
  failures and their disposition while leaving out local-only baseline failures as
  `scope-of-change`'s **Encountered Issues** says; Conflicts "None" or "With <base>"; Threads the count of
  unresolved review threads; Waits on the pull requests, each by its name, or actions it needs
  first, or "Nothing".
  Ready is "Yes" only when its checks pass, it has no conflict or open thread, and nothing it waits
  on is left; otherwise it names the first thing missing.
- **`diagram` "Merge and deploy order"**: each open or draft pull request as a node, `label` its
  name, which `references` makes a link, and `detail` its `<owner>/<repo>`, with no `prs` frames; a merged
  pull request another still depends on joins with `change` `removed`, labeled as merged; and each
  environment a merge deploys to, such as a staging or production deployment, as a node with
  `detail` "deploys on merge" or "deployed by hand". `edges` run from a pull request to the one that
  merges after it, `label` what the later one needs from it, such as "its migration" or "its
  published package", and from a pull request to each environment its merge deploys. `steps` say in
  order, one sentence each, what to merge or deploy and what that sets off, each number on the
  arrows it releases; pull requests with no order between them share a step.
- **`outline` "Between merges"**: each action a merge needs done before the next one can go, grouped
  by the step it follows, such as `After acme/garden-api#119 merges`: repointing a dependency to the branch it
  merged into, regenerating the lock, publishing a build. Its `tone` is `critical` when skipping the
  item breaks the next step and `warning` otherwise.
- **`outline` "Deploy"**: per environment, what reaching it needs that the pull requests do not
  carry — a secret or setting to set, a grant, a build to publish, a migration to run by hand — and
  what deploying sets off, such as a migration running. Its items are presented as
  `user-facing-output`'s rule for deploy-only steps says: one that rule makes a reader-owned action
  takes Between merges' `tone` rule, and every other carries no `tone`.
- **`outline` "Once live"**: per environment, what the user can check after it deploys to know the
  change works there, such as a page to open, a job to watch or a log line to look for, each with a
  link where one exists; the agent checks none of it, as `merge-gate`'s **No Verification Or Deploy
  Work** says, so its items carry no `tone`.
- **`links` "Pull requests"**: each open and draft pull request, leaving out merged and closed
  ones, which need nothing more from the reader, in the order above, so each repository's pull
  requests stand together. `label` its `<owner>/<repo>#<number>`, `url`, `detail` its short title, then the
  checks and review state just read, `state` its
  `open` or `draft`, and, only when the head's checks fail, read the way the Ready to merge table's
  Checks column reads them, `status` Failing checks toned `critical`; the `state` icon already
  shows open or draft.
- **`questions` "Open"**: each open question, with its `recommendation`.
- **`questions` "Answered"**: each answered question with the user's `answer` in their words and
  `meta` "Answered <time>", the time it was given, with `page_size` 5.
- **`notes` "Decisions and notes"**: each recorded decision and each assumption made without the
  user, labeled as an assumption.
- **`table`**, only when the ledger holds tabular facts worth a grid, such as checks per pull
  request head.
- **`tree` "What each pull request changes"**, with `open_depth` 2: one entry per pull request
  the page covers, `label` its name and `meta` "<n> changes"; under it one entry per area its "What
  changed in" outline groups by, in that order, `label` the group's title and `meta` the count of
  its items, followed by "Config" and "Migrations" entries when its config or migration changes
  hold anything; and under each area one entry per change, `label` the item's title, or for config
  and migrations the `name` with `meta` its `change`, Added, Changed or Removed, and `tone` `good`,
  `accent` or `critical` to match. Each change carries `facets` Pull Request, its pull request's
  `<owner>/<repo>#<number>`, Area, its area's title, and Change, its `change` for config and
  migrations or "Code" for the rest, with `filters` Pull Request, Area and Change. The tree is the
  map; the details are in "Change details".
- **`tabs` "Change details"**:
  the tabs "Code", holding an `outline` "What changed in <short title>" per pull request the
  page covers, in the tree's order; "Config", holding the `changes` "Config changes"; and
  "Migrations", holding the `changes` "Migration changes". A tab with nothing in it is left out,
  and when only one tab is left, its sections stand on the page in place of the `tabs` section.
- **`outline` "What changed in <short title>"**, the short title from the pull request's name,
  since a section title shows no link: the pull request's changes grouped by the area
  they touch, such as `Report export` or `Search page`, never the task itself, with moves and renames last under
  `No behavior change`. Each item's `title` says in a few words what now happens, and its `detail`
  how and why it matters in one or two sentences a reader follows without the diff, then the
  files that make the change, each by its path with a `references` entry opening its diff in the
  pull request's Files changed view.
- **`changes` "Config changes"**: each value the application reads while it runs that a pull request
  adds, changes or removes, such as an environment variable, a settings field or its default, a
  feature flag, a secret it reads, or a key in its configuration file. A setting only CI, a workflow
  or a deployment pipeline reads stays out — a GitHub Actions input, a workflow variable, a job's
  timeout. `name` the name a reader sets, `change`, and `detail`
  "Default <value>, or New value <value> · <what the user has to do, or No action needed> · <file>",
  the file's path linked by a `references` entry to the line in the pull request's diff that sets
  it. A secret is named, never its value.
- **`changes` "Migration changes"**: each database migration a pull request adds, changes or
  removes. `name` the migration's file or revision, `change`, and `detail` "<what it does to the
  schema or stored data> · <what the user has to do, or No action needed> · <file>", the file's path
  linked by a `references` entry to the migration file in the pull request's diff.
- **Both `changes` sections**, when their items come from more than one pull request, give each
  item a `badge` with the short title of the pull request that makes it.
- **`outline` "Keep in mind"**: what a reviewer or the user needs to know about the changes
  themselves before relying on them — a risk, a limit, a behavior that surprises — grouped by area as above.
  What merging and deploying needs or sets off belongs to the Wrap up page, and nothing here
  restates how the work is delivered, such as that a pull request waits for the user's approval,
  stays a draft or runs its checks. `tone` is `critical` for what breaks something if missed and
  `warning` for what needs an action.
- **`references`**: each pull request in every form the page writes it, its name and
  "<owner>/<repo>#<number>", one entry per form, with its `url`, so every mention of it is a link.

Leave out withdrawn plans and questions, and a section with nothing in it, except the board,
which keeps its columns.

## Guardrails

- Show only what the ledger and the hosts verify. A time is measured only when the ledger holds
  both ends of it; anything else is an estimate and reads as one.
