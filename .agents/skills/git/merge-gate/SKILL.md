---
name: merge-gate
description: Merge a pull request at the head its review accepted, once authorized — gate its checks, squash-merge, repoint consumers, refresh the checkout. Use when an authorized merge is reached; also owns release authorization, check exclusions and what follows a merge.
short_description: 'Take a reviewed pull request out of draft, gate its exact head, and merge it.'
---

# Merge Gate

## Authorization

- Runs only for a merge the caller may perform (`github.md`); otherwise the pull request stays
  draft. One authorization covers one named action on one change; a bare "yes" beside another
  request authorizes nothing it doesn't name.
- With authorization, never ask to merge; only a gate stops it: a relevant check not green, a head
  other than the accepted one, an unresolved conflict.
- While gates are paused, follow `stop-gates`' **Asking While Paused** first.
- A release or deployment needs its own authorization (a CI-test request covers test workflows
  only; read a workflow's jobs first). Run it through the existing entrypoint; fix an auth failure
  at its identity or grants, never with a bypass input, wrapper or alternate workflow.
- A moved source head never rebuilds a validated artifact; report its commit.

## Inputs

The accepted head SHA, its requirements, exclusions with evidence, and the fix rule (default:
`review-pass` over the fix's delta; a style fix closes with its author's re-read and checks). A
local result counts only with a receipt (command, source head, dependencies, result).

## Exclusions

Applied before any repair, recorded with evidence: a check the user waived by name; a default-branch
baseline or non-essential red check, per `scope-of-change`, unless the change needs its repair; a
runner interruption whose log shows no validation failure, when equivalent local validation passed
on the merge head. A local setup or container failure is repaired, never excluded.

## Gate

1. **Bind.** The head must equal the accepted SHA and the requirements the review's; otherwise send
   the difference through the fix rule and restart.
2. **Dependencies** (unless the caller skips this). Inventory what the whole head resolves for build
   and delivery — workflow checkouts, actions, code references, manifests, lockfiles, images —
   against the freshly fetched default branch. An input unchanged at the same location is exempt.
   Any other pull-request ref, testing branch or unmerged artifact blocks, even pinned by SHA. Prove merged with `git merge-base --is-ancestor <rev> <provider default>`
   or build provenance; missing provenance blocks. Tell the user what blocks. Once it merges,
   repoint every location to the maintained target, revalidate and repeat.
3. **Ready**, only here: GraphQL `markPullRequestReadyForReview` (REST ignores `draft`), then
   confirm `draft: false`. Use REST for everything else.
4. **Inventory.** A non-runtime diff (no executable source, dependency, test, runtime config or CI
   workflow) needs only its own checks and `git diff --check`. Otherwise read every page of check
   runs and statuses, every workflow job, and the triggers explaining missing ones. Local tests never replace a hosted result. A skipped or missing
   job is no coverage until its condition shows it inapplicable. A suite this pull request made
   slower than the base run, past `test-fixture`'s budget, fails.
5. **Drive to terminal.** Poll the exact head every 30–60 s until every applicable job is terminal;
   stay on it meanwhile. A pending status is a cache: past a job's usual time, read its log.
   Never cancel, rerun or push a speculative fix on pending status alone. A moved base whose
   changes touch execution inputs goes through `merge-conflict`.
6. **Fix failures.** An interrupted attempt takes an equivalent success or a rerun
   (`POST /repos/{o}/{r}/actions/jobs/{id}/rerun`). For real failures, read every log first, fix
   the causes, reproduce each with the job's command, and push once all pass locally — unproven
   only for credentials this session found absent or runner-specific behavior. Never rerun for
   green, or skip, disable or quarantine a test. Never stop a local service you didn't start. Every
   fix, conflict resolutions (`merge-conflict`) included, goes through the fix rule; the gate repeats.

## Merge

Recheck dependencies and head, then `PUT /repos/{o}/{r}/pulls/{n}/merge` with
`merge_method=squash` and `sha=<accepted head>`, so a changed head is refused; require merged.
Never bypass branch protection.

## After the merge

1. **Consumers.** Search open pull requests in every repository for the merged branch and SHA;
   repoint each pin to the maintained target until green, or name another session's.
   Never delete the branch while pinned.
2. **CI commits.** Poll jobs that push generated commits to the target to terminal; verify the
   fetched tip holds the merge and their commits.
3. **Agent configuration.** After Agent Sync succeeds, run `update-skills` and verify installed links.
4. **Refresh the primary checkout** unless the caller owns it. Wait out any in-progress Git
   operation. Drop a local edit only when the fetched tree holds it exactly; stash the rest by path
   under a name and verify it; a detached or diverged start, or a target another worktree has checked out (switch that worktree),
   gets a preservation branch at its commit. Then
   `git switch --no-overwrite-ignore <target>`,
   `git merge --ff-only --no-autostash --no-overwrite-ignore <tip>`; require a clean
   `git status --porcelain --untracked-files=all`.

## No Verification Or Deploy Work

Verification runs before the merge; afterwards never check whether the change is live, follow
deploy outcomes, test the merged branch, or wait for a deploy — unless the task's stated outcome is
a deploy, release or restored deployed operation.

## Report

`Merged: <link> at <sha> — checks (baselines with disposition), consumers, sync, refresh`, or
`Not merged: <link> — <gate>: <evidence>`.
