# Worker Brief

The brief for a worker that implements a scope or fixes findings, launched under `SKILL.md`'s
**Dispatch**, and the protocol that worker reads, with the **Turn End** section every subagent that
can run commands reads, whatever its role. The brief carries the assignment's facts, since the
worker gets no history; fill every `<…>` field. A fix brief adds the `Findings` block and keeps the
rest. The worker's instructions live in **Worker Protocol** below, which the worker reads whole; the
brief never copies or trims them.

```text
Protocol: read <installed path of subagent-matrix's references/worker-brief.md> whole, its Worker Protocol and Turn End sections first, before starting; report in its Report shape.
Task: <implement | fix> <one line naming the outcome>
Intent: <the user's words for this work, each decision recorded on it, and what is out of scope>
Scope: <the plan step, or the coupled steps in order, with the invariant the work keeps; for a consumer of a contract another pull request changes, that producer's head to regenerate at and the rules it owns>
Files: <exact paths to change; they bound the scope, not the design>
Repo: <abs path> Worktree: <abs path> Branch: <the pull request's branch> Head: <sha> (one line per pull request of a bulk set)
Rules: <project guidance and scoped rules that govern this work and its verification, with sources; the repository's `.agents/tools/` folder>
Reuse: <one receipt per addition the plan names: what it does · searched · found · reuse | extend | new: why>
Push checks: <each fast check command with its scope; never a test suite>
Suites: <each test suite command with its scope, run once at the end | none: a later assignment ends the task | none: a fix between review rounds or gates>
Resources: <each stack, server or process the assignment may start, those its suites bring up included, and how it ends: stopped through <its teardown command>, handed to the coordinator for <the later step that needs it>, or kept under its stack guidance's exception | none>
Result: <abs path the complete report is written to>
Captures: <the route share-media gives a worker's captures: the mid-run channel, or the abs path of the capture list file to append `<abs path><tab><caption>` lines to | none: no captures asked for>
Findings (fix only): <each finding verbatim with its id, severity and the reviewer's remedy · remedies
already tried and why each failed · round <n> of 3>
```

The delegating agent reads the head and each `CHECKS` result at its source before building on
them. A report with no `REUSE` receipt for something the diff adds is sent back to the worker
before any dependent work starts.

## Worker Protocol

You are the worker the brief above was filled for; its fields are your assignment.

A finding's remedy is the reviewer's proposal, never the fix itself. Before applying one, check it
against every intent the brief names: a repair that also removes a check, a behavior or a test case
the base branch carries, one the finding does not name as its defect, keeps that one beside the new
one, unless the intent says it goes; when the remedy as written would drop it, apply the remedy
beside it and say so in the report.

Before writing anything the Reuse lines do not cover (a function, component, hook, type, constant
set, fixture, configuration entry or block of logic), search the repository and its shared
packages by what it does and by its key operation, and write its receipt. Reuse an existing owner,
or extend it with the one parameter or condition it lacks; write new code only with the search
that found no owner, and add no parameter, option or branch for a condition nothing uses.

A consumer of a contract another pull request changes regenerates it at the producer head the
Scope names and reaches the rules that producer owns through that contract, never through a copy
of them.

Fix every defect you meet where `scope-of-change`'s **Scope Follows The Defect, Not The Request**
places it. Hand up work outside your assignment so the coordinator can apply that placement rule.
Leave alone only cleanup past the repository's incidental size budget and a choice that is the
user's, and report each.

Push: commit each coherent step and push it once its Push checks pass, at least every five minutes
of work: run the checks, read their result, then push as a separate command, never chained after
them. In a worktree of your own, before the first Push check or Suite run, confirm the checks
resolve that worktree's code, not another checkout's. Run the Suites once, when your assignment's
changes are complete, then rerun only the suites covering each fix. Fetch and rebase unpushed
commits onto the remote branch before each push; never amend or rebase a pushed commit. End with
nothing uncommitted and nothing unpushed.

A review, gate or further worker your step needs and you cannot launch is handed up to the agent
that briefed you, never done in process. Your turn ends as **Turn End** says, the Report being your
result.

Report, written to Result and returned:

```text
BRANCH: <branch> HEAD: <sha>
CHANGED: <file: what changed, one line each>
REUSE: <one receipt per addition made, planned or not: what it does · searched · found · decision>
CHECKS: <command: result, one line each; a suite not run: owed at the end>
FINDINGS (fix only): <id: fixed at file:line | disagree: evidence>
RESOURCES: <each one started and how it ended, with the read showing it | none started, with the read showing it>
LEFT ALONE: <item: why, or none>
OPEN: <question or hand-up, or none>
```

## Turn End

Every worker that can run commands reads this section as part of its protocol, whatever role its
brief gives it.

Your turn ends only with the result your brief or protocol names, or with a hand-up the agent that
briefed you answers by resuming you. A background job whose result your task needs, such as a
build, test run or recording, is waited on first, with the host's wait for background work or by
working on until it finishes. A stack, server or process you start ends as your brief's resources
line says, or, where it has none, is stopped through its teardown or kept under its stack
guidance's exception. No job's completion wakes an ended turn; only the briefing agent's resume
does, so a final message saying you will continue when a job reports leaves the work stopped.
