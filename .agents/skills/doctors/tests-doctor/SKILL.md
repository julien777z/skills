---
name: tests-doctor
description: Audit and correct existing tests for contract value, redundancy, weak assertions, naming, runtime, third-party rate limits, coverage by test, determinism, and suite configuration such as skips, warnings and time limits. Use to review, clean up, speed up, de-duplicate, or find gaps in tests across a repository. Run only when the user asks for it.
short_description: 'Audit tests for value, redundancy, assertions, runtime, rate limits and determinism.'
---

# Tests Doctor

Bring every suite to the shape its siblings share, repair or remove tests that prove nothing, name
them as labels, run them within budget, and cover each contract in every classification that can
reach it. Run `doctor-protocol` with this rubric; every reviewer reads
[the lenses](references/lenses.md) whole. `test-fixture` is the standard each lens applies, and the
repository's test-runner skill (found by description) sets locking, services and pacing for every
run. Diagnostic experiments stay within `test-fixture`'s validation boundary.

## Scope

- Discover source and test roots, classifications, suites with their owners and mirrored source,
  fixture, factory, helper and case locations, markers, skips, xfails and commented-out tests,
  runner targets and CI test jobs.
- Inventory every double (`patch`, `patch.object`, `monkeypatch.setattr` targets; `Mock`,
  `AsyncMock`, `MagicMock`) with its target's owner, whether it crosses a process boundary, and its
  declared seam; and every third party a suite calls for real, with calls per run per account and
  destination.
- Runner and CI timeouts are hang bounds, not budgets; honor tighter budgets the repository sets.

## Pre-pass

- Tests collected per target, and test directories no target reaches.
- Per-test and per-fixture durations per target with baseline pass, fail and wall times. Rank only
  where existing reporting attributes cost; missing attribution is unmeasured. Never build a new
  maintained diagnostic system.
- Coverage by test, where the coverage plugin records per-test contexts.
- Unused fixtures; fixture definitions by module; doubles (an AST script in the run's files);
  skips (`skip`, `skipif`, `xfail`, `importorskip`, commented tests); the duplicate detector over
  test trees at default similarity.
- Symbols only tests consume (consumers classified by root; the dead-code detector with and without
  test roots); imports from test roots into executables.
- A test-to-source map: one row per test module with its resolved source.

Measures: per-suite wall time against budget and summed call durations; tests collected; line
coverage; duplicate pairs; skips and xfails; doubles of repository-owned code; unused fixtures;
modules mirroring no source; naming-check hits; real third-party calls per run per account and
destination.

## Budgets And Coverage

- The budget is `test-fixture`'s suite time budget; within it no test, parametrized family or module
  may be disproportionate under its cost question. A breach is never an end state: work the suite
  under budget. One that can't land in this run goes to `council` with the number and cause, and
  the ruling is named in the report.
- Read setup before single cases: the gap between summed call durations and wall time is cost
  outside test bodies — look for repeated client, organization, aggregate or session creation.
- A source line covered before a fold, merge or cut and uncovered after is a dropped fact: compare
  coverage line by line and restore the proof, or name the removed disproportionate case it
  belonged to.
- Preserve every unique guarantee within its classification. Never cut a test as redundant because
  a test of another classification asserts the same thing: an end-to-end test stays whatever the
  budget or product stage. Redundant tests merge into the survivor of their own classification, and
  each cut names what it proved and where that fact lives.

## Reviewers

Partitions follow suite families: each application, service or package suite and each
cross-boundary group (end-to-end, migration, script, front end) is its own partition, or split
internally, never merged with another family. The cross-cutting reviewer owns layout, coverage,
suite configuration and cross-suite duplicates, compares doubles across suites (a seam one suite
uses and a sibling patches around), and sums each provider's calls per run across partitions. The
final review re-times every suite cut or reduced, re-checks merged parametrizations and folded
assertions against the coverage comparison, confirms each kept skip has a live condition, and
challenges every coverage gap left open.

## Boundary

- This doctor changes tests, test-only support and test execution config, classified by purpose and
  runtime consumers; a shared bootstrap or config edit that changes how the application runs is an
  application change. A suite's architecture (isolation, seeding, shared state, fixture scope,
  session binding) is inside the boundary and rewritten across the whole suite as ordinary work;
  fixing each symptom while leaving the structure is not the job. Module or call-site counts never
  justify holding back or splitting a rewrite; keep the fixture's name.
- Application changes qualify only as: the performance exception below; removing a proven dead
  test-only seam or a symbol only tests exercise (check non-test callers and history, move coverage
  to the real boundary, no compatibility alias); or repairing a product defect or vulnerability met
  in the run. Other application structure is reported with evidence.
- A test failing at this run's baseline is this doctor's finding: reproduce the product defect, fix
  it at its owner in a separate commit, and show the same harness failing without the fix and
  passing with it. Never weaken, skip or delete a test to conceal a defect.
- Performance exception, all three required: a suite over its wall-time budget; profiling or
  repeated measurement attributing the overrun to an application path after test-side causes are
  addressed; the fix is needed to bring the suite within budget. A 10 ms saving qualifies only
  through measured cumulative cost. Before the entry, record workload, baseline, budget, bottleneck
  evidence, expected suite-level gain and correctness guarantees; afterwards repeat the workload
  and report before and after. A gain within noise or a missed budget stays unresolved, never
  reported as success. Reviewers check every application performance change against this.
- Temporary application mutations used to prove a test are restored before delivery; none enters
  the diff.
- Layout ties and suite settings follow `test-fixture`'s ownership rules and suite reference.
- Each fix names the owner each block, fixture or case moves to and what is deleted; its proving
  check is the affected suite rerun green, with timing and coverage retaken where relevant.

## Cost Comment

Post one comment on each of the run's pull requests with each suite's wall time against budget and
up to ten slowest tests and ten slowest fixtures where attribution exists (otherwise unmeasured):
measured durations only, no narration. Update the same comment on later pushes; post it whether or
not budgets were met. Invoking this skill authorizes that comment.

## Report

Per suite: wall time before and after against budget, or unmeasured; summed calls against wall
time; each folded or cheapened case and where its proof lives; tests removed, parametrized,
renamed, moved or added; skips resolved and per-section configuration results; dropped coverage
lines and their restoration; application symbols moved or deleted; foreign nouns removed; the
coverage map with gaps closed or recorded; provider calls per run before and after and baseline
refusals; determinism fixes; doubles removed, moved or kept with their fault; each cut with its
evidence.
