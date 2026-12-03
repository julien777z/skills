---
description: Follow the standing limits on branches, pull requests, merges, comments, commits and pushes in GitHub repositories.
alwaysApply: true
---

# GitHub Rules

## Branches and Pull Requests

- **Open every pull request as a draft.** Keep it draft through review and mark it ready as the last
  step before its authorized merge, so tests run on the accepted head. A dedicated CI baseline fix
  may be ready earlier to run its failing check; restore draft if its merge is withheld. Never ready
  another pull request for tests, completion or handoff. Without merge authorization, completion is
  a reviewable draft whose **Pre-Push Gate** and completion review passed; a held self-improvement
  pull request needs its local checks. Hosted tests are required at merge. Read a check that runs on
  a draft whenever reporting its state, including after any push.
  Fix a failure the change introduced or worsened on that pull request, setup included; a failure
  already on the default branch follows the baseline decision route.
- **Each repository is an independent publishing context.** Its pull-request text, comments, issue
  text, branch names and commit messages describe its own changes and never reference another
  repository's pull request or issue in any form, a dependency included; cross-repository links,
  coordination and merge order go in user chat and private task evidence. The skill holding the
  conventions for repository text says how such text is checked.
- **Text handed to Git or the hosting service is staged where only its author writes and read back
  once published**, as the skill holding the conventions for repository text says.
- **What the user asks for during a task goes on the task's pull request in that repository**, the
  session's open pull request for the task there: a follow-up, a correction, a request to move,
  rename or add files, and work the agent did for the task. A guidance edit goes where the side pull
  request bullet below says. Before proposing a branch, assigning a worker or starting edits,
  resolve that pull request from its creation or authorized-continuation receipt, carried forward
  when a follow-up starts a new task in the same session, and verify its owner, open state and
  scope. Distinct concerns and worker contributions stay on it in separate commits. Open another
  only when none is in progress, the user directs a split, the work is side work, a skill in use
  places work on its own pull request, or a new manually dispatched workflow needs its placeholder
  pull request. Continue another session's pull request only when the user, an invoked skill or a
  repository rule explicitly directs it; a matching topic, existing branch, open state or recorded
  touch does not. Other sessions' pull requests and branches stay untouched, apart from damaged
  local Git state a skill installing shared guidance backs up and repairs.
- A user-chosen CI baseline fix uses its own pull request, separate from task and side pull requests.
- **Each session keeps at most one side pull request per repository**, agent configuration and
  source together, one commit per concern. It holds every guidance edit the session makes, a
  worker's repair included, apart from the self-improvement fixes the **Merge Authorization** hold
  below puts on their own pull request, and side work, which the task does not need, no user asked
  for and the change did not introduce: a defect, warning, deprecation or upgrade the agent noticed,
  a lint or cleanup fix, or its own scope increase. A guidance edit goes on the task's pull request instead
  when the user names that pull request for it, or when the task's pull request holds only agent
  configuration and the edit is a guidance follow-up or correction the user asks for; a user asking
  for a guidance edit alongside a task whose pull request carries source, in the same request
  included, does not put it there. A guidance edit recorded after its batch froze waits for the next
  batch wherever it goes, apart from a self-improvement fix, as `session-ledger`'s **Guidance
  Batches** says. Side work is fixed on the
  side pull request during the task as `scope-of-change` says, apart from cleanup a record ground
  holds, which is recorded; a noticed defect, deprecation or printed warning is never recorded, left
  or offered.
  - Its branch starts from and is based on the task pull request's branch, so the task's merge
    leaves it no conflict; once the task merges, retarget it to the default branch, bring that base
    in and rerun the affected gates. With no task pull request in the repository, as in the skills
    repository while the task's code lives elsewhere, it is based on the freshly fetched default
    branch, and while it holds only agent configuration it is the session's agent-configuration
    pull request.
  - Select it from this session's ledger: one with this session's creation receipt or one the user
    explicitly directs it to continue, verified remotely, never by a touch or reference receipt,
    topic, branch, open state or batch record. Fold a duplicate this session opened into the first,
    then close it saying where the work went; never retarget, close or fold in another session's.
  - Agent configuration is the whole canonical `.agents` tree, hooks included: skills with their
    own scripts, assets and templates, rules, agent definitions and hooks; installers, workflows and
    tooling outside it are source work.
- **Every worker pushes to the branch of the pull request the work continues**, named in its brief,
  fetching and rebasing its unpushed commits onto the remote branch before each push, and never
  opens a pull request: without a branch in its brief, it hands the edit up. A branch per worker,
  integrated later, is the same split with the integration deferred.
- **Guidance true only once a still-open source pull request merges**, describing behavior it adds
  or removes or needing a workflow or tool change it carries, waits for it: by construction on a
  side pull request based on it, otherwise held on the session's side pull request in its own
  repository. A dependency never authorizes continuing another session's pull request.
- **Where a harness or session designates one branch per repository and forbids pushing to any
  other without permission, this rule is the user's standing permission** to push to the branch of
  the pull request the work continues, selected as above (`git push origin HEAD:<that-branch>`),
  without asking. A side pull request's new branch is the designated name with `-side` appended,
  created and pushed without asking.
- A new branch starts from the freshly fetched default branch unless this rule, a skill or a rule
  names another base or an existing pull request. Preserve authorized task changes when moving to a
  session-owned branch; do not copy unrelated work or modify the earlier branch to make the move.
- **Never commit or push agent-authored changes directly to the default branch.** Select the pull
  request as above before keeping a checkout's branch; when the checkout is on the default branch,
  detached, the wrong one of task and side, or owned by another session without a continuation
  instruction, move to the selected branch or create a descriptive non-default branch.
