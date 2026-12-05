---
name: test-fixture
description: Use when deciding regression coverage for a behavior change, and before creating, moving, editing, reviewing or running any test, fixture, factory, test data, test support or test configuration in any language. Owns what makes a test worth keeping or deleting, canonical fixtures over hard-coded data, reuse of existing coverage, one class per file, parametrized cases, honest doubles, mutation proof, test cost and time budgets, suite choice, running tests safely against shared state or live deployments, and the Sweep of a finished change's tests.
short_description: 'What tests to write, where, with which data and doubles, and how to run them safely.'
user-invocable: false
---

# Test Fixture

A test earns its place by catching a credible regression that nothing else of its classification
catches, at a cost worth paying, built from the repository's canonical fixtures and real code.
Read before touching tests:

- [references/rubric.md](references/rubric.md) — test value, cost, deletion, doubles, third-party
  calls, literal sweep. Always.
- [references/data-and-layout.md](references/data-and-layout.md) — canonical data, boundary
  encoding, placement, parametrization, naming, factories. Before writing or moving tests or
  support.
- [references/suites.md](references/suites.md) — classifications, smoke tests, module and
  configuration conventions, time budgets. Before choosing a suite, editing test configuration or
  a test job, or fixing a slow suite.

## Workflow

1. **Policy first.** Read the repository's test policy and testing guidance. Classify verification
   by what it does: a committed assertion called a check, smoke or wrapper is still a test, so a
   no-tests policy forbids it; use the permitted verification instead. Never adopt a pattern that
   conflicts with guidance because it exists or matches the source language; the runtime under
   test and the assertion framework are separate choices.
2. **Discover** test roots, build and distribution roots, fixture packages, the factory owner,
   shared test utilities, runner targets and sibling tests. A test of shell, process, container,
   browser, network or OS behavior is built, run and validated in the runtime CI or the deployment
   declares; a local host only diagnoses.
3. **Trace the change.** Find the conditions that cause distinct regressions (state transitions,
   mismatched evidence, fallback or retry, concurrency), put each through the rubric's value gate,
   and read existing coverage of the same classification. Add or extend a case per uncovered
   regression the gate admits. Exercise interacting components together when their interaction
   decides the outcome; assert the caller-visible result and any promised persisted effect.
4. **Finish the source first.** For an application change, complete and validate the source across
   every affected component before writing tests, using an authorized manual path first where one
   exists. Deploying a pull-request head for testing needs explicit user authorization. After a
   test-only change, run its target; don't repeat source validation unless a test exposes a defect.
5. **Place it.** Extend the source file's existing test module and owning class; create the module
   at the mirrored path only where absent. Extend an existing module only when its organization
   and framework comply with guidance. When the rubric leaves equally valid layouts, pick one and
   state the criterion that tied. Trace reused imports to their defining owners.
6. **Build it from owners.** Every domain value comes from the canonical fixture or factory;
   extend that owner and its consumers when it lacks data. Reuse a case whose setup, execution and
   assertions match; parametrize cases differing only in inputs or outcomes. No builders or
   fixtures in test modules.
7. **Real code, honest doubles.** Run real deterministic code and real domain models; double only
   what the process cannot cross or faults the real path cannot produce, at the shallowest declared
   seam. At an external, serialized or persisted boundary, emit the exact representation the
   consumer receives. When production filters, selects, stops, retries, falls back, merges or
   persists on its inputs, write a **Boundary matrix** in the task notes before changing cases:
   one row per behavior-changing condition with its boundary reader, emitted representation and
   observable outcome; report safe rows (field names and shape, no raw values) mapped to their
   cases.
8. **Literal sweep.** Inspect every literal added or changed in tests and support and replace
   domain data with owner values, as the rubric's **Literal Sweep** classifies.
9. **Validate** new guarantees through existing checks; a bug fix's test fails without the fix.
   Run the affected targets once on the completed tree with the runner's duration reporting, apply
   the rubric's **Test Cost**, and report test, module and suite durations, marking missing
   attribution unmeasured. Never add reporting infrastructure or withhold completion for it.

## Running Tests Safely

- Before combining, reordering or parallelizing verification, read its runner and lifecycle
  declarations and keep their process, session, environment, dependency and resource isolation and
  setup and cleanup order. Related inputs don't prove two checks can share a context.
- Classify a failure against its invocation first: fix an unsupported invocation and reproduce
  through the native route before blaming application code.
- Isolate experimental faults from state other writers, readers or checks observe: use a private
  candidate built from the canonical code under its native contract, and verify what it loads and
  that shared state stays unchanged. Only after showing isolation cannot keep the contract, arrange
  an exclusive window with the affected owners, held through exact restoration and a passing
  control.
- Create, update and delete requests against a live deployment are data mutations, not health
  checks: run them only against a target the repository designates for mutation testing, leaving no
  synthetic records in stable or shared staging; live smoke elsewhere is read-only. Where one
  artifact and equivalent configuration run in several environments, one write test on the
  designated target plus read-only checks elsewhere covers the shared path.

## Mutation Proof

A temporary experiment to settle a concrete doubt, never a mandatory gate and never committed
tooling (runners, registries, workflow inputs, CI steps) without a separate user request. If the
existing route can't run it, say so and rely on ordinary checks.

1. Mutate the nearest editable canonical first-party code, never generated or vendored output or
   the test itself. Record its content hash and staged and unstaged state; in a private candidate,
   confirm the process actually loads the mutated file.
2. Apply the smallest mutation that breaks only the intended behavior and run the narrowest native
   selection. Only an assertion or outcome failure counts, not a setup, import, collection or syntax
   failure. For parametrized coverage, the new case must catch its mutation.
3. Reverse only the mutation, rerun to green, and confirm the hash and version-control state match
   the baseline, without reset or checkout of other work.

Never commit or push with a mutation present. Placement, naming or prose changes need none. Report
each mutation, the failure it produced and the restored passing run, or the limitation that
prevented one; never claim effectiveness without it.

## Sweep

When a change is otherwise finished, apply the whole rubric to: every test it added or edited, the
whole of each test file that gained a test, and the other test modules mirroring the same source
package (one hop). Repair weak tests, fold duplicates into their keeper, delete tests that prove
nothing with the rubric's deletion evidence, and make disproportionate ones cheap or remove them. A
test that cannot fail, guards the wrong behavior or breaks in a fresh checkout is always fixed; one
already failing on the default branch is recorded and left. Other cleanup follows
`scope-of-change`'s budget; never turn a focused change into a repository-wide audit.

Report each test in scope with its disposition and each deletion's evidence; source-to-test
placement, owners reused or extended, literal-sweep corrections, mutation experiments, and the
targets the final diff reaches, which you run. This never narrows which suites verify the change.
