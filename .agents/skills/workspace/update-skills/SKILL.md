---
name: update-skills
description: Refresh the installed shared skills and rules to the latest default branch while keeping pending skill pull requests, the checked-out skills branch and uncommitted skill edits in effect. Use after a pull request that changes agent configuration merges and its Agent Sync run succeeds, or when the user asks to bring local agent guidance up to date. Its read-only procedure identifies which open guidance pull requests the local install contains.
short_description: 'Refresh installed skills to the latest default branch, keeping pending skill changes in effect.'
---

# Update Skills

Refresh the user-level agent roots from the shared skills repository. An agent runs this skill
after a merge of agent configuration whose Agent Sync run succeeded; cloud setup also runs the
installer when a session starts.
This skill never copies provider mirrors by hand.

## Dependencies
- `session-ledger`
- `merge-conflict`
- `agent-lock`

## Read Installed Pull Requests

This is a read of the active installation. Resolve an installed shared-skill link from the
session's agent root to its Git worktree and confirm it belongs to the shared skills repository.
For an overlay, read the `skills-overlay` marker in that worktree's Git directory. Use the marker
when its `built_head` matches the worktree's head. Take candidate URLs from the `pull_request`
fields in `pull_requests`. Read each recorded `head` and any `local_tip` from its merge base
with the overlay's `base`, and verify the resulting `.agents` changes contributed to the installed
tree. Use the recorded revisions even when the remote pull request head has advanced.

An overlay can also carry the recorded `checked_out_branch` at `checked_out_tip`. For a direct
installation from a non-default branch, use the installed branch and its commit. In either case,
verify that the branch is the pull request's head branch in the shared repository. Check its
contribution in the installed tree in the same way, using the pull request's base when there
is no overlay.

Verify each candidate is still open on the hosting service and return each confirmed URL once.
If the worktree, input or pull request state cannot be verified, omit that candidate.

## What Takes Effect

Honor the selected workflow's installation hold using task and workflow provenance before selecting
overlay inputs, including changes in a recorded pull request, branch, working tree or prior overlay.
Keep unrelated pending changes in effect; when an input cannot be separated safely, leave that input
out and report the concrete limitation. Never infer provenance from a title, label, branch or path
substring. Task-owned isolated installations remain available when the workflow permits them.

**The installed guidance is the default branch plus eligible pending skill changes.** Refreshing never
parks eligible pending work where it stops taking effect: the latest default branch, the agent configuration
of every pull request in effect and of the checked-out branch, and the checkout's uncommitted edits
all take effect together. The merge is local; it never merges, pushes or rebases a pull request. In
a cloud session the source checkout is the attached skills checkout; with nothing attached, the
setup clone stays on its configured branch.

**Only `.agents` changes take effect, and only from trusted inputs.** Each input contributes its
changes under `.agents` and nothing else; the report lists the other paths it carried. An input is
trusted when it lives in the shared skills repository itself, never a fork or another repository;
an untrusted one is left out and reported.

- **Recorded pull requests** are the `artifact` entries `session-ledger` holds for this task with a
  `created` or `touched` receipt, open on the host and trusted. A `reference` entry never takes
  effect. A merged pull request arrives through the default branch.
- **Pull requests in effect** are the recorded ones plus each pull request the current overlay —
  the newest complete one, read at step 2 — names in its stored inputs that is still open on the
  host and trusted, whichever session recorded it, so one session's refresh never drops another's
  pending changes from the shared install.
- **Pull request content starts with the fetched remote head.** Apply its local tip on top
  when present. For a trusted pull request in effect whose fetched and local changes are
  limited to guidance or its tooling, include unpushed commits only while its head branch
  is checked out in an existing worktree. An unchecked local head branch for such a pull request is stale.
  Recheck the worktrees immediately before deleting that exact local branch with
  `git branch -D -- <branch>`. If Git refuses, honor the refusal and reevaluate local-tip
  eligibility. Use the fetched head after deletion. An earlier overlay marker supplies pull
  request provenance only.
- **The checked-out branch**, when it is not the default branch, takes effect at its local tip only
  when it is the head branch of a pull request in effect or its upstream is a branch on the shared
  repository's own remote. A branch with no upstream, or one tracking a fork, is left out; its
  uncommitted edits still take effect.
