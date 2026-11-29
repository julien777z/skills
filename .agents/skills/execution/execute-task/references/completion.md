# Completion

Apply this reference at the **Completion** checkpoint for every task run by the skill, including
tasks whose outcome is operational or external.

- [Ready to check](#ready-to-check)
- [Required outcomes](#required-outcomes)
- [Check and record completion](#check-and-record-completion)
- [Reconcile the result](#reconcile-the-result)
- [Merge when authorized](#merge-when-authorized)
- [Handoff format](#handoff-format)

## Ready to Check

When an operational, external, or other non-source outcome reaches its authoritative terminal state,
re-enter this checkpoint before any final report. Reconcile the saved work and pending guidance
delivery from their current owners, then resume each first nonterminal delivery stage. A completed
operation, a read-only interruption, or the absence of a source diff or pull request never makes a
pending guidance delivery terminal; a genuine authorization or dependency hold still holds only its
dependent action.

Keep one `completion` entry in the task's private ledger. From the accepted task scope and the
owning workflows, record additional required end-of-task steps by stable ID before those steps
start. Reconcile the list against the current task scope at completion so follow-ups and review
fixes are included. Use an explicit user instruction as the evidence for removing a step the user
withdrew. Derive the flags from the final target inventory and cumulative diff, not from which
checks happened to run.

Use the current work revision from the ledger, covering the requested outcome and each final
repository head or other verified artifact revision. When work changes, invalidate the affected
outcomes. Carry a still-valid outcome to the new revision only after confirming its inputs and
scope are unchanged and recording that evidence. Keep verification, review, and delivery evidence
at their owners and cite those records in the completion input.

## Required Outcomes

| Step ID | When required | Evidence |
| --- | --- | --- |
| `verification` | Every task | The requested outcome was verified through the applicable route, with results for the current work. |
| `result` | Every task | Reconciliation of requested outcomes, incidental fixes, and remaining work against the task record. |
| `delivery` | Every task | The requested result is available at its owner. For a repository task this includes the current draft, or the verified merge when authorized and required. |
| `ledger` | Every task | The completion invocation of `process-ledger` reconciled the task's entries and their dispositions. A milestone run does not satisfy this step. |
| `self-improvement` | Every task | The one-time end-of-task review in `process-ledger` ran and recorded its findings or recorded that it found none. |
| `review`, `history` | Source pull requests | The review verdict and final commit evidence on the delivered work. |
| `skill-pass`, `guidance-delivery` | Changes under `.agents/` | Skill Pass covers every changed path on the final head. The applicable guidance route records its checks and delivery disposition. |

Report a genuine blocker or a user-directed pause or handoff without marking the task complete.
A pending required action remains open, even after reporting it. An authorization for a later
action outside the task's scope is not an obligation of the current task.

## Check and Record Completion

Run `python3 <execute-task skill directory>/scripts/check_completion.py --revision <current revision>`
and pass the completion record as JSON on standard input. Re-read the owning targets to confirm the
current revision before passing it to the command. Use Python 3.11 or newer. The input has:

- `task` and `revision`, the stable task ID and current work revision from the ledger.
- `has_source_pull_requests` and `has_agent_changes`, explicit booleans for the final scope.
- `additional_steps`, the list of required step IDs outside the table, even when it is empty.
- `outcomes`, the step records. Each has `step`, `revision`, `state`, and `evidence`. Use
  `done` for a verified outcome. Use `waived` only when the user explicitly waived that requirement.
  Also record the user's exact words in `user_message` for a waiver. Evidence identifies the
  actual result or the source of that waiver. Use one record per step.

The check derives the built-in requirements from scope and checks the additional steps from the ledger.
A stale record or a missing, skipped, stale, failed, or unsupported outcome blocks completion. Exit 0 returns a JSON
receipt naming the task, revision, and satisfied steps. Record that receipt in the task ledger
before marking the run complete or sending its final handoff. Exit 1 lists the unsatisfied steps.
Resolve them and rerun the check. Exit 2 means the input is invalid and needs repair. A check that
has not run, or whose receipt is for different work, leaves the task open.

## Reconcile The Result

Update the **Product Constraints** target receipt if accepted requirements changed. Verify every
requested outcome and incidental fix, confirm validation covers the work and simplifications,
check that intentional contract changes appear in expected behavior, and confirm each repository's
delivery artifacts describe its own concerns. Build the ready-for-review message from `list-prs`,
the run's evidence and `review-pass`'s **Output**. Side work never holds this review.

## Merge When Authorized

Keep the pull request draft when a merge is outside the authorized scope. For an authorized merge,
show the review message as an
in-progress update and invoke `merge-gate` with the accepted head, `review-pass`'s **Checks**
commands and head, and each evidenced exclusion. For a fix, run `review-pass` over its delta and
the GitHub rule's **Pre-Push Gate**. Fold the fix into its commit through `rewrite-git-history`'s
fixup route. `merge-gate` inventories hosted coverage for the accepted head, obtains missing
results, fixes relevant failures and merges. Reconcile the merge result or the gate that holds
it before making a completion claim.

## Handoff Format

The ready-for-review message takes exactly this shape, one message per pull request, in every report
that hands a pull request to the reader for review, a follow-up's included, after the completion check accepts the final handoff or while an
authorized merge is in flight. Any review step that did not run is left out of **Review**. Its line
labels are these and no others: each requested outcome, each new behavior worded as new and each
defect the change needed go in **What landed**, and a fix the change did not need goes in **Side
work** with the side pull request carrying it. It leaves out
**Deferred** when nothing was deferred, **Before deploy** when the change needs nothing outside the
code to deploy, **Still running** when none of this pull request's own work is active, and **Side
work** when none is open. Use the message as the material for the review request in the question
tool, as `user-facing-output` directs; the question asks for the review alone, and its own text
leaves out the **Before deploy** line:

```markdown
**Ready for review:** <pull request URL>

- **What landed:** <each requested outcome, each new behavior named as new, and each defect fixed because the change needed it, one clause each>
- **Review:** <full | delta `<reviewed head>..<head>` | nothing new> · review loop <n> round(s), <n> finding(s) fixed · acceptance passed on `<head>` — leave out each count `review-pass` did not run
- **History:** <n> commits (<subject> · <subject> · …)
- **Deferred:**
  1. <item> — <ground> — <record link>
- **Before deploy:** <each step only a deployment needs, such as a secret to add, in plain text>
- **Still running:** <only this pull request's work: the authorized merge through `merge-gate` (CI ~<n> min)>
- **Side work, not holding this review:** <each side pull request, guidance delivery or skill test still open: link — each incidental fix or other change it carries — its state>

**Next:** <review the pull request; send follow-ups here, `/finish-pr` to review what this pass has not and merge, or `/merge-now` to merge first and review after | review the pull request; it merges once its checks pass>
```
