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
- **Each repository is an independent publishing context.** Pull-request titles, descriptions,
  comments, issue text, branch names and commit messages use the target repository's domain,
  contracts, changes and validation, and never reference another repository's pull request or
  issue, by URL, qualified identifier, shorthand number, hand-off note or dependency disclosure; a
  dependency is no exception. Before publishing or updating one, check its final text against that
  repository's diff and evidence, and describe a consumed interface or an unresolved delivery
  requirement in this repository's own terms. Cross-repository links, identities, implementation
  details, coordination, merge order and combined status go in user chat and private task evidence.
- **Text handed to Git or the hosting service is staged where only its author writes and read back
  once published.** A commit message, title, description, comment or issue body goes inline, on
  standard input, or from a file whose path was generated for that one text, such as one `mktemp`
  creates, never from a name another session or worker could also choose in any directory. Once it
  is accepted, read the stored text back, with `git log -1` for a commit, compare it with the text
  the author wrote, never with the staging file, which may have been overwritten, and correct a
  difference at once under the authorization the original post had; a commit message is read back
  before its push and amended only while unpushed. Earlier revisions in the edit history are left
  alone and never raised with the user, unless one holds a credential that evidence shows reached
  an unauthorized recipient, a public surface or a compromised destination.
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
  a lint or cleanup fix, or its own scope increase. A guidance edit goes on the task's pull request
  instead when the user names that pull request for it, or when the task's pull request holds only
  agent configuration and the edit is a guidance follow-up or correction the user asks for; a user
  asking for a guidance edit alongside a task whose pull request carries source, in the same request
  included, does not put it there. A guidance edit recorded after its batch froze waits for the next
  batch wherever it goes, apart from a self-improvement fix, as `session-ledger`'s **Guidance
  Batches** says. Side work is fixed on the side pull request during the task as `scope-of-change`
  says, apart from cleanup a record ground holds, which is recorded; a noticed defect, deprecation
  or printed warning is never recorded, left or offered.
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
  repository. A shared skill's own format, schema or contract never waits for a consumer's pull
  request: the consumer is brought to it in its own repository's change. A dependency never
  authorizes continuing another session's pull request.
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
- **Work is delivered only once the default branch holds it.** Before a pull request is called
  superseded, stale or done because another carries its change, or is recommended for closing or
  closed, read the base and commits of every open pull request in the repository: one whose base is
  its head branch, or whose commits include that branch's commits, is stacked on it. A pull request
  with a stack on it, one whose stack was retargeted onto the default branch included, is never
  closed or judged superseded or redundant by that stack until the default branch holds its change,
  and retargeting the stack is never a route to closing it: the stack carries the change only by
  building on it, so closing what it builds on leaves the change on an unmerged branch that can
  still be reworked, split or closed.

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
  user review uses none of them and no auto-merge. So does one carrying guidance for a capability,
  tool or way of working the user says is on trial, such as one they are still testing, may drop,
  or want kept from merging for now: its review and checks still run, and it carries an `on trial`
  label, so a session that never saw the conversation reads the hold. The trial is one decision:
  every guidance edit the trial work makes rides that pull request, a rule governing the trial
  itself included, and the user's word on the capability decides all of it. Keeping it ends the
  hold and removes the label, and dropping it closes the pull request this session opened.
- **A self-improvement pull request is held until the user runs `finish-pr` on it.** Open and
  label it with the first guidance fix for a flaw the agent found in its own work and recorded in
  the session ledger under `self-improvement-protocol` before the user raised it. A flaw the user
  raised first, one the agent had noticed or explained without recording its fix included, goes
  under **Branches and Pull Requests** with no label, even when the agent later diagnoses its cause
  or finds supporting evidence. User follow-ups to an independently recorded finding join its
  self-improvement pull request so they are reviewed and tested together. It is one draft per session and repository, labeled
  `self-improvement`, apart from the task's, the side and the session's agent-configuration pull
  requests, selected as the side pull request is, by this session's creation receipt verified
  remotely, never by its label; every later self-improvement fix of the session joins it. Each push
  still passes **Pre-Push Gate**'s local checks, but no review, gate, skill test, standing permission
  or auto-merge runs on it until the user runs `finish-pr` on it, which starts them and merges once
  they pass.