- **Uncommitted edits** are the source checkout's working tree, untracked files included.

## Refresh

Hold `agent-lock` on the key `skills-install` from step 2 until step 6 finishes, so two sessions
never build or remove overlays at once. Its `check` renews the lock, so run it about every minute
while the refresh runs and before every write to shared state: step 2's deletions, step 3's stash,
fast-forward and marker deletion, step 4.4's marker, step 5, each removal in step 6, and each
repair of damaged Git state. A failed check is a lost lease: stop writes immediately, reacquire the
lock, restore any stash this run pushed and verify its paths, then restart at step 2. Keep step 2's first record whole and the head each abandoned build
reached; the restarted step 2 adds only overlays that record lacks. Repeat recovery after each lost
lease until verification succeeds. After safe cleanup, release the lock with `--resource-idle` once
step 6 finishes. A release the tool refuses means a successor took the lock after it went unrenewed:
release nothing, and report that the lock expired and which overlays were removed after it did.

**Local Git damage in the skills checkout never holds a refresh and is never put to the user; it is
backed up and repaired, whoever's branch it is.** Damage is local Git state that makes a read, fetch
or write this refresh needs fail, or act on a branch pointing behind the commit its index and files
already match, and that no running Git process or deliberate move recorded in the reflog owns. A
dirty tree, a branch diverged from its upstream, a deliberate reset, a lock a live process holds and
a loose ref whose commit exists overriding a packed one are healthy and left as they are. Repair
damage under the lock as soon as a read or fetch from step 2 on reports it; damage seen at step 1 is
repaired once step 2 holds the lock. Before each repair, copy to private task storage every file it
replaces, deletes or rewrites, each ref it moves or removes with the commit it held and the commit
of any packed entry it shadows, and the files of each worktree it affects. Then make the narrowest
repair that lets the failing operation succeed, leaving every other ref, packed entry, worktree and
file as it was.

A local fault that has no repair in place, such as an unreadable object, overlay or managed link, is
recovery work, not completion. Preserve the original state and reconstruct a healthy source from the
latest default branch, the last verified complete snapshot and retained trusted input records.
Recover every readable pending change and preserve unreadable originals for later recovery; do not
assert their contents or silently discard them. Repair the native installer or its owned source as
needed, and resume the refresh through link verification. Link verification proves which source was
installed, not the contents of unreadable inputs: report that uncertainty and continue investigating
retained originals without holding installation. Use retained ownership records and installer
preflight to distinguish managed links from foreign links. Reading merged guidance does not install
it. Preserve foreign files and links outside user skill roots, native skill namespaces, trust checks
and lock ownership throughout.

1. Resolve an installed user-level skill link to its Git checkout. When the link resolves into an
   overlay worktree, use the main checkout it is a linked worktree of. Confirm the checkout is the
   shared skills repository and its README identifies `bootstrap/install.sh`.
2. Delete every copy a file-sync service or the operating system made in the checkout, its Git
   directory, each `skills-overlay/` worktree and every user-level agent root: find them by a
   name search of each tree and its Git directories, never `git status` or `ls`, and delete each,
   whatever it holds, once no process, worktree or session uses it. A copy is neither an uncommitted edit that takes effect nor damaged Git state: it takes no
   backup, and step 4.3's snapshot leaves out one still waiting to be deleted. Then record the
   checkout's current commit, branch, working-tree
   status, installed source, and each `skills-overlay/` worktree with the built head its marker
   stores. Fetch the remote default branch and the branch of every pull request in effect.
   Apply **What Takes Effect** to their local branches using `git worktree list --porcelain`.
   When step 4 replaces an overlay based on a stale tip, keep the old marker for pull request
   provenance until the replacement is verified, then retire it under step 6.
3. **With no pull request in effect, the checkout on the default branch, and no caller about to
   clean the source checkout**, fast-forward it in
   place: create a named `git stash push --include-untracked` when the tree is dirty, fast-forward,
   restore the stash and verify the original paths are present. Its uncommitted edits stay live
   through the links into it. Then delete every overlay's `skills-overlay` marker, so the installer
   returns to the checkout, and continue at step 5.
