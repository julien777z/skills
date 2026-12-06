---
name: triage-prs
description: 'Decide what happens to open pull requests — finish, revive, rework, close or hold — judging each idea against the current base, and bring the revived ones up to date. Use when asked to triage, sweep or clean up open or stale pull requests in one repository or across the user''s repositories and the libraries they depend on, to modernize, rebase or refresh an aging pull request, to bring a stale one back to life, or to judge whether one still belongs in the product.'
license: MIT
metadata:
  source: https://github.com/t3dotgg/tstack/tree/main/skills/modernize
---

# Triage PRs

Judge the idea, not just the branch. A clean rebase does not prove that a pull request still
belongs in the product, Git reporting no conflicts does not make it current, and its age is not
evidence that it is stale.

## Dependencies
- `session-ledger`
- `merge-conflict`
- `pre-production`
- `subagent-matrix`
- `use-dashboard`
- `execute-task`

## Scope

A run takes its pull requests one of two ways:

- **Named**: the invocation names them — one, or a set implementing one change across
  repositories, such as an API change and its client.
- **Sweep**: the invocation names repositories, or asks for the user's open or stale pull requests
  in general. Build the set as **Sweep The Repositories** says.

A set implementing one change across repositories is judged as one change with one group, since
landing one half without the other leaves each repository wrong. A sweep finds such sets itself, by
a pull request whose manifest, lockfile or workflow checkout points at another's branch, or whose
change consumes an interface another adds.

The invocation authorizes reading each pull request. For a named pull request judged **Revive**, it
also authorizes bringing its branch up to date and pushing it; in a sweep, only the ones the user
picks under **Choose A Group**. That is the user's direction to continue those pull requests,
whoever opened them. Merging, changing the base branch and widening the change stay with the user,
as the global rules' **Authorization** and the GitHub rules say; closing waits for the approval
**Choose A Group** asks for.

Record each pull request with `session-ledger` before reading it, as a `reference`, and as
`touched` once this run pushes to it or closes it.

## Sweep The Repositories

1. List the repositories the user controls: their personal ones and those of each organization
   they belong to where they can push, archived ones left out.
2. Mark the ones the current repository depends on, read from its manifests and lockfiles, git
   dependencies, submodules and workflow checkouts, and the ones those depend on in turn.
3. Send the list as a message the user sees before the question, each repository a link with its
   open pull-request count and, for a dependency, what depends on it; then ask through the
   question tool which are in scope, the current repository with its dependencies the recommended
   option.
4. List every open pull request in the chosen repositories, drafts included, with its base and
   head. Read the stacks as the GitHub rules' **Branches and Pull Requests** defines them: which
   pull request is based on, or carries the commits of, which other.

## Splitting The Work

Judge the pull requests in at most three parallel subagents, assigned and briefed as
`subagent-matrix` says: one for a run of three pull requests or fewer, otherwise one per batch of
about three. A cross-repository set stays whole in one worker even past three, and past nine pull
requests each worker takes a larger batch rather than a fourth worker starting. Each worker runs **Establish The Intent**, **Check What Changed Around It** and **Choose A
Group** for its share, read-only, and returns each set's **Output** fields with the evidence
behind every answer: the command, test or file and line it read. The parent checks each answer at
its source before it reaches the user, since `execute-task` treats a delegated worker's report of
an outcome as a claim, never evidence, and runs
**Bring It Up To Date** only after that check.

## Establish The Intent

1. Read each pull request at the host: its state, base, head repository and branch, head commit,
   author, labels, checks and review state, then its title, description, linked issues, commits,
   review threads and complete diff.
2. State the smallest coherent goal the change was trying to reach, before judging how it was
   built.
3. Fetch the latest remote base and pull-request head, using the pull request's actual base
   branch. Record the merge base, so the original change and what the base did since can be read
   apart.

## Check What Changed Around It

Read the commits and diffs the base gained since the merge base. Search merged and open pull
requests in the same repository when titles, code paths or behavior suggest a replacement or a
competing implementation, and for a set, in each repository it spans.

