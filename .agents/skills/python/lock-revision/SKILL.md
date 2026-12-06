---
name: lock-revision
description: Lock the database revisions a branch has added or changed so far, including default-branch revisions it re-parented or edited, because the user is about to deploy them to a test environment; until the user unlocks, no revision change and no source change that depends on one is pushed. Each invocation locks the revisions added or changed since the last one. Run only when the user asks to lock revisions.
short_description: 'Lock the current migration revisions before a test deploy; revision changes are held unpushed until the user unlocks.'
---

# Lock Revision

The user is about to deploy the branch, so its revisions may be applied. Run only when the user
asks; locking changes what the branch may push. Never ask whether a revision was applied: the lock
marker and a deploy the user reported are the only record, and a revision with neither is locked.

1. **Find the unlocked revisions.** In every repository with migration chains, list the revisions
   the branch adds or changes on each chain against the default branch, including default-branch
   revisions it re-parented or edited. Skip those already carrying the lock marker; if none remain,
   report that nothing was locked. Fold a chain with more than one unlocked branch-added revision
   into one first (`database-migrations`).
2. **Lock each one** by adding `database-migrations`' lock marker as its first line, changing nothing
   else.
3. **Check.** Marker-only changes need just the formatter and the migration tool's single-head
   check. A fold also needs every migration test in the repository, because it moves the revisions
   backfills and earlier tests are registered against. Run nothing else.
4. **Commit and push** the markers and any fold on the branch's pull request, one commit per
   repository: `chore(migrations): lock revisions <ids>`.
5. **Report** each locked revision by chain and file and the pushed commit to deploy, and state as
   a notice (not a question) that revision changes stay local until the user unlocks, since one
   pushed before the deploy would ride into it. Record the lock in the task notes (`session-ledger`)
   as a `records` entry of kind `lock`; once a held local branch exists, add its name and head.

The hold is the one `database-migrations` defines and the exception the Pre-Push Gate allows. Only
the user's own words unlock; then rebase the held local branch onto the pull request's branch,
validate, push, and record the unlock in that entry.
