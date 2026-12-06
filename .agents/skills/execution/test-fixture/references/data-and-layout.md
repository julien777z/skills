# Test Data, Placement And Naming

## Find The Canonical Test Data

- Before adding a value, fixture, factory or builder, find the suite's fixture mechanism and shared
  fixtures, the factory mechanism, shared test utilities and sibling tests. Read siblings for
  conventions but never import from a sibling suite; move genuinely shared support to the nearest
  common owner.
- Trace each reused fixture or helper to its defining module. Test-only setup lives in test
  support; behavior applications and commands use lives in its reusable source owner. Move the
  definition and update its consumers, never re-export it through a command or copy it. When you
  find setup owned by an executable, search the other imports of executable modules for the same
  violation.
- **Read domain values from the fixture or factory that owns them**; extend it when it lacks a
  field, never hard-code, add a parallel fixture or build a second representation:
  `UUID("00000000-...")` is `entity_fixture.id`, `"John Doe"` is `user_fixture.name`. Where a model
  exists for sample, request, response or provider data, construct it, never a parallel dict.
  Provider request and response bodies are domain data even as expected values.
- Use clearly synthetic data, unique per test or case, unless an exact protocol or catalog literal
  is the contract. Literal case values are fine inside `pytest.mark.parametrize`; elsewhere a
  literal never stands in for a fixture value.
- Test data speaks the domain of the source its suite mirrors, or none: no consumer's table or
  product names in a library's tests, no application nouns in a generic package's tests, no setting
  the application doesn't serve. A third party's vocabulary is its own.
- Root fixtures are the roots of test data: put subordinate identity, form, billing and business
  data on those typed models and read nested values directly; keep variant-only fields on typed
  subclasses, selected through one aggregate creator with a typed selector.
- Test-only helpers: a trivial predicate or formatter one module reads may stay there; one suite's
  goes in its `utils` module; several suites' go in the tests' `utils/` package under a topic
  module. Define helpers at module level with a one-line docstring. Don't write a helper that only
  formats one URL or returns one field.

### Boundary representations

- When a test supplies an external response, request, queue message, file, cache entry or stored
  payload, build it from the canonical fixture or model and encode it as the real consumer receives
  it, with production's explicit serialization options (aliases, omission, enum values, casing,
  nesting, JSON mode), never internal field names or a default dump through a permissive parser.
  Handing model fields straight to the reader proves only in-memory behavior. Repair production
  only when its parsing or emission is actually incomplete, never to add an encoder only tests use.
- For a decision that filters, selects, stops, retries, falls back, merges or persists, trace every
  field and collection condition it reads and extend the owning parameter table with the states
  that change the outcome: matching, contradictory, omitted optional, absent required, one versus
  many. Combine only what the predicates combine. Each row asserts the observable result (early
  completion versus a fallback request), not the decoded intermediate.
- After strengthening one boundary test, fix sibling tests and fixtures that emit the same
  representation with internal names or incomplete states; in-memory model tests stay native.

## Mirror Source Ownership

- Tests, fixtures, helpers and test data live outside every independently built or distributed
  package root, unless that root is the repository. A multi-package repository uses the
  repository-level test surface with explicit runner, lint, type-check, CI and import resolution;
  excluding nested tests from an artifact doesn't make them correctly owned.
- Mirror the source path beneath the classification directory (`unit/core/`, `integration/routes/`);
  the hierarchy must be recognizable in both trees. Tests of utilities and test-only helpers live
  in `utils/`. Migration tests follow the repository's revision-support convention and drop the
  revision or timestamp prefix from their name. Proto round-trip tests go in a `proto/` unit
  folder; code that merely consumes protos is tested beside its owner.
- **`test_` prefixes modules, never directories**: `identity/`, not `test_identity/`. A directory
  of material tests read keeps it (`test_cases/`, or `test_utils/` mirroring a package so named).
- **One source file, one test module, named for it**: `pkg/invoices.py` → `test_invoices.py`,
  `src/invoices.ts` → `invoices.test.ts`, holding tests of every function and class in it. A folder
  named for a source file with a test file per function or class is a finding; fold them in. Check
  mechanically: compare each module's name without its marker to the source file at the mirrored
  path.
- Apply repository guidance first, else the layout that most directly mirrors source; siblings are
  evidence, not authority, and legacy placement or a per-function split is never copied.
- Test-owned structures may follow the testing concern: fixture, factory, case, utility, snapshot
  and harness packages; flows deliberately spanning modules (placed at the nearest shared owner,
  named for the subsystem); and a behavior folder splitting one heavily tested module by
  independently maintained behaviors (a function or class is never one).
- **One test class per file**, created only for a substantial coherent responsibility and named for
  it, without filler or misleading synonyms. Extend the
  owning class and its parameter sets for small cases; merge small classes covering one owner.

## Prefer Parametrized Cases

- When setup, flow and assertions match and only inputs or outcomes differ, extend or convert to
  `pytest.mark.parametrize` with readable IDs (lists or tuples, converted to a set inside the test
  if needed), shared fixture context outside the table. Keep a separate test when setup, control
  flow, assertion or failure meaning differs.