4. **Otherwise build a new overlay**, and leave the source checkout's branch and working tree
   exactly as they were apart from a repair of damaged Git state, since the session goes on editing
   and pushing there. The installed links keep pointing at the previous source until the new overlay
   is complete:
   1. Create a new linked worktree beside the checkout, on a fresh local branch named
      `skills-overlay/<UTC timestamp>` that is never pushed, at the fetched default branch.
   2. Bring in each pull request in effect, then the checked-out branch: apply the input's
      `.agents` diff from its merge base with the default branch three-way. For a
      conflict between the default branch and an input or between two inputs, invoke `merge-conflict`
      with the overlay as built so far, the applied input and its comparison base. Commit the resolved
      tree it returns; otherwise commit the applied input. The report names each pull request that
      will need the same resolution.
   3. Snapshot the source checkout's working tree, untracked files included, through a temporary
      index without touching the checkout, apply its `.agents` diff from the checkout's branch head
      onto the overlay. For a conflict, invoke `merge-conflict` with the overlay as built so far, the
      applied snapshot and the checkout's branch head as its comparison base; commit the resolved
      tree it returns; otherwise commit the applied snapshot in the overlay.
   4. Write the overlay's inputs last, to a `skills-overlay` file in its own Git directory: each
      pull request in effect, the checked-out branch, and the overlay's built head commit. That file
      marks the overlay complete, and the installer then installs from the newest complete overlay
      of the source checkout. Never edit inside it: guidance edits go to the source checkout and
      reach the next overlay at the next refresh.
5. Run the installer: `bash bootstrap/install.sh` from the source checkout on a local machine, or
   the setup clone's installer in a cloud session, which selects the attached checkout and relinks
   every cloud home. The installer fetches a cloud setup clone's configured branch and
   fast-forwards it, and installs from the newest complete overlay when one exists, first
   regenerating that overlay's provider mirrors with the sync tool its workflow pins, so pending
   rule and agent edits reach the providers that link a generated copy. A failed regeneration stops
   the installer before any link changes; treat it as recovery work. Resolve each
   installed skill, rule and hook link in every existing user-level agent root and confirm it
   points into the installed source. Confirm each hook registration the installer wrote — in
   Claude's `settings.json` and Codex's and Cursor's `hooks.json` — resolves to its expected
   `main.py`, unless the installer warned that it registered none. Startup repair runs from the
   installer checkout so it can repair missing hook links. Check Codex's global `AGENTS.md` link
   when Codex is installed. Preserve provider-owned hidden packages, Claude account-synced skills and the `session-start-hook` skill
   a Claude cloud session supplies. The installer reconciles other user skill entries to the
   selected catalog, replacing foreign links and real entries. Real
   files and foreign links for other artifact types remain protected by conflict preflight.
6. Once the links point into the installed source, remove every other `skills-overlay/` worktree of
   the checkout, complete or not; this step alone removes overlays. First compare each with the
   built head step 2 recorded for it, or for each of this run's abandoned builds the head it
   reached, or, for a markerless overlay this run never recorded, its starting commit: preserve a
   commit after it, or a working tree that differs from it outside the files the mirror regenerates,
   `.agents/.auto_generated` and the root `AGENTS.md`, on a named branch, and report it. Then remove
   the worktree and delete its `skills-overlay/` branch, along with every `skills-overlay/`
   branch left without a worktree.
7. Read every shared rule and shared skill that differs between the recorded and the new installed
   source, with each changed skill's supporting files, before using them in the current session.

## Report

Report the source checkout and the branch it was left on, the installed source and the commit its
links resolve to, what took effect — the default branch's old and new commits, each pull request in
effect with the tips brought in, the checked-out branch, and the uncommitted paths applied — every
input or path left out and why, every conflict resolved in the overlay and the pull request it
belongs to, anything preserved from a removed overlay, each sync or operating-system copy deleted,
each backup of damaged Git state with its location and each repair made, the roots refreshed, link
verification, and the skills and rules reread. Name any preserved unreadable originals and the
evidence used to reconstruct the installed source.