- **Classify the complete actual diff against the standing permissions** before reporting a pull
  request whose merge no instruction authorizes, by what it changes, never by a filename,
  extension, line count or change label, and never remove genuine edits to qualify. Each
  permission keeps required checks and dependency admission, covers no mixed pull request, and
  grants no deployment, release or new product, credential, security or trust change:
  - minor type, lint, import, formatting or text corrections that preserve intended product,
    security and contract behavior, aligning types with an existing canonical contract included;
  - a focused repair of a lockfile defect demonstrated on the current default branch, or a
    correction of a non-default testing reference to the maintained target the user or repository
    guidance selected, with only its necessary manifest, lockfile or reference updates, subject to
    the user's current pauses and exclusions;
  - a pull request confined to agent configuration and only ever based on the default branch, static
    metadata included, once its guidance-editing route's gates pass on the head that merges and its
    complete file list is confirmed confined. A file outside `.agents` that only records or
    documents what the guidance change leaves in place, such as a deferral record or a README
    repointed at a renamed skill, is judged by what it does and keeps the pull request confined;
    one that changes how something runs — source, a workflow, an installer, a script — does not.
    A side pull request ever based on a task's, or one carrying source, merges only on the user's
    word. One adding a doctor skill, or adding or changing a hook, its registration, a permission
    setting or an external skill source, waits for the user's authorization with its batch;
  - the focused revert of a pull request an agent merged by mistake, which may auto-merge.
- **A pull request confined to deferral records, active or declined, merges without a separate
  request as soon as its records are written**, through the skill that runs a merge, with its required checks, once
  its complete diff is confirmed to hold only deferral records: a record left on an open branch is
  lost to every later session. It is never left open, held for a later finishing run, or reported
  as waiting on the user. A record that rides a source pull request merges with that pull request
  under that pull request's own authority.
- **An agent-configuration pull request holding guidance that waits for a still-open source pull
  request is held until that merge**, as **Branches and Pull Requests** says which guidance waits,
  whatever its other gates say, unless it is a side pull request based on that pull request under
  that section; guidance true on the default branch as it stands waits for nothing. The hold
  authorizes no merge of the source pull request: finish both pull requests' independent checks,
  report the dependency, and leave the source one reviewable.
- **Auto-merge is enabled only** for an eligible agent-configuration pull request whose gates have
  passed while checks are still pending, for the mistaken-merge revert, or where the user
  authorizes it in the current request or an explicitly invoked skill requires it.
- Carry every agent-configuration pull request this session selected through conflict resolution,
  validation, readiness and the merge its authorization allows. Never close one or leave it open
  merely because it is draft or conflicts with the base, only because it is superseded or unwanted.
- **An authorized merge is not held for an excluded check**: one the current user explicitly waives,
  a baseline excluded by its classification, a non-essential check left red under the cleanup budget,
  or a hosted attempt interrupted by a runner or provider without an established CI baseline or validation failure when equivalent local
  validation passed on the merge head. Each is recorded with its evidence, and none is rerun or
  waited on to get a green result. Never bypass branch protection.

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
on it, an integration merge, a plan that orders one first, deferred feature verification or a suite
still running. The exceptions are commits an invoked skill states it holds local until the user
releases them, such as locked database revisions, and the fixes of a review the user asked for
without a push, which stay local until they ask. A fix for a flag a review or gate raised is pushed
once its author has re-read the changed lines against the flag and rerun the fast checks covering
them; that recorded check is the increment's **Pre-Push Gate** verdict, closing only a style flag,
as the skill running acceptance gates defines it; the review's next round or a fresh gate closes any
other.

- **Required checks use CI’s commands and scope.** Read the workflows that trigger on a pull request.
  Apply `execute-task`'s **Suites And Failures** to select jobs for local execution. Run each
  selected job with its own command, scope, mode, tool version and configuration, along with checks
  the active skill requires. Fast checks run before a push. Test suites and coverage runs follow
  the slow verification below. A variant scoped to the changed files or run in write mode is not
  that check. Project guidance that lists the commands is a shortcut to the workflows, which are
  right where the two disagree. An explicitly selected workflow's check sequence and delivery
  constraints set when the batch runs and which results stay valid. For a job selected locally,
  leave it to its hosted run only for a hosted service or credentials the session found absent,
  or runner behavior.
- **Commit each small coherent step and push it as soon as its checks pass**, at least every five
  minutes of work and before any long wait, never at the end of a unit or task. A delegated worker
  pushes to the pull request's branch at the same cadence. A push is what lets the user review and
  test the work, and the only copy that outlives the machine.
- **Nothing outside the change holds a push, a check or a walkthrough, or becomes a question about
  pushing or merging.** Where a dependency is still in review, unreleased or unmerged, the branch
  consumes that dependency's pull-request branch in its manifest, lockfile and workflow checkouts,
  or builds on a same-repository sibling's branch, and pushes; never ask for the dependency's merge
  or report the consumer blocked on it. That route is only for what the change uses that the
  dependency adds: a defect in the pull request's own checks or delivery, such as a CI setup step
  the change did not write or a deploy workflow, is repaired in that pull request itself, even
  when a sibling pull request already carries a repair, never by consuming, stacking on or
  waiting for that sibling or the default branch.
- **The order is change, checks, push, then the slow verification**: once the task's changes are
  complete, its test suites, a browser walkthrough, anything slow or needing a running stack, whose
  findings go out as fix pushes; a fix reruns only the suites covering it. **Pushed is not done**:
  a change is reported done only once that verification has passed.
