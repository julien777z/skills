# Tests Lenses

Each lens runs over every test tree in scope and reports each check's result, empty included.
`test-fixture` holds the standard; a lens names the part it applies.

## Align Structure

- Establish the sibling-majority layout (fixture package, helper package, case package,
  `conftest.py` for lifecycle wiring only) and check the whole scope against it.
- Flag fixtures defined at module level in test modules, and domain fixtures in `conftest.py`.
- Flag test modules mirroring no source, from a table (path, resolved source directory, `<name>.py`
  exists, package `<name>/` exists, own directory named for a source module): three noes is a
  finding whatever the module holds. Move it under the source it covers, or name it for the package
  it sweeps.
- Flag suites fragmented into tiny classes or files, and files with several test classes: apply
  `test-fixture`'s class and file boundary, merge small related classes, one class per file, distinct
  proof kept. A class is named for the substantial responsibility it owns; a new label alone never
  justifies a small class.
- In `utils/` or `fixtures/` directories holding `test_*.py`, keep utility tests in `utils/` and move
  support to the nearest fixture or utility package; check runner targets still reach the files.
- Flag shared support at a different depth from its siblings, and catch-all helper modules.
- Flag a suite-root module whose subject is one source module in a subpackage when the suite has a
  directory of that name or sibling suites nest by it; multi-module flows stay at the shared owner.
- Flag modules named for one source file whose imports cover another (misnamed or duplicate); a test
  class name in two modules is the duplicate.
- Flag `test_`-prefixed test directories, directories no runner target reaches, empty mirror
  packages, orphaned modules and numbered duplicate files.
- Flag imports from sibling suites, and test code importing setup, helpers or sample data from a
  script or command entrypoint; move the definition to its test-support owner with every consumer.
  A test importing a command to exercise it stays.
- An application symbol every consumer of which is a test, test utility or disposable-environment
  CI script: moved to shared test utilities if tests use it as support, deleted with its tests if
  they only exercise it — never moved to keep it alive. Import-time registrations (such as
  SQLAlchemy `@compiles`) and bootstrap or artifact-producing helpers CI runs stay, each named with
  its reason.

## Test Value

- Apply `test-fixture`'s value and retention dispositions (per parameter row too) to every test,
  recording the disposition, the actual assertion and the protected contract.
- Run its literal sweep (every literal family read from its fixture, factory or production owner),
  parametrized cases for same-structure tests, and boundary representations and decision matrices
  over all test trees. Leave literals the rubric lets stay local and cases whose setup or assertions
  differ in kind.

## Repeated Blocks

- Run the repository's duplicate detector over every test tree at its default similarity; never
  pick a threshold to quiet it. Every pair is a finding whether or not this run introduced it;
  target zero apart from pairs dismissed with a recorded reason (not one piece of test or setup,
  such as parametrize tables whose rows differ), which are reported. Report what the detector
  returned even when nothing; reading or grepping is not this lens; if it can't run, say why.
- Name each block's owner before editing: setup to the suite's fixture package, a repeated call to
  its utility package, model construction to the shared factory owner, field and column lists
  derived from the declaring model or table; callers differing by value take a parameter.
- Rerun the detector after each cluster until no undismissed pair remains, with the default
  threshold and the check on.

## Names As Labels

Run `test-fixture`'s naming checks over every test, fixture, factory and helper name and fix every
hit. A flagged name (leading article, past eight words, numeric status code, restated class noun)
becomes a label within the word budget, its lost condition moved to the docstring; a rename leaving
fewer than two words takes a hand-chosen label.

## Under Budget

- Find the cause: fixture scope, sleeps and polling, real network or filesystem, a service per test,
  serial independent work, unbounded data, a slow application path. Dependence on order, wall
  clock, randomness, network or shared state is a finding in the same pass.
- Order: widen the scope of dominating fixtures; fold low-assertion, high-cost cases into
  same-classification cases already paying the setup, or make them cheaper; fix remaining
  test-side causes; admit an application fix only through the performance exception; remove a
  disproportionate case that can't be made cheap, as `test-fixture`'s cost question says;
  parallelize independent work.
- Never parallelize across a shared database or lock, or in a way `test-fixture` lists as hiding a
  slow test. Re-time against the same workload.

## Third-Party Limits

- A limit refusal (429, a throttling or quota code, a destination-too-often refusal) is a suite
  defect, never a flake; overlapping runs share account and destination.
