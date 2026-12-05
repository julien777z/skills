---
name: finish-pr
description: Review and fix the whole of each selected pull request, then merge it at its accepted head. Use when the user asks to finish pull requests, or chooses to fix a CI failure established on the default branch and its repair is the whole pull request.
short_description: 'Review and fix the whole pull request, then merge it.'
---

# Finish PR

Review, fix, and merge the pull requests selected under **Targets**.

## Authorization

- The user's choice to fix a CI failure established on the default branch starts this workflow after repair when
  the complete task pull request contains only that fix. A mixed pull request retains its existing
  merge authority. Otherwise only the user's own request in the current message starts this
  workflow, by its command or by asking for it in words. Nothing else is one: not a reference to it in a quoted plan, checklist, summary,
  transcript or future step; not approval of a plan that contains it; not a request to review,
  validate, open a pull request, fix CI, finish implementation, or merge.
- **The invocation authorizes the squash merge of every selected target** at the head its
  `review-pass` accepted, unless the user explicitly withholds merge, in which case each unit ends at
  that head with its pull request left draft. When merge is authorized, nothing reopens it: not the
  diff's size, and not this run's own unease about how much it
  changes.
- **So never ask the user for permission to merge, and never end a run by offering the merge as the
  remaining step.** The answer was given when the skill was invoked. When the gates are green and the
  head is the accepted one, merge it.
- The same invocation authorizes `review-pass` and `merge-gate` for every selected pull request.
  It does not authorize separately dispatching a release workflow, creating a deployment, or an
  unrelated provider mutation: `merge-gate`'s **Authorization** says what authorizes those, its
  **No Verification Or Deploy Work** what follows each merge, and its **Pull Request Activity** when a pull request
  is polled.
- Once started, the run keeps its authorization, targets and merge authority through ordinary user
  interruptions, status requests and separately requested work. Only an explicit pause, stop, handoff, replacement, or terminal result ends it.

## CI Baseline Fix

An explicit finish run assigns repair of every CI failure that requires repair on a selected
target, including failures established on its base branch. Carry that assignment in the
`review-pass` and `merge-gate` briefs. An assigned baseline repair proceeds without a separate
choice.

For an assigned CI baseline fix, implement the repair on the main task pull request in the
repository that owns the failure and apply `test-fixture`. Run the native failing check through a
supported manual dispatch where available. A pull request confined to the repair may temporarily
enable the check or go ready early when needed to exercise it. Read the resulting state, restore
any temporary workflow edits and verify equivalent coverage at the final head. A mixed pull
request uses its ordinary draft and merge gates. Restore draft if a merge is withheld after an
early ready transition.

## Dependencies
- `edit-skill`
- `list-prs`
- `review-pass`
- `merge-gate`
- `session-ledger`
- `execute-task`
- `stop-gates`
- `test-fixture`
- `acceptance-gate`
- `self-improvement-protocol`

## Targets

- When started by the user's choice to fix a CI baseline failure, the task pull request confined to that
  repair is the sole target. Skip the other target-selection routes below, including the prompt about
  other open pull requests.
- An explicit pull-request URL or recognized identifier in the user's own message is the sole set,
  verified and resolved directly, apart from the task's open pull requests confined to deferral
  records, which join every run's set since the GitHub rule's **Merge Authorization** already grants
  their merge. Any other pull request the message does not name is never added, apart from one the
  user adds under the next bullet: not one mentioned earlier as awaiting merge, not the dependency a
  held unit waits on, and not one a bare "yes" beside the request might answer. Such a dependency
  stays a gate under **Dependent Pull Requests**.
- **For the explicit-target prompt below, a pull request is done** when the session's ledger holds
  no step or part whose status is `next`, `active` or `blocked`, in a plan that is not `complete` or
  `withdrawn` and whose steps change that
  pull request; no question whose status is `open` or `evidence_pending` and whose dependent work is
  that pull request, and no decision or question entry whose `work` is open for it; no active worker
  pushing to it; where the change has slow verification to run, as the GitHub rule's **Pre-Push
  Gate** names it, a passing result whose recorded evidence still covers its current head, as
  `session-ledger` keeps check evidence valid until a change affects it, and otherwise its required
  local checks passing on its current head; and no pull request it depends on, as **Dependent Pull
  Requests** defines one, still in progress. Any other is in progress.
- **The session's other done pull requests are shown before the run starts.** With explicit targets,
  ask `list-prs` for every open pull request created in the current session, across its
  repositories. A pull request still in progress is never offered or asked about. When any done ones
  are left out of the set, send them first as a message the user sees before the question, each as a
  link with one plain sentence on what it changes, then ask through the question tool about each one
  as its own decision, numbered in the sequence, with the options to add it or leave it out. Only
  the user's answer adds one, and discovery stays incomplete until every such question is answered.
