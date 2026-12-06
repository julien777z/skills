# Suites, Modules And Test Configuration

## Suites And Classifications

- A group of tests is a suite; unit, integration, smoke and end-to-end are classifications. Use
  those words everywhere.
- Every directory holding tests is reachable from a runner target, asserted by a test.
- Smoke tests live in `smoke_tests/` beside `unit/` and `integration/`, outside source mirroring:
  one module sits directly in it, a subject folder only for several. They run through a separate
  reusable workflow the main test workflow calls.
- **Smoke tests always hit the real configured service**, never mocked. Remove live-mode flags,
  opt-in markers, conditional skips and real-versus-simulated fixture branches; missing credentials
  or an unavailable service fail the suite. A new smoke test against a third-party provider is
  written only when the user asks; otherwise use an integration test with a documented double.
  Always-live grants no extra mutation authority (**Running Tests Safely**).

## Python Module Conventions

Other languages follow their native runner and the repository's conventions.

- Async pytest tests (`async def test_...`) grouped in `TestXxx` classes, set up through fixtures.
- Register custom markers in `pyproject.toml` `[tool.pytest.ini_options].markers`, never in
  `pytest_configure`.
- Every test class and function has a one-line docstring starting `Test that ...`.
- Imports at the top of the file, never inside a test.

## Test Configuration

- Test configuration (hostnames, database URLs, API keys, repository identities, workflow
  references) lives in `pyproject.toml` under `[tool.pytest.ini_options]` `env`, even a value with
  one expected value today, so a rename is one edit. Workflows supply only secrets, provider
  credentials and service-container settings pytest-env can't. Never hard-code configuration in
  `conftest.py`; read it through the production settings object, else `os.environ`.
- **Warnings are errors** (`filterwarnings = ["error"]`); fix each one as `scope-of-change`'s
  deprecated-usage bullet says. The only ignore allowed is an issue inside a third-party package that
  `scope-of-change`'s bullet on what the user controls leaves alone, where nothing the repository
  passes or configures resolves it: it matches that package's module and message alone, with a
  comment naming the package. A warning about how the repository calls or configures a package never
  qualifies.

## Time Budgets

- **Every suite finishes within five minutes of wall time**, or the repository's tighter budget.
  Every job running a suite sets `timeout-minutes` of at most 15 (on the job inside a reusable
  workflow), and a local wrapper bounds each suite the same; the timeout only stops a hang. A suite
  over budget is a defect, never a reason to raise the timeout or budget, split it across jobs to
  fit, or exceed 15 minutes.
- Fix the cause (a real clock wait, an immutable resource rebuilt per test, work repeated per case)
  or remove what can't be made cheap, as the rubric's **Test Cost** says. A suite the change slowed
  is fixed in the change; one it didn't follows `scope-of-change`. Every instruction about suite
  runtime states the budget as the target, not the timeout.
- For a slow or timed-out CI job, measure setup, compilation and test phases first, remove tests
  that don't earn their place, and optimize the rest without dropping any contract. If more runner
  resources are still the answer and the user hasn't chosen them, ask with the measurements and
  alternatives; a timeout or "fix CI" is not approval. An optimization that removes the need is
  just made.
- Before reusing a test or compiler cache across revisions, break inputs in an isolated copy (a
  directly selected file, then a transitive import) and confirm the warm cached check fails the same
  as the uncached one; restore and require a pass; exercise miss and hit in the CI runtime, through
  the check's canonical entry point.
