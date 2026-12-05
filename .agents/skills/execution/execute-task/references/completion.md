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

For repair of a deployed operation, record the operation that failed, its environment, the
user's inputs or source selection, and the observable success condition. Keep that verification
target when a follow-up addresses a prerequisite, such as a credential, an artifact, or the service
that orchestrates the operation. After each prerequisite repair, recheck the original operation
through its normal entry point with the same inputs. If it still fails, read the next failure at
its owner and carry the repair through every authorized dependency. Tests, service health, and
successful child operations supply evidence for their own steps. Require evidence for the
original operation before marking it complete.

When the user asked to restore the ability to act, verify the last available preflight with the
selected inputs. When they authorized the action itself, perform it and verify its terminal
result. If the normal route needs an authorization the task does not have, keep that exact step
open and complete the independent checks. Report the exact remaining gate and the evidence
that establishes it.

Before a final reply for work that changed repository files, read
`git status --short --untracked-files=all` in each task checkout and compare its committed diff from
the task's base with the requested changes. Account for every task-owned file, including new files.
If task changes are still local, resume the commit, push, and pull-request steps before reporting
completion. Before pinning the requirements, read each pull request from the host and record its
URL and matching final commit on the open draft or the verified merge. Match every task-owned
change to a verified PR diff, including separate workstreams in the same repository. Keep uncovered
changes pending. A successful deployment or local check supplies
verification evidence only. Leave unrelated local changes alone.

Before selecting the completion streams, read the cumulative diff from the task's base, including
follow-ups and review fixes. Match every changed path under `.agents/` to a completed
`skill-pass` covering that change, except on held self-improvement PRs under the GitHub rule's
**Merge Authorization**. Run the pass for any other uncovered paths before reporting
completion. Recheck the current head after later pushes, including review and merge-gate fixes,
before accepting or reporting it. A source-check result or source-code review is insufficient
evidence.

Keep one `completion` entry in the private task ledger. Before running the completion steps,
derive the required checks from the accepted scope, target inventory, and owning workflows. Save
them as a private JSON evidence file and record its path and SHA-256 digest in that entry:

- `task` is the stable task ID.
- `changed_repositories` lists the canonical GitHub repository URLs for all repositories with
  task-owned file changes. Derive it from the checkout and task scope independently of PR
  discovery so a repository stays in the inventory even before its pull request exists.
- `source_changed_repositories` lists the repositories whose task-owned changes require a source
  PR. Derive it from the same inventory. A separate guidance PR in that repository does not
  cover those source changes.
- `source_pull_requests` lists the canonical URLs of all source pull requests.
- `source_pull_request_heads` maps each of those URLs to the full verified PR head SHA. For a
  merged PR use the head accepted for merge. Refresh the pinned inventory if a head changes.
- `agent_change_targets` lists the stable target identifiers for all changes under `.agents/`.
  Use the pull request URL or the recorded artifact ID for guidance with no pull request.
- `held_self_improvement_pull_requests` lists the verified held draft URLs in `agent_change_targets`.
  Record them only as guidance targets for the task that opened them. A run finishing those PRs
  uses the regular requirements for their reviewed heads.
- `additional_steps` lists the stable IDs of any other required end-of-task steps.

Include each list even when it is empty. Preserve the requirements file across retries and
handoffs. Before invoking the checker, reconcile it against the current task-owned changes and PR
inventory, including work introduced by completion itself. Apply the owning workflow's delivery
requirements to that work, including any hold. Record a new file and digest when the verified
inventory or accepted scope changes. A withdrawn obligation requires evidence of the user's
instruction. Derive the list independently of the outcome records so an unperformed step stays
required.

Use the current work revision from the ledger, covering the requested outcome and each final
repository head or other verified artifact revision. When work changes, invalidate the affected
outcomes. Carry a still-valid outcome to the new revision only after confirming its inputs and
scope are unchanged and recording that evidence. Keep verification, review, and delivery evidence
at their owners and cite those records in the completion input.

## Required Outcomes