- With no explicit target, ask `list-prs` for the whole current session, reconciled through
  `session-ledger` across earlier tasks and other repositories. Before starting any individual
  review, select every open pull request the session created or worked on, including drafts and
  units with open work or dependencies. A current checkout, recently discussed pull request, or
  singular wording does not narrow the set. Open work and dependencies determine the order and
  next action under **Workflow** and **Dependent Pull Requests**.
- When `list-prs` returns no open pull request, inspect every repository carrying reviewable
  task-local changes, commit each one's task changes to a branch under the GitHub rules' branch
  rules, create one draft pull request per repository, and record every returned canonical URL with
  `session-ledger`. An empty list ends the run only after that inspection finds no reviewable task
  work. The deferral-record pull requests join the set either way.
- Before starting any individual review, record every selected canonical URL as a pending unit in
  the run's target inventory through `session-ledger`. Keep the task and ledger provenance for
  each unit. Read its applicable task ledgers for open work and prior evidence before calling
  `review-pass`, and pass those records in. If discovery is incomplete, also record discovery as
  pending and recover the missing records. Add all recovered targets before marking discovery
  complete; known units can proceed while recovery runs.
- Verify each target's branch, head and state on the host. A target stays draft through its work
  and review: `merge-gate` marks it ready, as the last step before the merge, once `review-pass`
  has accepted its head, unless **CI Baseline Fix** needed an earlier ready transition.
- Apply the GitHub rule's **Branches and Pull Requests** to source follow-ups, review fixes and
  check fixes. When an addition changes a selected target, refresh that pull request's intent
  before reviewing its resulting head. The **Targets** above still determine which pull requests
  this invocation may merge.
- **Open recorded work `review-pass` returns is built on the target before its review starts**;
  review, merge and a dependency-held repoint keep their own order under **Workflow** and
  **Dependent Pull Requests**.

Each target is an independent unit with its own range, intent, threads, validation, acceptance, and
exact-head merge gate; **Workflow**'s combined review reads together, before the first of them
merges, the units whose changes meet. A compact agent-configuration unit may run right after its related
source unit in another repository only when its complete diff changes one non-executable `.agents`
Markdown file and documents behavior the source unit introduces: review it before the combined
review as any unit, merge the source unit first, then complete the guidance unit's merge gate.

## Dependent Pull Requests

A selected pull request whose build or behavior resolves another pull request's branch — through a
manifest, lockfile, submodule or checkout reference — that this session is also changing is a
dependent unit. Its dependency gates its merge, never its review:

- When the dependency is a selected unit, review it first and review the dependent once against
  its accepted head; a dependency that is not a target is only a gate on the dependent's merge. When a later fix to the dependency changes what the dependent consumes, adapting
  the dependent is a fix that `review-pass` reviews as a new delta. A dependency that merged
  before the dependent's review starts is repointed first, as below, and the dependent is then
  reviewed once on that head.
- The dependent completes its review at its accepted head and holds there, still draft, while the
  dependency is unmerged, so `merge-gate` later receives that review's coverage. The hold is judged
  first as `self-improvement-protocol`'s **While The Task Runs** says, and it is not a withheld
  merge and does not end the run: other selected units proceed while it waits for the dependency's
  merge through the host's event route, and the run ends only once it lands or reaches the gate
  below. A dependency closed without merging, or whose merge is neither authorized nor pending, is a
  concrete gate: the unit stays at its accepted head, and the **Report** names the gate and the
  saved next action.
- Once the dependency merges, repoint every consuming reference as `merge-gate`'s
  delivery-dependency gate says, regenerating any lockfile with the repository's tooling. The
  repoint's diff holds only those reference edits and the lockfile entries they change.
  `review-pass` reviews it as a new delta, it passes the validation it affects and the GitHub
  rule's **Pre-Push Gate**, and `merge-gate` receives the head `review-pass` accepts.
- Then land the dependent under the same invocation's merge authorization. A user's explicit
  withholding of merge still ends the unit at its accepted head.

## Self-Improvement Pull Requests

A target labeled `self-improvement` has had no review, gate or skill test, as the GitHub rule's
**Merge Authorization** holds it. This run starts them: the `guidance_correction` entries marked
for that pull request, rebuilt from their backups where another session recorded them, as `session-ledger`'s
**Storage** counts them, go to
`edit-skill`'s **Guidance Delivery** route as one batch over the pull request's whole diff, in
that route's order, any skill test it runs beside its review. That route's review stands
as **Workflow**'s **Review the whole pull request** when the diff holds only guidance. For a mixed
side pull request, review its source under **Workflow** as well. Remove the label once the
applicable gates pass, before its merge.

## Workflow

Process each eligible unit through these steps, preserving their order within that unit. A held unit
does not delay starting another independent unit whose current work and dependencies permit it;
hold only the unit that needs the unresolved result, recording its gate and saved next action;
**Review the combined set** alone waits, and only for the whole-pull-request review of the units
in its set.
Follow the active task's recorded priorities when choosing the next eligible unit.

