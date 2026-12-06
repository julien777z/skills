# Failing Checks

## Baseline Failures

- Classify before diagnosing, delegating or mentioning a failure. Read the default branch's latest
  run of the same check, and comparable earlier runs when a pass there doesn't rule out a flake.
  Reproduce on the default branch only when no comparable run exists. Missing comparison evidence is
  not an exclusion: inspect the failure at its owner.
- The same failure under comparable inputs, neither introduced nor worsened by the change, is a
  **baseline failure**. Record it with its evidence in the task notes and pass it to every later
  gate and worker brief.
  - In CI, ask the user through the question tool whether to fix it, naming the check and the
    default-branch evidence, unless they already assigned it or the active workflow excludes
    baselines without asking. Keep independent work going meanwhile. A fix they choose is repaired on
    the task's pull request (through `finish-pr` when the repair is the whole pull request) and is
    never described as waived or silently dropped.
  - Local-only: leave it. No repair, rerun, investigation, question or deferral, and keep it out of
    user reports.
  - Never report an excluded check as passed.
- The exclusion never covers an assigned defect, a suite over its runtime budget, deprecated usage
  or a printed warning, a failure of behavior the task must establish, or a finding a review or
  source read establishes independently. Relabeling the same failure doesn't reopen an exclusion.

## Which Checks Must Pass

- Essential checks: the test suites for what the change answers for, and every check the host
  requires for merge (required status, ruleset, merge queue) or the repository's guidance names a
  merge condition. A job that only runs on pull requests is not thereby required. A required check's
  findings are fixed on that pull request at any size, never deferred or sent to the side pull
  request, apart from a baseline failure or an interrupted attempt.
- A non-essential check (lint, format, static analysis) failing on code the change didn't write,
  such as a new lint rule meeting old code: those findings are incidental cleanup under the size
  budget, and the check stays red on the change's pull request. Findings in lines the change writes
  are the change's. A finding the change's own contract change causes is the change's wherever it
  points, such as untouched callers of a changed signature. A finding that shows a real defect, such
  as deprecated usage or a vulnerability, is fixed as a defect.

## Interrupted Attempts

- A hosted attempt is excluded when its logs show a runner or provider fault (an index serving no
  candidates, a registry or network timeout, a runner fault) with no validation failure and no
  matching default-branch failure. Record the run, the evidence and the matching local results.
  Don't change the pipeline to survive it, and don't rerun or wait for green.
- A job over its time budget is a failure, classified against the default branch. A test that passes
  only on retry is a failure; rerunning is never its fix.
- A check that exists to detect deliberate changes (a compatibility, drift or snapshot gate) and
  goes red on an intentional break is reported as that break in the pull request, never designed
  around.
