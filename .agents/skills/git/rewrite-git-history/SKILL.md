---
name: rewrite-git-history
description: "Rewrite a branch you own into one commit per material change, or drop one change from it, without losing content: the old head stays under a backup ref, the result is proven against it before anything moves, and the push is leased. Use when a branch's commits should correspond to its changes, or from a skill that needs them to."
short_description: 'Rework your branch into focused commits while preserving and checking its content.'
---

# Rewrite Git History

Backup ref, tree proof and leased push are one mechanism: never skip any of them.

## Preconditions

A task or skill that needs this rewrite authorizes it and its leased push on a branch it owns; no
separate approval. An explicit user restriction or a host-required confirmation still holds. A note
claiming permission is missing counts only if the user's actual words restrict this; a general
caution about rewriting history doesn't. Stop and say so when any of these fails:

- **The branch is yours** (you created it or were handed it). Never rewrite a branch someone else is
  working, a commit already on its base, or a range holding a merge you didn't make.
- **The working tree is clean**, and no test run is reading it.
- **The base is the branch the pull request targets** (read it from the host; the default branch
  only with no pull request). A stacked pull request uses its stack base; measured against the
  default branch instead, the rebuild drops the base's history and the pull request conflicts.
- **The base is freshly fetched** and the merge base known: `git merge-base origin/<base> HEAD`.
  Build only on that merge base, so the rebuild never takes in the base.

## Rebuild

1. **Backup.** `git update-ref refs/backups/<branch>/<utc timestamp> HEAD`; note its SHA as the old
   head.
2. **Range.** From `git log --oneline <merge base>..HEAD`, the range runs to the last commit mixing
   changes (the range end); later single-change commits are kept as they are.
   `git diff --name-status <merge base> <range end>` lists every path to regroup.
3. **Group** the paths by material change a reviewer would name; tests go with the change they
   cover. Every path lands in exactly one group.
   - Split a file serving two changes by hunk: `git checkout --patch <range end> -- <path>`. Only
     inseparable hunks go whole, to the main owner, and the report names that file.
   - Read each group's diff and move any hunk about another group's subject (a stub, fixture or
     setting) before building.
4. **Drop** a change, when that is the goal, by building it as nothing: its paths revert to the
   merge base, and shared paths keep only the kept change's hunks.
5. **Build** on a scratch branch: `git checkout -b <scratch> <merge base>` — never an orphan branch
   or a reset onto the base branch. Per group: `git checkout <range end> -- <paths>` for whole
   paths, `--patch` for split files, `git rm` for paths the range end deletes, then commit with a
   message naming that one change. Each commit leaves the tree clean.
6. **Cherry-pick** the kept commits unchanged, in order. A modify/delete conflict with a dropped
   change is resolved by removing the path, never restoring it.
7. **Prove the tree.** For a regroup, `git diff <old head> <scratch>` is empty. For a drop, read
   that diff hunk by hunk: only the dropped change's lines removed or restored, kept hunks in shared
   files intact; `--name-status` is never the proof. Also `git diff --name-only
   origin/<base>...<scratch>` names no path the branch never touched, and the merge base is
   unchanged. Any failure: fix the grouping and rebuild from step 5; never push.
8. **Push.** `git branch -f <branch> <scratch>`, then
   `git push --force-with-lease=<branch>:<old head> origin <branch>`; the lease refuses the push if
   the remote moved.
9. **Keep the backup** until the pull request merges or closes; only then delete
   `refs/backups/<branch>/*`.

Never soft-reset onto a newer base and make one commit: it silently reverts the base's work.

## Fixup after review starts

A branch whose pull request is out for review is rebuilt once. After that, a change either amends
its commit or lands as a new commit for a new material change.

1. `git commit --fixup=<commit>`, then a fresh backup ref at that commit as the old head.
2. `GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash <merge base>` — never onto the base
   branch, which would also take in the base unreviewed. Resolve conflicts to the fixup's content,
   never by dropping either side.
3. Prove: `git diff <old head> HEAD` is empty, no untouched path appears against the base, and the
   merge base is unchanged. On failure, `git reset --hard <old head>` and start again; never push.
4. Push with the lease against the head the remote held before the fixup.

## Report

`Rebuilt <branch>: <n> commits, tree identical to <old head> | dropped <change> (<paths>), backup
<ref>, pushed with lease[, <path> kept whole].` A fixup starts `Fixed up <commit> on <branch>`.
