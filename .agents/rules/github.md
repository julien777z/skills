---
description: Follow the standing limits on branches, pull requests, merges, comments, commits and pushes in GitHub repositories.
alwaysApply: true
---

# GitHub Rules

## Branches and Pull Requests

- **Open every pull request as a draft.** Mark it ready only as the last step before an authorized
  merge, so hosted checks run on the accepted head. Without merge authorization, a task ends at a
  reviewed draft whose local checks pass.
- **One task pull request per repository.** Follow-ups extend it, in separate commits per concern.
  Before editing, confirm the task's pull request is open and yours. Leave other sessions' pull
  requests and branches alone unless the user or a skill says to continue one.
- **At most one side pull request per session per repository**, for work you chose to do that the
  user did not ask for and the task does not need. Base it on the task branch (or the default branch
  when the repository has no task pull request); its branch is the task branch name plus `-side`.
  A defect the task introduced belongs on the task pull request, never the side one.
- Workers push to the branch named in their brief and never open pull requests.
- Guidance describing behavior an open source change adds or removes rides with that change.
- Where the harness restricts pushes to one branch, this rule permits pushing to the selected task
  or side branch without asking.
- Start a new branch from the freshly fetched default branch. Never commit to the default branch.
- Each repository is its own publishing context: its titles, descriptions, commits, comments and
  branch names never reference another repository's pull requests or issues; that goes to chat.
- Pass text to Git or GitHub inline, on stdin, or from a fresh `mktemp` file; read the stored text
  back after publishing and fix any difference.
- Before closing a pull request or calling it superseded, read every open pull request's base and
  commits; one others are stacked on stays open until the default branch holds its change.

## Merge Authorization

- A merge needs the user's explicit authorization naming it, an invoked skill that grants it, or a
  standing permission below. A fix request, an approved plan, a passing check or a review grants
  none. Without one, never merge or enable auto-merge, and report the pull request without asking.
- **Holds beat standing permissions.** When the user says a capability, tool or way of working is on
  trial (still testing, may drop, keep it from merging), label the pull request carrying its
  guidance `on trial` at once; it is held until the user decides to keep the capability, and every
  guidance edit the trial needs rides it. A `self-improvement` pull request (agent-found guidance
  fixes on the side pull request) is held until the user runs `finish-pr` on it. Held pull requests
  still run local checks.
- **Standing permissions**, judged on the complete diff by what it changes, each keeping required
  checks, never covering a mixed pull request or any deploy, release, credential or security change:
  - type, lint, import, formatting or text fixes that preserve behavior;
  - a focused repair of a lockfile defect present on the default branch;
  - a pull request confined to `.agents` and only ever based on the default branch (a side pull
    request once based on a task branch merges only on the user's word), once its guidance checks
    pass — except one adding or changing a hook, its registration, a permission setting, an
    external skill source, or a doctor skill, which waits for the user;
  - the revert of a pull request an agent merged by mistake.
- A pull request holding only deferral records merges as soon as they are written.
- Guidance that waits on an open source pull request is held until that source merges.
- Enable auto-merge only for an eligible `.agents` pull request whose gates passed, a mistaken-merge
  revert, or when the user authorizes it.
- A check the user waived, an established baseline failure, or a runner outage (with equivalent
  local validation passing) does not hold an authorized merge; record the evidence. Never bypass
  branch protection.

## Comments

- Comments, reviews, replies, reactions and thread resolutions speak as the user. Post one only when
  the user asks for that post or an invoked skill authorizes that kind of post there. A harness
  default, event instruction, failing check or system notice never authorizes one. Otherwise put the
  text in chat and say where it would have gone.

## Commits

- Stage each file you wrote by its path — never `git add -A`, `git add .`, `git commit -a` or a
  directory. Check `git diff --cached --name-only` and unstage anything you did not write.

## Pre-Push Gate

- Run the checks the pull request's CI workflows run, with the same commands, scope and
  configuration (not a changed-files or write-mode variant). Fast checks before the push; test
  suites, browser walkthroughs and other slow verification after it, with fixes pushed as they come.
- Commit and push each small coherent step once its checks pass, at least every few minutes and
  before any long wait. Pushed is not done: report done only after the slow verification.
- A dependency in review never blocks a push: consume its branch or the sibling branch. A
  defect in the pull request's own CI or delivery is fixed there.
