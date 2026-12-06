---
name: execute-defer-scope
description: Evaluate and resolve recorded deferrals from Linear and the repository deferrals ledger, for the current session or an explicit issue, key, path, pull request, `all` or `all including declined`. Use to execute, resolve, reconsider or act on recorded deferrals. Run only when the user asks for it.
short_description: 'Review and resolve recorded deferred work for a chosen issue, path, or pull request.'
---

# Execute Defer Scope

A record is evidence of a problem, not an instruction: its proposed work is not owed until it is
judged again against the current code.

## Select

- Default: records tied to this session's pull requests (`session-ledger`) — Linear issues with the
  deferral label and matching origin or resolution metadata, and `deferrals/` records the session
  wrote.
- An issue, key or path selects its exact match; a pull request selects records whose metadata names
  it; an ambiguous reference selects nothing until the user resolves it. Never infer an identifier.
- `all`: active Linear issues plus active `deferrals/` records on the default branch and in open pull
  requests. `all including declined` adds canceled and archived issues and `deferrals/declined/`.
- Fetch the default branch and pull-request state first. Deduplicate (completed and canceled issues
  included) only on strong key, repository, pull request, surface and problem evidence. An empty
  selection is reported and changes nothing. If Linear is unavailable, work the ledger records and
  never call the scope complete.
- For each active issue's recorded `Resolution PR`: merged → completed with that evidence; closed
  unmerged → note it and keep or return the issue to active.

## Assess

1. Read the whole issue with comments, or the record with its files and pull request, then the
   current code and its history. Confirm the problem still exists — otherwise **Already resolved**
   (tree evidence) or **Void** (a mistake, duplicate or wrong finding).
2. Put each live record to `acceptance-gate`'s Triage question: fix or do → **Implement** (clean
   target implementation) or **Simplify** (smaller correction, reuse, deletion, better owner);
   defer → stays active, or **Blocked** only for a real external dependency or open user decision;
   close → **Decline**. Apply `scope-of-change` and `pre-production`. Consolidate duplicates under
   one resolution of their shared cause.
3. Read the change the record came from and treat what it removed as removed. Resolution criteria
   describe an end state, never a license: every governing rule and that change's intent still hold,
   and a named check that guidance rules out or that tests what the problem does not touch is
   re-scoped in the record. Never satisfy a criterion by bringing back the deleted shape (a
   hand-kept name list, a model moved across a service boundary to dodge an import cycle, a
   reintroduced flag). If the criteria need it, solve what can be solved cleanly and re-scope the
   rest, or mark **Blocked** with the conflict.

## Resolve

1. Before writing, put the plan, record and originating diff to `acceptance-gate`'s Proposal
   question. Add a progress comment and move the issue to a started state.
2. Work from a fresh default-branch worktree when other work is in flight; one resolution pull
   request unless deployment, migration or rollout boundaries need more. Make the complete
   correction, updating every test, contract, migration, generated artifact and consumer.
3. Run the required validation and `review-pass`, whose reviewer also reads analogous code and
   sibling modules for the same problem; its fresh final acceptance is the second gate. A repeat
   flag alone never justifies re-scoping, Blocked or abandoning; a flagged diff never stands because
   it meets the criteria. A merged resolution later shown to be slop is refactored to the intent.
4. Once accepted, set each issue's `Resolution PR`; move it to completed only after that pull request
   merges. A flagged resolution records nothing.
5. Other dispositions: Already resolved → evidence, completed. Decline → reason and the fact that
   would reopen it, canceled (the record stays). Void → delete, per `linear`'s cancel-or-delete rule.
   Blocked → the blocker and the decision or change needed; stays active.
6. Ledger records stay in the ledger (no migration in this run): resolved ones are removed in the
   resolution pull request; declined ones move to `deferrals/declined/<key>/` with reason and
   reconsideration criterion; blocked ones stay. A diff of only those moves gets artifact validation
   and `git diff --check`, and merges through `merge-gate` under the deferral-record permission after
   `acceptance-gate` final acceptance. A resolution pull request with any other change needs its own
   merge authorization.
7. A pull request carrying only records this run resolves stays open until the replacement merges;
   then comment with the replacement link and dispositions and close it, whoever opened it (this
   invocation authorizes both). Remove a superseded record from a mixed pull request only when this
   session owns it; otherwise report it.

## Report

Every selected record with its source, disposition, both gate outcomes (and what any flag named),
Linear state change, replacement and closed pull requests, and open blockers. If Linear fails after a
record was found, keep its identifier and report the blocked update — never dual-write a ledger
record.