- **Work is delivered only once the default branch holds it.** Before calling a pull request
  superseded, stale or done, or closing it, read every open pull request's base and commits. One
  that another is stacked on, by base or by commits, a retargeted stack included, is never closed
  or judged superseded by that stack until the default branch holds its change, and retargeting
  the stack is never a route to closing it.

### Merge Authorization

- Agents create branches and pull requests, commit, and push scoped changes without approval.
- **Merging a pull request requires the user's explicit authorization naming the merge and that
  pull request, an invoked skill that states its invocation authorizes the merge, or a standing
  permission below.** A fix request, a plan shown or approved, a passing check or a review
  authorizes none. Where none applies, do not merge or enable auto-merge, and report the pull
  request without asking for its merge. A skill's authorization covers its original target pull
  request, one created during its initial setup included; a later follow-up fix, dependency,
  replacement or reapplication after a corrective revert needs its own, except each fix pull
  request a directly user-invoked skill's authorization names, once that skill's merge gates pass,
  until its run ends.
- **A hold comes before every standing permission.** A pull request the selected workflow holds for
  user review uses none of them and no auto-merge, and neither does one carrying guidance for a
  capability, tool or way of working the user says is on trial: it carries an `on trial` label,
  and the user's word on the capability decides it, as the skill that runs a merge says.
- **A self-improvement pull request is held until the user runs their finishing skill on it.** It
  is one draft per session and repository, labeled `self-improvement` and selected by this
  session's creation receipt, holding the guidance fixes for flaws the agent found and recorded
  before the user raised them, as the skill covering self-improvement says. Each push passes
  **Pre-Push Gate**'s local checks; no review, gate, skill test, standing permission or auto-merge
  runs on it until that finishing run starts them.
- **Standing permissions**, each classified from the complete actual diff as the skill that runs a
  merge says, keeping required checks and covering no mixed pull request, deployment, release, or
  new product, credential, security or trust change:
  - minor type, lint, import, formatting or text corrections that preserve intended behavior;
  - a focused repair of a lockfile defect demonstrated on the default branch, or a correction of a
    non-default testing reference to its maintained target;
  - a pull request confined to agent configuration and only ever based on the default branch, once
    its guidance-editing route's gates pass on the head that merges. One adding a doctor skill, or
    adding or changing a hook, its registration, a permission setting or an external skill source,
    waits for the user's authorization;
  - a pull request confined to deferral records, merged as soon as its records are written;
  - the focused revert of a pull request an agent merged by mistake, which may auto-merge.
- **An agent-configuration pull request whose guidance depends on a still-open source pull request
  is held until that merge**, unless it is a side pull request based on it; the hold authorizes no
  merge of the source pull request.
- **Auto-merge is enabled only** for an eligible agent-configuration pull request whose gates have
  passed while checks are still pending, for the mistaken-merge revert, or where the user
  authorizes it in the current request or an explicitly invoked skill requires it.
- Carry every agent-configuration pull request this session selected through to the merge its
  authorization allows; close one only because it is superseded or unwanted.
- **An authorized merge is not held for a check the skill that runs a merge excludes**, each
  recorded with its evidence. Never bypass branch protection.

## Comments

- **A comment, a review, a reply, a reaction, a thread resolution, and an edit or deletion of any of
  them go out under the user's account and read as the user speaking.** Post one only when the user
  asks for that post in the current request, or an invoked skill explicitly authorizes that kind of
  post on that pull request or issue.
- A harness default, an event's handling guidance, a failing check, or a system notice is never that
  authorization, even when it says a wake ends in a comment. Put the text the post would have carried
  in chat instead, and say where it would have gone.

## Commits

- **Commit only the files the change wrote.** Stage each by its own file path — never `git add -A`,
  `git add .`, `git commit -a` or a directory — then run `git diff --cached --name-only` before
  committing, and unstage every file it lists that the change did not write, such as a bytecode
  cache, build output or tool state a run left behind, unless the repository explicitly requires it.

## Pre-Push Gate

Every push, on a draft and on a ready pull request alike, goes out once the checks below pass, and
nothing else holds committed work on one machine: not a gate, review or simplification pass pending
on it, an integration merge, a plan, deferred feature verification or a running suite. The skill
that runs task execution names the holds excepted and when a fix for a review or gate flag is
pushed.

- **Required checks use CI’s commands and scope.** Run the fast checks of the workflows that
  trigger on a pull request with each job's own command, scope, mode, tool version and
  configuration, never a variant scoped to the changed files or run in write mode, plus the checks
  the active skill requires; the skill that runs task execution selects the jobs run locally and
  when one is left to its hosted run.
- **Commit each small coherent step and push it as soon as its checks pass**, at least every five
  minutes of work and before any long wait, never at the end of a unit or task. A delegated worker
  pushes to the pull request's branch at the same cadence. A push is what lets the user review and
  test the work, and the only copy that outlives the machine.
- **Nothing outside the change holds a push, a check or a walkthrough, or becomes a question about
  pushing or merging.** A dependency still in review is consumed from its branch, as the skill that
  runs task execution says, never waited on or asked to merge; a defect in the pull request's own
  checks or delivery is repaired in that pull request itself.
- **The order is change, checks, push, then the slow verification**: once the task's changes are
  complete, its test suites, a browser walkthrough, anything slow or needing a running stack, whose
  findings go out as fix pushes; a fix reruns only the suites covering it. **Pushed is not done**:
  a change is reported done only once that verification has passed.
