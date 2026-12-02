---
name: process-ledger
description: Process a task's private ledger at each milestone of the work while guidance corrections are pending, at task completion, or when a user asks to process it; look back before a final response leaves work unfinished. Reconcile verified records, route admitted guidance corrections into permanent guidance, and retain only entries with a concrete unresolved next action.
short_description: 'Process verified private-ledger records into durable outcomes.'
---

# Process Ledger

Process the active task's private ledger as one workflow: at completion for every entry, and at each
milestone for the pending guidance batch alone, under **Batches**. Read and update the ledger only
through `session-ledger`; it stays private task state, while permanent guidance and artifacts remain
at their owners.

## Dependencies
- `self-improvement-protocol`
- `acceptance-gate`
- `session-ledger`
- `edit-skill`
- `test-skill`
- `merge-gate`
- `subagent-matrix`

## Batches

Honor each entry's recorded workflow sequence and delivery hold before freezing or delivering a
batch; preserve provenance and holds across handoffs.

Apply `session-ledger`'s **Guidance Batches** boundary.

- **Freezing.** Mark with one batch id every `pending` `guidance_correction` entry that `edit-skill`'s
  **Recording During A Task** admits and that either carries no batch id or is held by a hold that
  has since resolved, which resumes at its recorded stage. That set is the batch. Record the run
  delivering it as its owner through `session-ledger`.
- **Once the batch is frozen**, an entry admitted then waits and starts the next batch, as **Guidance
  Batches** says, frozen when this one is done and delivered with its normal checks; the batch in flight is never reopened.
- A repair the batch's own review or gate requires is the batch's work under `edit-skill`'s
  **Review the batch once**, never a new entry; a miss the skill-test round exposes goes to the
  next batch, as `edit-skill`'s **Test the batch beside review** says.
- **A run that finds a batch in flight** freezes nothing. It leaves the batch to its owner while the
  owner's record shows it delivering and the owner is live; otherwise it takes ownership under
  `session-ledger`'s transfer rule and resumes the batch at its recorded first nonterminal stage.
- **When a batch is done**, its owner freezes and delivers the next batch. When no entry qualifies,
  it returns, reporting each remaining hold; a waiting entry is never reported as a hold.

## Workflow

1. Before any final response that leaves an authorized task unfinished, also look the run over once
   as `self-improvement-protocol`'s **End Of Task** says, and take its findings as it says there;
   a reported obstacle does not turn unfinished work into completion or replace its recovery.
   At completion, first look the task's run over once, as `self-improvement-protocol`'s **End Of
   Task** says: its process and anything it delivered for the user to read. Each guidance fix it
   finds goes on the held self-improvement pull request as **End Of Task** says, never into this
   batch. Record that review's outcome and evidence in the task's completion record. On a retry,
   reuse the recorded outcome if it still covers the current work. If the user explicitly waives the
   review, record the waiver instead. A milestone run does not satisfy completion.
2. Resolve and read the active task's ledger through `session-ledger`. Honor active recovery priority before permanent guidance delivery; retain its saved next action. Before freezing or prioritizing a batch, reconcile every recorded hold
   with its current owner and authoritative dependency evidence. Discharge a completed dependency,
   and a hold waiting to verify work already merged, which the merge discharged, as `merge-gate`'s
   **No Verification Or Deploy Work** says; a correction so held is
   written from the merged work. Retain a genuine authorization or dependency hold with its saved
   next action, and resume any
   nonterminal delivery stage without repeating a verified receipt. Verify each entry's evidence
   before acting; a missing, invalid, or incomplete ledger is a recovery condition, not an empty
   result.
3. Classify each entry by `kind`, then follow its owning workflow.
   - `guidance_correction`: process it only when it belongs to the batch this run delivers under
     **Batches**; a self-improvement fix is no batch entry. Send it to `edit-skill`'s **Guidance
     Delivery** route. Use `subagent-matrix`'s cheap tier for its delegated delivery coordinator
     where the host can delegate that role. Review, acceptance and skill-test assignments follow
     their owning skills' tiers.
   - `artifact`, `plan`, `question`, and `decision`: reconcile the state with the artifact owner,
     the plan's recorded steps, or user answer. A decision or answered question whose work is open
     is complete only once that work is verified where it lives, never by matching the user's answer
     alone. They never create guidance merely because they were processed. Keep a `plan` while any step remains open. During completion processing, retire it once its
     required steps and task outcome are verified, without waiting for the completion receipt.
   - `review`: a pull request's reviewed head. Keep it while that pull request is open; remove it
     once the pull request is merged or closed.
   - `completion`: the task's completion scope, step outcomes, and validator receipt. Keep it
     while the task is open, including on retries and handoffs.
   - An unrecognized kind: preserve it only when evidence identifies a concrete owning workflow or
     next action; otherwise remove it as invalid.
4. A process that failed, was blocked or was never verified on the work is not a
   `guidance_correction` to process: keep its evidence in the task's verification record, continue
   recovery or escalate the live task as needed, and encode nothing from it. A correction that
   encodes no process is processed whatever happened to the current work's repair.
5. Judge terminality against each record's complete owning outcome, including its required delivery
   and verification. Remove it only when that outcome is verified complete or evidence proves the
   record invalid. Current-work success alone does not complete a pending guidance delivery; retain
   that entry with its concrete hold and next action until the required delivery is verified
   complete or withdrawn. Reporting a hold does not complete that delivery. Keep every other
   unresolved dependency, uncertainty or next action the same way.
   A ledger is fully processed when it has only kept `review` records and the active
   `completion` record. Report them as kept; they carry no hold. At completion, write the ledger
   processing outcome and evidence to the completion record. A remaining required action stays
   open until its owner settles it.

## Output

Return a compact list of removed entries with their verified dispositions, retained entries with
their concrete hold and next action, and kept `review` and `completion` records as kept. Do not include private
ledger contents in pull-request comments or other public output, other than the generic backup
comments `session-ledger`'s **Backup** section keeps.

## Guardrails

- Process every entry through its owning workflow; a ledger is an index of evidence, not authority
  to invent a new delivery or modify a different record kind.
- Never turn a failed attempt, proposed workaround, or unavailable environment into permanent
  guidance.
- Never retain a terminal or invalid entry. Never remove an entry whose validity remains plausible
  but cannot be resolved because of a concrete environment or evidence limitation.