Look past overlapping lines:

- Has the same user-facing problem already been solved?
- Did the APIs, types, schemas, dependencies or boundaries it relies on change?
- Do both sides now claim the same behavior or invariant?
- Was the code it changes deleted, moved or deliberately simplified?
- Would landing it restore an old behavior or contract, or make two ways to do one thing?
  `pre-production` decides what a current change may keep of an obsolete owned contract.
- Is what it delivers still worth what it costs to maintain?

**Every question gets an answer, never a likelihood.** Whether the problem the change fixes still
happens on the current base is settled by evidence: reproduce it on the base with a test, a request
against the local stack or the code path read through to its outcome, or find the base change that
fixed it. "May still exist", "likely fixed" and "probably obsolete" are not findings; each names
work not yet done, and the run does it. Only an answer that needs a hosted service or a credential
the session lacks stays open, listed under **Not verified** with that blocker.

The effort already spent is not a reason to keep a pull request.

## Choose A Group

Choose one per pull request, or per set, before pushing anything:

- **`HELD`**: something other than its age keeps it open — an `on trial` or `self-improvement`
  label, guidance waiting on a still-open source pull request, a hold its own workflow set, or a
  stack built on it that rules out `CLOSE`. It is never recommended for closing, and its reason
  names the hold: the label, the pull request it waits on, or the pull requests stacked on it. Judge
  the rest of it as below and say which group it joins once the hold ends.
- **`FINISH`**: the goal is still wanted, the implementation is the right shape, and the base has
  not moved under it: it merges cleanly and nothing it relies on changed. It needs only the user's
  own `/finish-pr` run, which this skill never starts or asks for.
- **`REVIVE`**: the goal is still wanted and the implementation is still the right shape, but the
  base moved under it. Bring the branch up to date as **Bring It Up To Date** says.
- **`REWORK`**: the goal, or part of it, is still wanted, but bringing the branch up to date would
  keep the wrong implementation or parts the base already has. Describe the smallest credible
  rewrite against the current base: what it keeps from the pull request, what it drops because the
  base already has it or it no longer fits, and what the base already provides. Push nothing unless
  the user picks it.
- **`CLOSE`**: the change is superseded, obsolete, pointed the wrong way, or no longer worth its
  cost. Cite the concrete evidence: the merged pull request or base commit that replaced it, the
  code that no longer exists. Push nothing.

**A problem the change fixes that still happens on the base is never a `CLOSE`.** A pull request, or
a set, is `CLOSE` only when every part of its diff, in every repository the set spans, is accounted
for on the base, read part by part against the
code, never from its title or description alone: a pull request often carries more than its title
says. Another open pull request holding the same change is not the base, and one stacked on this
pull request's branch holds it only by building on it. One with any part still unsolved is `REWORK`,
scoped to that part, and a set with any part unsolved is `REWORK` as a whole.

Each choice goes to the user through the question tool, as the global rules' **Asking the user**
says, after the dashboard **Output** describes:

- **The `CLOSE` pull requests form one stale batch**, approved once: a single question whose
  approving option closes every pull request in it, each listed on the dashboard with the base
  change that replaced each of its parts. The user never picks them one by one. Close them without
  a comment.
- **The `REVIVE` and `REWORK` pull requests are offered for starting now, never for closing**: one
  question per pull request, or per cross-repository set as a whole, named by its title, with the
  options to start it now or leave it open as it is. A started `REVIVE` is brought up to date; a
  started `REWORK` starts its rewrite on new branches, and its old pull request closes once the
  new one merges. One left open stays as it is. In a named run, `REVIVE` pull requests are brought
  up to date without the question.
- `FINISH` and `HELD` pull requests take no question.

## Bring It Up To Date

For a `REVIVE` this run is authorized to push:

1. Work in a disposable worktree at the recorded pull-request head, leaving every existing
   checkout as it is.
