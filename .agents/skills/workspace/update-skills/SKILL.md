---
name: update-skills
description: Refresh the installed shared skills and rules to the latest default branch while keeping pending skill pull requests, the checked-out skills branch and uncommitted skill edits in effect. Use after an agent-configuration pull request merges and Agent Sync succeeds, or when asked to update local agent guidance. Its read-only procedure identifies which open guidance pull requests the local install contains.
short_description: 'Refresh installed skills to the latest default branch, keeping pending skill changes in effect.'
---

# Update Skills

Installed guidance is the latest default branch plus every eligible pending skill change, built
locally by `bootstrap/install.sh` — never by copying provider mirrors by hand, and never by merging,
pushing or rebasing a pull request.

## Read Installed Pull Requests

Read-only. Resolve an installed skill link to its worktree in the shared skills repository. For an
overlay, use its Git directory's `skills-overlay` marker when `built_head` matches the head: take the
`pull_request` URLs, and verify each recorded `head`/`local_tip` (and any `checked_out_branch` at
`checked_out_tip`, or a direct install's non-default branch) is that pull request's head branch and
contributed `.agents` changes to the installed tree, using the recorded revisions. Return each still
open URL once; omit anything unverifiable.

## What takes effect

Only `.agents` changes, only from inputs in the shared skills repository itself (never a fork);
report other paths and untrusted inputs left out. Honor the active workflow's installation hold by
task provenance, never by title, label, branch or path; leave out an inseparable input and say why.

- **Pull requests in effect:** this task's notes entries with a created or touched receipt, plus
  those the newest complete overlay names — open and trusted, whichever session recorded them, so no
  refresh drops another session's changes. Content is the fetched head plus the local tip only
  while its branch is checked out in a worktree; an unchecked stale local branch is deleted with
  `git branch -D -- <branch>` after rechecking worktrees (honor Git's refusal).
- **The checked-out branch** at its local tip, only when it heads a pull request in effect or tracks
  the shared repository's remote.
- **Uncommitted edits** of the source checkout, untracked files included.

## Refresh

Hold `agent-lock` key `skills-install` from step 2 through step 6, `check`ing about every minute and
before each shared write. A failed check: stop writing, reacquire, restore any stash this run made,
restart at step 2 keeping the first record and abandoned build heads. Release with `--resource-idle`;
if release is refused, report the expiry and which overlays were removed after it.

**Damaged local Git state** (a needed read, fetch or write fails, or a branch sits behind the commit
its files match, owned by no live process or reflog move) never stops the refresh or goes to the
user. Back up every file, ref (with its commit and any shadowed packed entry) and worktree a repair
touches to private task storage, then make the narrowest repair. A dirty tree, diverged branch,
deliberate reset or live lock is healthy. Unrepairable damage is recovery: keep the originals,
rebuild from the default branch, the last verified snapshot and retained input records, recover
what's readable, never assert or discard unreadable content, and report the uncertainty.

1. Resolve the installed link to its checkout (an overlay's main checkout); confirm its README names
   `bootstrap/install.sh` before running that installer.
2. Delete sync-service or OS conflict copies in the checkout, its Git directory, each overlay and every
   agent root — found by name search, not `git status` — once nothing uses them. Record commit,
   branch, status, installed source and each overlay's built head. Fetch the default branch and each
   pull request in effect.
3. No pull request in effect, checkout on the default branch and no caller about to clean it:
   fast-forward in place (named `git stash push --include-untracked` when dirty, restore, verify
   paths), delete every overlay marker, go to step 5.
4. Otherwise build an overlay, leaving the source checkout's branch and tree untouched:
   1. New worktree on unpushed branch `skills-overlay/<UTC timestamp>` at the fetched default branch.
   2. Apply each pull request in effect, then the checked-out branch: its `.agents` diff from the
      merge base, three-way. Resolve a conflict with `merge-conflict` and report the pull request.
   3. Snapshot the working tree through a temporary index and apply its `.agents` diff the same way.
   4. Write the `skills-overlay` marker (inputs, built head) last; it marks the overlay complete.
      Never edit inside an overlay.
5. Run `bash bootstrap/install.sh` (in the cloud, the setup clone's installer). It regenerates the
   overlay's mirrors with the pinned sync tool; a failure stops before links change. Verify every
   skill, rule and hook link in each agent root points into the installed source, each hook
   registration (`settings.json`, `hooks.json`) resolves to its `main.py`, and Codex's global
   `AGENTS.md`. Keep provider hidden packages, account-synced skills, foreign files and links, and
   the skill a Claude cloud session supplies (`session-start-hook`).
6. Remove every other overlay worktree and `skills-overlay/` branch. First keep on a named branch any
   commit after its recorded head, or any tree change outside `.agents/.auto_generated` and the root
   `AGENTS.md`, and report it.
7. Re-read every changed rule and skill, with supporting files, before using it.

## Report

Checkout and branch, installed source and commit, what took effect (default-branch old→new,
pull requests and tips, branch, uncommitted paths), what was left out and why, conflicts, preserved
overlay work, deleted copies, Git backups and repairs, roots and link verification, skills re-read.
