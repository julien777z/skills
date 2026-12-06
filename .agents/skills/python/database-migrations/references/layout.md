# Migration Code And Test Layout

Read when placing migration support code, backfill logic, temporary tables or migration tests.
Resolve each package below through the project's own layout.

## Support packages

- **Shared migration runtime package**: the Alembic runtime and helpers with several migration-set
  consumers, plus the shared tooling (runner, graph helpers, drift comparison, file validation)
  that CI and tests build on. Its chain-owner module owns what addresses a chain: its target, the
  database URL it reads, and whether that database carries this code's revisions.
- **Schema-independent migration library**: maintained by the project's owner (never the
  third-party framework). It holds mechanics that know no schema: paging, measured progress,
  resumable checkpoints, async code inside a revision. A project without one keeps them in its
  shared backfill runtime package. Never promote one-off revision behavior into either.
- **Shared backfill runtime package**: reusable backfill and rollback mechanics for the project's
  schema, grouped by engine where behavior is engine-specific; the revision supplies historical
  formats and conversions.
- **Revision-owned backfill package**: behaviorally immutable code for one handwritten migration
  set, including adapters only that backfill uses. Keep it while any deployed database may replay
  the revision. `versions/` files stay the Alembic entrypoints and call into it when the logic is
  substantial.
- **A revision owns the data contracts it replays**: the shapes, validation, serialization and
  conversion it relies on live in revision-owned code, through shared helpers too, so a live model
  change cannot alter a replay. Alembic still reads current metadata for schema comparison.
- A rebaseline deletes revision-owned code with its revisions, but moves uncalled generic paging,
  progress and checkpoint mechanics to the migration library (or shared backfill runtime) instead
  of deleting them. A helper written for one revision goes with it.
- Backfill code goes under the application package only with a non-test application consumer;
  otherwise it belongs in the revision-owned backfill package.

## Backfill registration and jobs

- Inline preparation and finalization revision IDs in backfill registration fields beside the
  operation they configure, even when both name the same revision; keep Alembic's module-level
  revision metadata in the file.
- A revision that enqueues background jobs declares their payload shape, initial status and
  handler compatibility in the project's job-migration contract, and tests the persisted payload
  against the real job registry. When the revision enqueues jobs before the release's worker
  activates, keep them unclaimable by the previous worker and verify activation through the real
  persistence boundary.

## Temporary backfill tables

- A migration-owned table that ORM metadata must see goes in the application's temporary backfill
  table package. Its `__init__` exports one metadata registry that the normal table package imports
  for drift detection, without exporting the models as application tables.
- Services, routes and libraries never import or query these models. A table that becomes runtime
  behavior moves to its permanent domain package as an explicit lifecycle change; never let one
  become an implicit permanent dependency.
- Keep the table and its registration until its rollback or recovery duty ends; its cleanup
  migration and metadata removal land together.

## Migration tests

- A revision-specific helper is named for the migration file minus its revision hash and
  underscore; its test module is `test_<migration_name>.py`:
  `<revision_id>_<migration_name>.py` → `<revision fixture package>/<migration_name>.py` and
  `test_<migration_name>.py`.
- Scenarios use typed fixtures for every identity, reusing the suite's canonical user, organization
  and related-record fixtures, never ad hoc UUIDs or synthetic rows. A related identifier the
  fixtures don't model gets a typed fixture at the nearest shared test boundary, promoted to the
  shared test utilities only when several surfaces reuse it. Arbitrary values for unknown
  historical tables come from generated whole-schema population.
- Helpers written for one revision live in the revision-specific fixture package, in a topic module
  deletable whole, so a rebaseline is a deletion rather than an audit. That package sits at the
  migration-test root beside the suites and shared fixtures that read it; one only a single suite
  imports belongs inside that suite.
- The survivorship registry holds registries only; verifiers, population factories and fixtures
  for one revision are imported from the revision-specific package, never defined inline.
- The durable migration-test helper package holds only helpers that outlive every revision. A
  helper that names a table or spells columns in raw SQL is pinned to one revision's schema and
  belongs in the revision-specific package however many modules import it; one that only drives
  the engine (suspending foreign keys, reading a session setting) stays durable. Promote by schema
  independence, never by import count.
- Test a shared-runtime module at the migration-test root, with no package mirroring the runtime
  package.

## Forked chain

`Expected exactly one head revision, found 2`, or "graph is not linear", means a revision landed on
the default branch with the same parent as yours.

1. Find the default branch's actual head: the revision file no other file names as
   `down_revision`.
2. Set your unlocked revision's `down_revision` to it and update the `Revises:` docstring line. A
   locked revision keeps its parent; join the heads with a merge revision instead.

Check for revisions landed on the default branch before opening a pull request and re-check every
`down_revision` after each base update. Keep one open migration pull request per service, or chain
them explicitly.

## CI failures

| Check | Usual cause |
| --- | --- |
| Migration replay | Forked graph, an `upgrade()` runtime error, or a model change without a migration; the output names the chain and missing operations |
| Revision generation | Invalid generated revision or a non-linear chain |
| Release submission for a domain | The release deployment could not be created |
| Release deployment `queued` | No runner polls that domain, or an earlier release is still migrating |
| Release deployment `failure` | Invalid pending chain, two revisions sharing a `down_revision`, or the guard refused activation |