2. Bring in the freshly fetched base through `merge-conflict`, resolving each collision by the
   change's goal and the base's newer invariants. A collision that shows a product or architecture
   disagreement reopens the group rather than being guessed through.
3. Compare the series before and after with `git range-diff`, and read the final diff against the
   base: no intended behavior is gone, and nothing the base already has is brought back.
4. Run the checks the GitHub rule's **Pre-Push Gate** requires for the touched area. Tell a real
   failure from one the base already has or one the environment caused, with its evidence.
5. Push with `--force-with-lease` pinned to the remote head recorded before the update. When the
   lease fails, fetch and judge again rather than overwrite someone's new work.

## Output

Every run delivers its result as a dashboard through `use-dashboard`, titled `PR Triage
Dashboard`, as session work, one page per run updated in place as the run's answers arrive. Each
pull request is named `owner/repo#number`, its repository by its full owner/name, wherever the page
names it:

- **Overview**: the group counts in `use-dashboard`'s metrics, `HELD` in a metric's `detail` when
  five groups have pull requests, then a table with one row per pull request set,
  grouped by group in the order `CLOSE`, `REWORK`, `REVIVE`, `FINISH`, `HELD`, its columns `Pull
  requests`, `What it does`, `Group` and `Why`. `What it does` is one plain sentence; `Why` is two
  or three sentences giving the recommendation and the evidence it rests on, and for `HELD` the
  hold. Each row opens its full write-up.
- **Proposals**, whenever the run puts a choice to the user, in the shape `use-dashboard` gives that
  page: each choice with what happens today, its options and the recommendation. A `REWORK` the
  user picks adds its open design choices here, each with a tree of what the rewrite touches:
  every area, the fields or behaviors in it, what each does today and where it lives.
- **Pull requests**: a table with one row per set, its columns `Pull requests`, `Problem still
  happens`, `What should happen`, `What moves, and where` and `Close it`, giving the run's
  recommendation in plain words, each row opening the same write-up. A sweep adds a `Repository`
  column and a page listing each repository in scope with its count per group.
- **Filters**: while the sets fall in more than one group, both tables declare `filters` Group, the
  Pull requests table adding a `Group` column after `Pull requests` for it; on a sweep they also
  declare Repository while more than one repository is in scope. A filter, and the `Group` column,
  is left out while its field holds one value.
- **A row's write-up**: an outline titled with what the set does, never its `owner/repo#number`,
  which a dialog title cannot link, holding the fields below, in this order, with `None` for an
  empty one, and each pull request and base change linked through a `references` entry.

| Field | Holds |
| --- | --- |
| Group | `FINISH`, `REVIVE`, `REWORK`, `CLOSE` or `HELD`, and one sentence on why |
| Pull requests | each with its state, its head before and, once pushed, after |
| Hold | for `HELD`: the label, the pull request it waits on or the ones stacked on it, and its group once the hold ends |
| What the base changed | each base change that bears on this one |
| Does the problem still happen | the answer and the evidence that settled it |
| Conceptual conflicts | each, or `None found` |
| Update | the range-diff result and push, or `Not pushed` and the group |
| Checks | each check run and its result on the head named |
| Rewrite plan | for `REWORK`: what it keeps, drops and builds on |
| Not verified | each open answer and the blocker that keeps it open |

The chat reply gives the dashboard's link and the count per group, then, per group, one line per
set with its recommendation, the rest on the dashboard past five, then the questions **Choose A
Group** describes. Keep observed facts and judgment apart: a fact names where it was read, and a
judgment says it is one.

## Guardrails

- Never comment on a pull request this skill handles; the GitHub rules' **Comments** section
  governs any post.
- Never force-push without the lease pinned to the recorded head.
- Never rebase an obsolete branch: a `CLOSE` stops before any update.
- Never close a pull request before the user approves its close, in the `CLOSE` batch or by picking
  its `REWORK`, nor one the GitHub rules' **Branches and Pull Requests** says a stack keeps open.