| Step ID | When required | Evidence |
| --- | --- | --- |
| `verification` | Every task | The requested outcome was verified through the applicable route, with results for the current work. When an invoked workflow makes a verification nonblocking, record the results obtained and explicitly identify each verification not performed; the completed outcome records that disposition, not a claim that the missing verification passed. |
| `result` | Every task | Reconciliation of requested outcomes, incidental fixes, and remaining work against the task record. |
| `delivery` | Every task | The requested result is available at its owner. For a repository task this includes the current draft, or the verified merge when authorized and required. |
| `delivery/<pull-request URL>` | Each pull request in the requirements | Read back the pull request on the host and record the final task commit and matching draft head or verified merge. |
| `ledger` | Every task | The completion invocation of `process-ledger` reconciled the task's entries and their dispositions. A milestone run does not satisfy this step. |
| `resources` | Every task | The final read `run-site`'s **Stop what the session started before its work is reported done** requires, across every Docker context and recorded port, with how each resource the session owns ended under that bullet; required when the task started nothing too. |
| `self-improvement` | Every task | The one-time end-of-task review in `process-ledger` ran and recorded its findings or recorded that it found none. |
| `review-pass/<target>` | Each source pull request, drafts included | The completed full `review-pass` receipt for the pinned source head. |
| `history/<target>` | Each source pull request | Final commit evidence on that pull request. |
| `acceptance-gate/<target>` | Every source or guidance pull request, drafts included. A held self-improvement draft can only be recorded as held until its review runs. | The independent final acceptance verdict and the pull request head it accepts. Record this step as `done`. |
| `skill-pass/<target>` | Each guidance target outside the self-improvement hold | Coverage verified under [Ready to Check](#ready-to-check). |
| `guidance-delivery/<target>` | Each guidance target | The guidance route's recorded delivery disposition. For a held self-improvement PR, record its verified draft and passing local checks. |

Report a genuine blocker or a user-directed pause or handoff without marking the task complete.
A pending required action remains open, even after reporting it. An authorization for a later
action outside the task's scope is not an obligation of the current task.

## Check and Record Completion

Use Python 3.11 or newer. Resolve the script from the skill directory and re-read the work at
its owners to confirm the current revision. Use the requirements file and digest recorded in the
ledger. Pass the ledger's outcomes as JSON on standard input:

```sh
python3 "$execute_task_dir/scripts/check_completion.py" --revision "$work_revision" \
  --requirements "$requirements_file" --requirements-sha256 "$requirements_digest" < "$outcomes_json"
```

The JSON has `task`, `revision`, and `outcomes`. Each outcome has `step`, `revision`, `state`,
and `evidence`. Use `done` for a verified outcome. Use `waived` only when the user explicitly
waived that step, with their exact words in `user_message`. Evidence identifies the verified result
or the source of the waiver. Acceptance and review-pass steps cannot be waived. Use one outcome per step.

A `review-pass/<target>` outcome also carries the `review_pass` object with `head`, `review_loop`,
`acceptance`, and `checks`. The last three fields reference the completed independent loop,
final acceptance, and required checks. Take these distinct references from the completed
workflow record. The acceptance reference must match the separate
`acceptance-gate/<target>` outcome. A review-only run, an isolated reviewer or gate, and a
generic review entry supply none of these receipts on behalf of the full workflow.

The checker requires a pull request in `source_pull_requests` or `agent_change_targets` for every
changed repository. It derives mandatory steps and per-target obligations from the pinned
requirements.
A missing, skipped, stale, failed, or unsupported outcome blocks completion. Exit 0 returns a
JSON receipt with the task, revision, requirements digest, and satisfied steps. Record it in the
ledger before marking the run complete or sending the final handoff. Exit 1 lists unsatisfied
steps or a mismatch that blocks completion. Resolve it and rerun the check. Exit 2 means the input
is invalid. A missing receipt or a receipt for different work or requirements leaves the task open.

## Reconcile The Result

Update the **Product Constraints** target receipt if accepted requirements changed. Verify every
requested outcome and incidental fix, confirm validation covers the work and simplifications,
check that intentional contract changes appear in expected behavior, and confirm each repository's
delivery artifacts describe its own concerns. Build the ready-for-review message from `list-prs`,
the run's evidence and `review-pass`'s **Output**. Side work never holds this review.

## Merge When Authorized

Keep the pull request draft when a merge is outside the authorized scope. For an authorized merge,
show the review message as an in-progress update and invoke `merge-gate` with the accepted head, its
recorded governing requirements, `review-pass`'s **Checks** commands and head, and each evidenced
exclusion. Every fix passes the GitHub rule's **Pre-Push Gate**. Run `review-pass` over a fix's
delta and fold the fix into its commit through `rewrite-git-history`'s fixup route, apart from a
style fix, which `acceptance-gate`'s **Bounds** closes with its author's checks and which stays the
commit of its own that **Bounds** requires. After either a proven identical-tree fixup or a
style-only fix, carry the completion receipt forward as `review-pass`'s **Range** says.
`merge-gate` inventories hosted coverage for the accepted head, obtains missing results, fixes
relevant failures and merges. Reconcile the merge result or the gate that holds it before making a
completion claim.

## Handoff Format

The body of the ready-for-review message takes exactly this shape, one message per pull request,
in every report that hands a pull request to the reader for review, including a follow-up. Send it,
and the review request in the question tool, only once the agent owes that pull request nothing,
as `user-facing-output`'s **Closing Line** says, apart from the authorized merge in flight that
rule keeps, even while other task work continues.
The final task handoff still requires an accepted completion check. Leave out review steps that
did not run. Its line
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

**Next:** <review the pull request; send follow-ups here, `/finish-pr <pull request URL>` to review what this pass has not and merge, or `/merge-now` to merge first and review after | review the pull request; it merges once its checks pass>
```
