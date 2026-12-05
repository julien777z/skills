---
name: defer-execution
description: Get an unrecorded scope of work done on its own branch off the default branch instead of folding it into the change in flight — now in a worktree, or after the originating pull request merges. Not for work that already has a deferral record. Run only when the user asks for it.
short_description: 'Schedule separate work on its own branch, either now or after the current pull request merges.'
---

# Defer Execution

The scope is committed work that must be reviewable and mergeable on its own. This skill creates no
deferral record; for work `defer-scope` already recorded, decline and tell the user to run
`/execute-defer-scope` on that record. Never use it to move a fix out of the change under review —
that is a deferral, and `acceptance-gate` triage decides it.

## Choose the route

Say which route and why, every time.

- **Now, in a worktree** — whenever the scope cannot conflict with the change in flight, at any size.
- **After the merge** — only when the merge supplies something the scope uses: it touches files the
  current branch touches, or its shape depends on what the change lands. Name which.

Conflict is about files, not topic. List the branch's files with
`git diff --name-only $(git merge-base origin/<default-branch> HEAD)`, plus the files its plan will
touch. No overlap means no conflict; a scope that only adds files never conflicts; renaming or moving
a file the branch edits always does. Resolve an unclear overlap by reading further, never by
defaulting to the merge.

## Now

1. `git fetch origin <default-branch>` and
   `git worktree add <path> -b <prefix><slug> origin/<default-branch>` — never from the current branch.
2. Delegate to one worker (`subagent-matrix`, standard tier) scoped to the worktree, once no other
   worker is changing the same files, with the scope, path and the push cadence from `github.md`.
3. Validate in the worktree with the repository's checks, push, open a draft pull request titled for
   the work, remove the worktree and confirm the original working tree is unchanged.

## After the merge

1. Add a step to the task notes (`session-ledger`), mirrored in the harness task list: "After
   <pull request> merges: <scope>". It is bookkeeping, not a deferral record.
2. Tell the user it is queued behind that pull request, and repeat it in every turn's report while
   queued.
3. Observe the merge from what arrives — the merge result, a closed notification, a fetch showing the
   squash commit, the user — never a timer, monitor or check-in.
4. The turn that observes the merge creates the branch from the fetched default branch (never from or
   on the merged working branch), after any post-merge finalization in flight, then pushes and opens
   a draft pull request. A turn never ends with the scope still queued after its merge; otherwise
   that turn says what blocks it.
5. The invocation stays in force until the branch exists: after a compaction or summary, re-read the
   step, check the merge, and start it.

## Joining an existing deferred branch

A further scope joins an open or queued deferred branch only when a reviewer would read the two
together (same feature, defect or area); anything else gets its own branch. Agent configuration and
source go on separate pull requests. Update the body to cover added work.

Opening the pull request completes this skill; merging it needs its own authorization.