- Clear it in order: fold tests making the same call; make the real call once per run and share
  its outcome; clear repository-kept per-account or per-destination counters and cooldowns before
  the test (never raise the limit); close what the test opened at the provider; give each run its
  own destination, or pace before the call against the provider's last-call record.
- Not remedies: skipping, mocking the provider in an end-to-end test, retrying after refusal,
  sleeping until green, raising a limit only for tests, widening assertions to accept the refusal.
  No end-to-end test swaps its real call for a double to make room for another; fold them instead.
- Verify by per-run counts fitting the documented limit with room for overlapping runs, and two
  back-to-back runs of the suite with no refusal.

## Coverage Map

- Map entry points, gateways and clients, persistence and migrations, and journeys to tests per
  classification from coverage by test. Gaps: a journey without an end-to-end test, a boundary
  crossing without an integration test, a flow covered only with its boundary mocked, a pure function
  covered only end to end.
- Integration and end-to-end coverage outranks unit coverage for flows that cross a boundary; a unit
  test added for a flow whose integration path is untested is itself the gap.
- Close a gap with the test that proves it; move a misplaced test between suites; every added or
  rewritten test follows `test-fixture`'s validation through existing tools.

## Honest Doubles

Run `test-fixture`'s doubles audit over the doubles table and name each double left with its
reason. Doubles of repository-owned code run the real code; those needing the database follow the
coverage disposition; a fault the real path can't produce keeps its double at the declared seam,
the fault named in its recorded disposition (`doctor-protocol`). A test-only production seam with no
non-test caller goes once its contract has a keeper.

## Factories

- Factory machinery lives in the repository's established shared factory owner, found from existing
  implementations and the test-utilities package, even when one suite uses it; lifecycle wiring and
  scenario inputs stay in the suite; inject application model types where a shared import would
  invert dependencies. Complete a move: every related implementation and consumer goes to one
  owner, and a partial move is a finding. Generic lifecycle helpers keep their own owners.
- Run `test-fixture`'s factory-contents checks over every factory module.
- Flag factory subclasses (polyfactory `ModelFactory`, `SQLAlchemyFactory`) anywhere under `tests/`,
  and model-building functions anywhere in tests (trace constructors and returned models; a clean
  subclass search isn't enough); module-level functions in test modules building models, requests,
  responses, scenarios or options; test-only types mirroring application contracts (search the
  application for the same name and fields); repeated inline aggregate construction.
- Flag random or hand-typed identities where a canonical fixture owns the identity. Table every
  factory (model, fields, root-fixture-owned fields, whether it names a person, organization or
  third-party account): root-owned fields are read from the fixture, and person, organization and
  third-party-account factories belong in shared test utilities.
- Flag fixtures differing from a sibling by one field or flag (per-table insert fixtures included);
  merge into one fixture with a typed selector, whatever each docstring claims.
- Remedy: delete the override or provider, or fold repeated shape into one generator taking the
  varying value. A trivial predicate or formatter one module reads may stay.

## Test Data Domain

- A suite uses the nouns of the source it mirrors or neutral placeholders. Flag foreign domain
  nouns, a consumer's table, schema or model names in a library's tests, application nouns in a
  generic package's tests, invented settings — reported noun by noun with the tests and fixtures
  carrying them — and a generic package's suite importing application packages, fixtures or test
  utilities.
- Remedy: rewrite the data in the mirrored source's nouns (neutral placeholders for libraries),
  fixed once at the fixture that introduced the noun.
- Leave: third-party vocabulary the source integrates with, standard placeholders (an example
  address), neutral nouns the suite's fixtures invent.

## Suite Configuration

- Run `test-fixture`'s suites reference section by section over every suite, runner config block
  and test job, reporting each section; a finding takes the setting the section states.
- Flag smoke tests that mock their service or carry live-mode flags, opt-in markers, conditional
  skips or real-versus-simulated fixtures; misplaced classification folders; directories no target
  selects.
- Markers are registered in the manifest, not code; no imports inside test functions; every test
  and class has a one-line docstring.
- Test env values live in runner config, never in workflow files or hard-coded in `conftest.py`;
  runner config blocks agree on markers and environment; runs treat warnings as errors; every
  warning ignore is read against the one allowed ignore; a new warning is fixed at its cause.
- Every job or local runner running a suite has a time limit no higher than the section sets.
- A skip is a finding when it states no condition, its condition can no longer occur, it covers a
  test failing for an unrecorded reason, or it stands in for a required credential or service:
  repair and unskip, or delete with evidence. Platform or optional-dependency skips still met in a
  supported run stay, named.
