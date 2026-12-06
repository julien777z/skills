---
name: execute-task
description: "Run at the start of every task that changes files, including reports of broken behavior and work done by subagents, and keep it active until the change is verified or the user stops it. Covers understanding the request, planning, implementing, verifying, review and reporting."
short_description: 'Understand, plan, build, verify and deliver a change.'
---

# Execute Task

The goal is a correct, simple, secure change matching the request, delivered as a reviewed draft
pull request. Spend effort where defects come from:
understanding the code, finding the existing owner, and an independent review at the end.

## Understand

- Read the project guidance and the rules for every file type you will touch. Apply
  `pre-production` before changing any contract or stored value, `engineering-conventions` and
  `scope-of-change` for every change.
- Trace the requested behavior through its real runtime path to the code that owns it. For a bug,
  establish the intended behavior and the root cause, and search for the same defect at its
  siblings — fix them all, not only the line named. Siblings are the same defect elsewhere, not
  related improvements.
- Before adding a function, component, type, helper or file, search for an existing owner and
  extend it (`code-simplify`'s "Before Choosing A Design").
- Before an edit that crosses a trust boundary, read `security-audit`'s "While Writing Code".
- A persisted schema or stored-shape change follows `database-migrations`.

## Plan (only when there is a real design choice)

- Trivial or clearly specified work goes straight to **Build**.
- A decision that is the user's (product, scope, security, disclosure, authorization) is asked first,
  one per question. Decide everything else yourself and say what you decided.
- Catch design mistakes here, where they are cheapest: before you show the plan, ask
  `acceptance-gate`'s Proposal question (one standard-tier reviewer) against the code — the owner it
  extends, the contract or schema it sets, what it adds, and that each user answer on a field or
  name reaches every place that fact lives (columns, messages, enums, generated types). Answer each
  `ask` to the same reviewer with evidence (the code read, a spike, a test run) and revise the plan
  for each flag.
- A rendered check needing a credential neither the environment nor `proton-pass` supplies is
  requested with the plan, so the wait overlaps the build.
- Show the plan as at most five numbered steps with your own wall-clock estimates, then start in the
  same turn. Never call a shown plan "approved". Record it in the task notes (`session-ledger`).
- A follow-up joins the same plan and pull request. A follow-up that narrows scope stops in-flight
  work on what it cut.

## Build

- Delegate independent work as `subagent-matrix` says; each editing worker gets its own worktree,
  the branch to push to, and the requirements that govern its files.
- A new request or question mid-task cancels nothing: answer it, then resume without waiting for
  "continue". Never drop a finding, fix or suite for a guessed time, context or token budget.
- Fix defects you meet in the code you touch. Put unrelated work you choose to do on the side pull
  request, and record what you consciously leave with `defer-scope`. Never paper over a problem with
  a workaround, fallback or shim.
- Tests follow `test-fixture`. A bug fix adds a test that fails without the fix wherever the
  repository has tests for that code.
- Push and open the draft pull request at the first validated commit; keep its title and description
  current at each milestone.
- Review like a person: the full review runs once at the end, never per push, step or milestone. Before building on a new foundation (a schema,
  contract or core interface), or after changing course from the plan's design, ask
  `acceptance-gate`'s Diff question about that design: one reviewer read each time, never a loop.

## Verify

- Before every push: the CI-matched fast checks (`github.md`); a changed-files, write-mode or
  other-version variant is not the CI check. After a push, read the hosted checks before reporting
  the pull request's state, and fix failures the change caused.
- Run test suites once when the changes are complete, choosing every suite that covers the change —
  never skipping one because it looks unaffected, slow or needs services (start them); after a fix,
  rerun only what covers the fix. Between review rounds and gates a fix runs only the fast checks;
  suites run again once, on the accepted head. Stop a run a known change will supersede.
- A change a reader sees rendered is inspected rendered (`run-site`).
- Verify the requested behavior itself on the branch, not just that checks pass.

## Review and deliver

- Run `review-pass` on the pull request; for a change under `.agents`, run `test-skill` instead,
  which includes the review. The accepted head is the deliverable.
- Merge only with authorization, through `merge-gate`.
- Report what now works, what you verified and what you could not, decisions you made for the user,
  and the pull request link. Before the final reply, finish everything you said you would do next or
  hand it back explicitly, and check `git status` in every checkout the task touched: nothing it
  wrote is left uncommitted or unpushed. Then make `self-improvement-protocol`'s end-of-task pass.
- After a context compaction or handoff, read state from the task notes and git, never from the
  summary.