- Range over the production type that declares the values (the enum's members), never a copied list.
- A case table shared by several modules goes in a `test_cases` package at the level its consumers
  span (module per domain, `__init__` re-exports), never a `utils.py`, and is named for its domain.
  A single-module table stays put. An inventory of production symbols under test (endpoint classes,
  models, config files) is not a case and stays in its module.

### Naming Checks

A test name is a short case label, four or five words after `test_`, never over eight (or the
repository's limit); the docstring carries the sentence. Cut in order: articles and connectives,
nouns the module or class already states, then a numeric status code (use `not_found`). Each is a
finding at any length; run and report every check, empty results included:

- first word after `test_` is `a`, `an` or `the` (`def test_(a|an|the)_`);
- more than eight words;
- a numeric HTTP status token;
- a word restating a noun of the enclosing class or module (stemmed).

```python
class TestRedeemCoupon:
    def test_an_expired_coupon_is_refused_by_coupon_redemption(self) -> None: ...  # Bad
    def test_expired(self) -> None:  # Good
        """Test that redeeming past the expiry is refused and leaves the balance alone."""
```

Fixtures and factories:

- Name for the domain role or state provided, never a coined abstraction or `-less` adjective; no
  `test_` prefix marking test support; no role the value lacks (a plain account is not `admin`).
- Siblings of one kind are named by the relation that tells them apart, every member naming its
  side, and ordinals (`first_`, `second_`, … without gaps) number only siblings sharing every
  relation. An ordinal leads what it numbers: `first_depot_second_driver`, `second_depot_driver`.
  No ordinal for a lone fixture or a factory, and never `alternate_`, `other_` or `another_`.
- Adding a sibling renames the family and all consumers in the same change; that is part of the
  change, not incidental cleanup.
- Remove a fixture that returns another's value unchanged; consumers use one name.
- A change that adds, renames or removes a fixture lists the affected fixture packages' families
  and flags every violation above, fixing every row.
- Several results in one test are named for their role (`invited_member_response`), never
  `response_a` or `result_1`.
- A model-building helper in `utils/` or `fixtures/` is `create_<shape>`, one name per shape across
  suites. Other helpers are named for the domain act, not the transport or how the value was made
  (`post_order`, `send_`, `fetch_`, `stored_customer`); siblings differing in what they return are
  named for it (`request_order_creation` returns the response, `create_order` the parsed result).
  The sibling suite's existing word wins.

## Place Construction Outside Tests

- **No builder or fixture is defined in a test module**, even for its first caller; test modules
  compose fixtures, exercise and assert. Move a fixture to the suite's fixture package, keeping an
  autouse fixture's reach with `pytestmark = pytest.mark.usefixtures(...)`. Only a fixture nested in
  one test class may stay.
- Pydantic and SQLAlchemy data use Polyfactory: a concrete `ModelFactory` or `SQLAlchemyFactory`
  setting `__model__`, deterministic realistic defaults, real nested relationships, called as
  `.build(**overrides)` (`SQLAlchemyFactory` builds non-persisted rows). These classes live in the
  shared test-utilities package, never under `tests/`. Let the factory generate incidental values
  and cross-field constraints without a replacement `build()`. Never wrap a factory in a fixture
  just to inject it, and use the concrete type, not a parallel `Protocol`. Inject application model
  types into shared machinery only to keep dependency direction.
- Before adding or moving factory machinery, find and extend the shared factory owner and complete
  any ownership move; check construction functions and nested builders too, each consolidated or
  kept for a demonstrated lifecycle, I/O, registration or scenario need. A single-suite consumer is
  no exception; scenario-specific values belong in suite fixtures.
- Persisted flows, filesystem materialization, dependency lifecycles and multi-object scenarios
  use a domain-named factory fixture returning a keyword-only inner builder (`_build` or named for
  its action, never `factory`) that takes typed models and explicit paths.
- Factories build aggregates, complete boundary models, persisted roots or scenarios; a leaf value,
  relationship row or payload fragment is built through its root. Names are domain-qualified
  (`create_order`), never `record_factory`, numbered, `persisted_*` or `*_orm_factory`; inputs are
  typed models, not positional ID scalars or nested override dicts.
- Prefer a ready function-scoped fixture named for a role when each test needs one standard
  instance (a real ORM instance for ORM-heavy tests); add a callable creation fixture only for
  independently configured instances.
- Reusable fixtures live in a suite's `fixtures/` package of topic modules that `conftest.py`
  registers; `conftest.py` keeps lifecycle wiring (session, event loop, autouse environment,
  plugins) at shared boundaries. Name shared modules for their domain, not `models.py`,
  `helpers.py` or `utils.py` catch-alls.
- Never declare a reusable request, response, payload or fixture model in a test module or wiring,
  or duplicate one across files; use the production model, else declare it once in the shared
  owner. A test-only `BaseModel` is the fallback; `SimpleNamespace` never is.
- Repeated configuration overrides get one fixture helper, not `monkeypatch.setattr(...)` per test.
- HTTP tests build payloads from the application's request models with native serialization
  (`model_dump(mode="json")`), never an inline dict to `json=`; no forwarding helper for repeated
  identical options. Use enum members, derive invalid payloads by mutating a valid one, and
  serialize mocked responses from response models.

### Factory Contents

First inventory every provider (class attribute, `Use(...)`, `PostGenerated(...)` or field-named
classmethod) on every factory in the module: factory, base, provider, body (one expression, or
`multi`). Then report rows for four checks; an equal row is a finding, with no exceptions:

1. **Restated override**: a subclass classmethod whose body equals the base's (inside an inherited
   classmethod `cls` is already the subclass). Delete it.
2. **Restated default**: on a `__use_defaults__` factory, a provider equal to the model's declared
   default (follow the import into dependencies). Delete it.
3. **Repeated provider**: a name on sibling factories whose one-expression bodies are equal once
   the faker, locale and constants are blanked. Find them by searching four-space-indented `def `
   and assignments, attributed to their class. Merge into one module-level generator bound with
   `Use`; a differing locale is the shape, not a reason.
4. **Constant behind `Use`**: `Use(SomeEnum, SomeEnum.MEMBER)` becomes a plain class attribute.
