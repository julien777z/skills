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

## Merge Holds

A finish run merges once its review gates accept the current head and its applicable CI checks
have finished without failures introduced or worsened by the pull request. A CI failure established
on the default branch is excluded with its comparison evidence; it requires no question or repair
unless the user explicitly assigned that repair. Pass that exclusion to `review-pass` and
`merge-gate` instead of applying their baseline-decision prompts.

Run other available verification, including local tests and browser walkthroughs, while work is in
progress. An unavailable, unfinished or failed local setup or verification, including a disposable
Docker stack, does not hold review or merge. Report the missing evidence; do not wait for it after
merge. This applies when invoking dependencies that otherwise require those checks before review,
completion or merge. Review findings and pull-request CI failures remain subject to their gates.
A local check that reveals a defect supplies evidence to that review; do not ignore the defect.
Treat Docker resources used for finish-pr testing as disposable when repairing or restarting them.
A host-enforced merge requirement or unresolved conflict still needs its normal resolution; do not
bypass branch protection. An unmerged delivery dependency alone does not hold this run; its concrete
review findings or CI failures follow those gates.

For a baseline CI repair the user explicitly assigned, implement it on the main task pull request in
the repository that owns the failure and apply `test-fixture`. Run the native failing check through
a supported manual dispatch where available. A pull request confined to that repair may temporarily
enable the check or go ready early when needed to exercise it. Read the resulting state, restore
any temporary workflow edits and verify equivalent coverage at the final head. A mixed pull request
uses its ordinary draft and merge gates. Restore draft if a merge is withheld after an early ready
transition.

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
  user adds under the next bullet: not one mentioned earlier as awaiting merge, not a dependency,
  and not one a bare "yes" beside the request might answer.
- **For the explicit-target prompt below, a pull request is done** when the session's ledger holds
  no step or part whose status is `next`, `active` or `blocked`, in a plan that is not `complete` or
  `withdrawn` and whose steps change that
  pull request; no question whose status is `open` or `evidence_pending` and whose dependent work is
  that pull request, and no decision or question entry whose `work` is open for it; no active worker
  pushing to it. Any other is in progress.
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
  singular wording does not narrow the set. Open work determines the next action under **Workflow**;
  **Dependent Pull Requests** sets the review order where possible.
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
  has accepted its head, unless **Merge Holds** needed an earlier ready transition.
- Apply the GitHub rule's **Branches and Pull Requests** to source follow-ups, review fixes and
  check fixes. When an addition changes a selected target, refresh that pull request's intent
  before reviewing its resulting head. The **Targets** above still determine which pull requests
  this invocation may merge.
- **Open recorded work `review-pass` returns is built on the target before its review starts**;
  review and merge keep their order under **Workflow**; a repoint follows **Dependent Pull Requests**.

Each target is an independent unit with its own range, intent, threads, validation, acceptance, and
exact-head merge gate; **Workflow**'s combined review reads together, before the first of them
merges, the units whose changes meet. A compact agent-configuration unit may run right after its related
source unit in another repository only when its complete diff changes one non-executable `.agents`
Markdown file and documents behavior the source unit introduces: review it before the combined
review as any unit, merge the source unit first, then complete the guidance unit's merge gate.

## Dependent Pull Requests

When pull requests consume another branch, review the dependency first when it is a selected target
and ready, and review the consumer against the head it uses. Review and CI decide whether that
consumer can merge; a selected or unselected dependency's open state alone does not hold it, even
when `merge-gate` would otherwise hold for that dependency. If a dependency merges before the
consumer, repoint the consumer through `merge-gate`'s delivery-dependency procedure, review that
delta and revalidate the affected CI. Do not bypass an actual host-enforced merge requirement.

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
does not delay starting another independent unit; hold only the unit that needs the unresolved
review or CI result, recording its gate and saved next action;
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
3. **Gate and merge.** When merge is withheld, the unit ends at that head with its pull request
   left draft. Otherwise invoke `merge-gate` with:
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
through all open work and gates the run can resolve within its scope. Waiting for an active worker changing the pull request or a required review or CI result keeps the
unit pending. Other verification follows **Merge Holds**.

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