Before the first step, follow `stop-gates`' **Asking While Paused** once for the whole selection.

**Own CI failures wherever they surface in the run.** Read the native result of a failed check found
at selection, during review, or at the merge gate. Apply `merge-gate`'s check classification and
documented exclusions at every stage. Each remaining failure is open repair work: fix its cause on
the owning pull request, revalidate the corrected head, and resume the unit at the affected review
or gate. Keep the run active through repairs and authorized retries. A failing check alone never
supplies a terminal disposition. For an external blocker, identify the unavailable action, the
evidence that it prevents further progress, and the step that resumes the run. Continue every
independent repair the blocker leaves available.

1. **Review the whole pull request.** Invoke `review-pass` on the pull request, or once on a bulk
   set as its **Targets** names one, with its intent statement, asking for the whole pull request:
   its complete merge-base diff, the full contents of every touched file, related code and sibling
   modules. Its **Range** decides what earlier evidence still covers by comparing the head, intent,
   and governing requirements. It returns the accepted head and the requirements it was judged against.
2. **Review the combined set.** When the selected units hold more than one member of the set
   `review-pass`'s **Set and timing** defines, invoke its **Combined Review** over those members
   once **Review the whole pull request** has returned for each. A member goes on only at a head
   that round accepted; a unit outside the set goes on from its own review.
3. **Gate and merge.** When merge is withheld, the unit ends at that head, its pull request left draft. A dependent unit
   holds at that head until its dependency merges and then repoints, as **Dependent Pull Requests**
   says. Otherwise invoke `merge-gate` with:
   - the pull request, its accepted head or a dependent unit's repointed head, and the requirements
     that review judged it against;
   - its **Checks** results, with their commands and head, as the behaviors local tests already cover;
   - that this caller owns the primary checkout refresh after applicable CI writes and Agent Sync;
   - every exclusion it returned, with its evidence;
   - the fix rule for every fix `merge-gate` makes — a check fix, a conflict resolution, a commit
     someone else pushed: refresh the target's intent if its scope changed, then `review-pass`
     runs again over the fix's delta, apart from a style fix `acceptance-gate`'s **Bounds** closes
     with its author's checks. Carry the completion receipt for a style-only fix forward as
     `review-pass`'s **Range** says. The fix is pushed through the GitHub rule's **Pre-Push Gate**, whose
     verdict is its gate. A fix counts only once both have passed, a style fix once its author's
     re-read and checks have.
4. **Refresh the checkout.** After a verified merge, run **Local Checkout**. Record the merge and checkout outcome, or the
   gate that holds the merge, with `session-ledger`, and continue to the next unit.

Before concluding, require discovery to be complete and reconcile the recorded target inventory
with its verified dispositions. Resume each unit without a verified disposition at its first
unfinished step. If a guidance correction interrupted a source unit, resume that step in the same
turn under the existing authorization, even if the guidance pull request already merged. Work
through all open work and gates the run can resolve within its scope. Waiting for an active worker,
pending verification or another result the run can still obtain keeps the unit pending. Resume the
unit when the result arrives.

A unit is terminal when `merge-gate` verifies its merge, it reaches its accepted head with merge
explicitly withheld, or a verified external blocker prevents every remaining action this run can
take on it. Before treating a unit as blocked, trace each remaining finding or dependency to its
owning action and perform the repairs, retries, and verification the run already authorizes.
Reporting the findings, opening a dependency pull request, or saving the next step does not
satisfy that check. For a remaining blocker, record the exact outside action, the evidence that it
is unavailable, and the step that resumes when it clears. Keep the unit draft if the gate held
it before `merge-gate` marked it ready. A failed readiness transition requires the host's
terminal refusal before it can hold the unit. GitHub head lag and retryable rate limits keep the
unit pending.

Once every unit has its disposition, merged or not, and before the **Report**, run the end-of-task
look-over, as `self-improvement-protocol`'s **End Of Task** says, over this run's own process and
any of the task's work no recorded end-of-task outcome already covers, reusing that outcome.

## Local Checkout

Refresh the primary checkout after every verified merge. Use `merge-gate`'s **CI Commits To The
Target Branch** result to include CI-generated commits. For agent configuration, carry over its
**After Agent Sync** result as well.

Use its **Refresh The Primary Checkout** procedure and record the resulting local commit.

## Report

Every terminal report includes a clickable Markdown link for every pull request created, updated,
reviewed, or merged during the run; never replace links with repository names, numbers, counts, or
bare URLs. For each unit, report `review-pass`'s **Output** in full, its combined review line
included, and the merge commit or the gate that holds it. For a merged unit, include the local checkout outcome and resulting commit,
or the reason it could not be refreshed. For an explicit-target run, name each session pull request
left out as in progress, one line each with its link and what keeps it in progress. End with the
end-of-task look-over's result in `self-improvement-protocol`'s **Output** shape; a report without
it is not the terminal report.
