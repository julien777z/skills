---
name: database-migrations
description: "Apply before changing persisted database schema or stored representations, including how values are normalized or canonicalized before they are stored, in a pre-production product as in a released one, and including repositories without a migration runner and startup schema reconciliation. Use versioned Alembic revisions, never ad hoc runtime migrations. Guide authoring, rebasing, and troubleshooting the canonical chain, and design and validate online migration rollouts and recovery."
short_description: 'Guide for authoring, rebasing, and troubleshooting Alembic database migrations, including how to avoid and fix branched migration graphs.'
user-invocable: false
---

# Database Migrations

Read the repository's migration layouts, runner commands, CI jobs, and fixture ownership from its migration tooling, CI workflows and test fixtures, and the rules its project guidance sets, before applying this policy. Resolve every role below through it; do not invent local paths.

## Dependencies
- `pre-production`
- `scope-of-change`

## Data Scope

Read and apply `pre-production`'s **Product State** before selecting migration mechanisms, including
on direct invocation. Reuse an already-established affected-data scope without restarting its
migration workflow.

- When affected data is explicitly nonexistent or disposable, implement and validate the target
  schema without inventing a preservation backfill, recovery store, or legacy reader. Disposability
  decides what a revision must keep, never whether one exists: a change to what deployed databases
  hold, a reset of stale stored values included, is a revision in the chain, so every environment
  receives it the same way when it deploys. It may clear or drop disposable values under its
  destructive-operation declarations. Never hand it to a one-time script, a statement run by hand,
  or a reset an operator performs per environment. Keep the configured replay tests. Rebuilding a
  local stack's database is not such a change. A value a new requirement needs that disposable
  rows lack is still backfilled as `pre-production`'s **Retained Data** says, and only a row that
  section deletes is dropped.
- When affected values must survive, apply the retained-data requirements below.

## Structure

Schema and stored-data evolution belongs to the canonical versioned migration chain, never to
application startup, ordinary reads or writes, or a helper that inspects a database and conditionally
changes its shape or rewrites legacy values. An existing reconciler is the same defect, not an
exception: remove it and establish the revision chain when none exists. A runtime version check may
require operators to migrate; it must not infer a revision from inspected objects, stamp a baseline,
or silently accept an unversioned database. Adopting a chain for an existing database requires an
explicit operational baseline procedure that verifies the known starting schema before recording
its revision.

Migrations live under the project's revision directory. Each service has one canonical migration
chain shared by every configured deployment domain.

Every chain is **replayable from an empty database**: its root revision (the project's
initial-schema revision name pattern) creates the service schema and all objects, and
`alembic upgrade head` on an empty database must always succeed. The project's migration replay
check runs on every pull request and verifies that the resulting schema matches current SQLAlchemy
metadata.

Generated replay rows test the declared migration behavior; they do not expand **Data Scope** into
a retention obligation for deployed data. Every chain is also replayed **populated**: the project's populated replay check fills every table with generated rows before each revision and compares an exact per-row census before and after each step. Every stored value of every row must survive byte-identical unless the revision's entry in the project's survivorship policy registry declares the change and verifies it per row. A revision that loses or corrupts any row's data without a declaration fails that check. The project's destructive-operation check additionally scans each revision's `upgrade()` for destructive operations (drops, type changes, UPDATE/DELETE statements, unclassifiable SQL) and requires each one to carry an exact acknowledgment in the same policy registry — missing and stale acknowledgments both fail.

Shared tooling lives in the project's shared migration package (runner, revision-graph helpers, drift comparison, file validation); the project's migration CI entry point and the test suite both build on it.

## Authoring Rules

- **Autogenerate is the default for a schema change**: the project's revision-generation tooling,
  which its project guidance or CI names, generates the revision.
  It creates a chain's revision only when the pull request has no unlocked revision on that chain.
  When it has one, the change goes into that file, generated and moved in or written by hand, under
  **Applied Is What Makes History** below; a schema change never opens a second revision.
- Review handwritten and generated revision docstrings under the shared Python formatting rule's
  **Formatting and Documentation** migration-revision exception before accepting the revision.
- **A column rename is always hand-written.** Autogenerate compares two schema snapshots, in which a
  rename is indistinguishable from a drop plus an add, so it renders every rename as `drop_column` +
  `add_column` and discards the column's data. Write `op.alter_column(table, old_name,
  new_column_name=new_name)`, which moves the values with the column, and mirror it in `downgrade()`.
  The project's revision-generation tooling refuses to emit the drop-plus-add shape, so this fails
  at generation rather than in production.
- **Revisions use the project's shared revision utilities, never the raw operation a utility
  covers.** Tables, the standard entity columns, enums and backfills go through the utilities the
  project's revision contract names, so two revisions never spell one operation two ways, and the
  project's structure check is what refuses the raw forms. A generated revision is emitted through
  those utilities or rewritten onto them before it is accepted. Where the project has no utility
  for one of those operations, or no check that refuses its raw form, the change whose revision
  needs the operation adds both before the revision uses it. A revision an environment has applied
  is converted only by the refactor **Applied Is What Makes History** allows. A utility an applied
  revision calls is frozen: a changed convention is a new versioned utility, never an edit to that
  one, since the edit would change what those revisions did.
- Handwritten backfill and schema-repair migrations keep their Alembic entrypoints in `versions/`
  and place substantial revision-specific logic in the project's revision-owned backfill package.
- Generic backfill and rollback mechanics that know no project's schema, such as paging, measured
  progress, resumable checkpoints and running asynchronous code inside a revision, belong to the
  schema-independent migration library **Migration Support Packages** defines. Do not promote
  one-off migration behavior into that library or the project's shared backfill runtime package.
- **Data work is registered inside the revision that owns it**, the pull request's one unlocked
  revision on that chain under **Applied Is What Makes History**, through the mechanism the
  project provides for running data work inside a revision, where it has one. An operation that
  mechanism spreads over several revisions is never a route to a second unlocked revision on one
  chain.
- Revision IDs must be real hex strings, not placeholder values like `a1b2c3d4e5f6`.
- **Inline revision IDs in backfill registration fields.** Keep the preparation and finalization
  IDs beside the operation they configure, even when both fields name the same revision. Keep
  Alembic’s required module-level revision metadata in the revision file.
- A revision-specific helper under the project's revision-specific fixture package uses the migration filename with
  its leading revision hash and underscore removed. Its test module uses the same name prefixed
  with `test_`: `<revision_id>_<migration_name>.py` pairs with
  `<revision fixture package>/<migration_name>.py` and `test_<migration_name>.py`.
- **Migration scenarios use typed fixtures for every identity.** Reuse the suite's canonical user,
  organization, and related-record fixtures instead of creating ad hoc UUIDs or synthetic rows.
  When a scenario needs a related identifier the fixtures do not model, add a typed fixture at the
  nearest shared test boundary; promote it to the project's shared test-utility owner only when multiple test
  surfaces can reuse it. Generated whole-schema population remains the sole owner of arbitrary
  values needed to exercise unknown historical tables.
- **A destructive upgrade operation requires a policy entry.** Any `drop_column`, `drop_table`,
  `drop_constraint`, column type change, UPDATE/DELETE statement, or SQL the audit cannot prove
  read-only must be acknowledged in the project's survivorship policy registry with its exact
  kind, table, target, and statement digest. Rewrites and backfills additionally declare a per-row
  verifier there, and data-reading migrations get a `prepare` hook that arranges the generated
  population into the eligible, ineligible, and boundary cases the migration must handle.
- **A migration that enqueues background jobs declares their execution contract.** Use the project's job-migration contract and validation registry to specify payload shape, initial status, and handler compatibility. Test the persisted payload against the real job registry. If the migration enqueues jobs before the release's worker activates, keep them unclaimable by the previous worker and verify activation through the real persistence boundary.

## What A Change Owes The Rows It Breaks

- **A migration converts retained values a change would otherwise strand.** When a change leaves
  them unreadable or invalid under the new contract — a retyped column, a re-keyed encryption
  context, a reshaped payload — those values are part of the change, and the revision carries them
  across. **Data Scope** decides whether this obligation applies before the mechanisms below do.
- For retained values, reach for these in order, and take the first that reaches the new shape:
  1. **A cast**, where the stored values are already valid in the new type — `postgresql_using` retypes
     the column and keeps every row.
  2. **A conversion**, where they are not: read each value, transform it, write it back. This is the
     case a re-encryption, a re-encoding, or a unit change falls into, and it is ordinary work rather
     than a reason to reach further down this list.
  3. **Removal**, only where neither reaches the new shape and the rows block their own `ALTER` — a
     column whose stored values are not valid members of the type it is becoming. Clearing that table
     is then a precondition of the schema step rather than cleanup after it, and the policy entry
     **Authoring Rules** requires above is what states publicly what it destroys.
- That last step is narrow. It covers only the table the altered column belongs to; it never licenses
  deleting rows to spare a read path from a shape it should reject, or to tidy records a change merely
  made uninteresting. Say in the pull request that it removes rows.
- A conversion that needs a live external service — a key service to re-encrypt through, an API to
  re-resolve against — is still a migration. Say in the pull request what it needs and what happens to
  a row it cannot convert; never let it silently skip one.
- **An acknowledgment documents destruction; it does not waive retained-data protection.** Before
  discarding a retained value, either carry it into the new shape or retain enough exact recovery
  material for `downgrade()` to restore it. A revision with neither a backfill nor a tested
  restoration path does not pass finalization when **Data Scope** requires those values to survive.

## Stored-Format Transitions

Apply this section when a revision transforms values retained under **Data Scope**. A schema-only
change still tests its schema upgrade and downgrade; generated rows do not require a value-preserving
format transition or recovery mechanism for data explicitly declared disposable or nonexistent.

- A migration reads the representation stored by the revision immediately before it, not the ORM or
  decoder as they exist after the application change. Prepare tests with raw pre-revision values so an
  expected old format cannot reach a new decoder and abort the upgrade.
- Test the transition in both directions: upgrade real old-format values into the new representation,
  verify their domain value under the new reader, downgrade real new-format values, and verify the old
  reader sees the original domain value again. Compare stored bytes too when the operation promises to
  move rather than rewrite them.
- When a migration can commit in batches, call an external service, resume after failure, or encounter
  legitimately mixed storage, recognize both representations explicitly. Treat an already-converted
  row as complete and transform only the old representation; test mixed rows and retrying the operation.
- An encryption change carries every decrypt capability needed for the old ciphertext through the
  rewrite and verifies ciphertext written for the new backend or key. Do not switch configuration first
  and then assume the new backend can decode the value being replaced. Downgrade either restores the
  original ciphertext or re-encrypts the same plaintext for the old reader with a tested key path.
- Never classify a row as malformed merely because it has the format the migration exists to replace.
  An unconvertible row fails the revision with its sensitive value omitted from logs; it is never
  silently skipped, nulled, or deleted.

## Applied Is What Makes History

- The database behavior of a revision any environment has run is history. Its schema result, stored-data
  transformation, upgrade and downgrade outcome, ordering, transaction boundaries, retry behavior, and
  failure behavior stay unchanged. A behavior-preserving refactor may edit its implementation only when
  focused migration tests prove those outcomes equivalent. A correction or intended behavior change is
  a **new** migration on top. Revisions the project's generation tooling writes follow the same rule.
- **A revision no environment has applied yet is not history — edit it in place.** There is no replay
  to preserve, so correct the revision itself rather than layering a second one on top to undo it.
  This holds whatever the mistake is: a destructive body, a wrong constraint name, a missing index. Say
  in the pull request that you edited it.
- **A pull request holds one unlocked revision per chain.** Every schema or stored-data change the
  pull request makes to that chain's database goes into that revision, whatever its size or concern,
  with its backfill steps inside it in dependency order and its survivorship and
  destructive-operation entries merged into that revision's own. A pull request found carrying
  several unlocked revisions on one chain folds them into one before anything else. A base update
  that adds revisions to a chain re-parents the branch's unlocked revisions onto the new head, so
  the chain stays linear. A locked revision is never re-parented, since an environment that applied
  it already records it in `alembic_version` and would never run the revisions inserted below it:
  the new revision on top is an Alembic merge revision whose down revisions are the locked head and
  the base's head, so every environment reaches the base's revisions. A revision the pull request
  adds is unapplied unless it carries the lock marker or the owner reports a deploy of a commit
  that contains it. A reported deploy makes the revision
  applied as it stood at that commit: it gets the lock marker before any other work on the branch,
  later changes go into a new revision, and no push hold starts, since the deploy has already run.
- **A locked revision is one whose first line is the lock marker.** The owner locks a branch's
  revisions before deploying it. Locking adds this line as the first line of the file and changes
  nothing else in it:

  ```python
  # Locked: an environment may have applied this revision. Put later changes in a new revision.
  ```

  The marker is this skill's one departure from the shared Python formatting rule's **Formatting
  and Documentation**, which otherwise admits no comment at the top of a file.

  A lock the owner places is a push hold and nothing more. Until the owner unlocks, no change to a
  locked revision is pushed, no new revision is pushed, and no source change that depends on either
  is pushed. That work is committed on a local branch off the pushed head and never pushed, so no
  push of the pull request's branch carries it, while work that touches no revision keeps pushing
  from that branch as usual; the hold's record names the local branch and its head. Once the owner
  unlocks, that branch is rebased onto the pull request's branch, validated as this skill says, and
  pushed. A locked revision keeps its identity, its parent and its database behavior, so only a
  refactor **Applied Is What Makes History** allows touches it; every database change goes into the
  one new revision on top, which work that needs it adds without asking.
  Unlocking ends the hold and leaves the marker, and later database changes keep going into that
  new revision.
- For a revision the pull request did not add, establish "not applied yet" from the real
  `alembic_version` row in every existing environment that may have applied it; the lock marker or
  the owner's report of a deploy settles it for the pull request's own. An explicit user statement
  or repository fact that no such environment exists establishes that scope without inventing a
  database to query. Data being disposable alone does not establish that a revision is unapplied;
  that fact decides editing rather than adding.
- Once any environment has applied it, a later revision is the only route, and for a destructive body
  it is not a repair: that database lost the values and will never re-run the corrected body, a fresh
  one keeps them, and both land on an identical schema — so drift detection stays silent about the
  divergence. Recovering the data is an operational restore at that point, not a migration.

## Validation

- **Preflight a handwritten migration before the full target.** Review its version entrypoint,
  backfill, survivorship policy, and revision scenario as one change. Then run
  the project's migration preflight command.
  This reports every stale or missing destructive-operation acknowledgment and every populated-row
  preservation failure together. Fix the complete preflight result and rerun it before starting the
  full target; do not use a full migration replay to discover those policy and verifier errors one at
  a time.
- Run the project's full migration validation command before pushing. It replays every chain from an empty
  database and compares the result against the current SQLAlchemy metadata, so a model change without a
  migration, a branched graph, or a broken `upgrade()` body all fail locally.
- **Owned database changes keep the service available through rollout and recovery.** Migration
  validation covers startup and affected operations for each component version on the schema it
  actually encounters at each stage, including while a contract migration is deferred. Final-schema
  replay alone misses failures at these stages. Every row a running version reads is valid for it
  at every moment of the rollout. A value derivable from what is stored is derived where it is
  read, as `pre-production`'s **Retained Data** says, so the previous version's writes already suit
  the new code and the release needs no hold. A conversion that cannot be derived finishes inside
  the release switch's bounded hold, where incoming requests wait and none is refused: the previous
  version drains, a final pass converts the rows it wrote while the conversion ran, and the new code
  then serves; a hold that reaches its bound cancels the switch cleanly, and the previous version
  serves the waiting requests. A design that still needs a refused request, a gap or a second
  release is changed, as `scope-of-change`'s **Repair the design that causes the defect, never
  work around it** says.
- **A rollback test must target its own revision, not `"-1"`.** Relative downgrades are resolved
  against the current head, so any later migration silently redirects them at the wrong revision.
  Resolve the revision under test from the migration graph instead.

## Migration Support Packages

- The project's shared migration runtime package contains the Alembic runtime and helpers with multiple migration-set
  consumers. Its chain-owner module owns everything a chain is addressed by: its target, the database
  URL it reads, and whether that database carries the revisions this code does.
- The schema-independent migration library is a library the project's owner maintains and the
  project consumes, never the third-party migration framework; it owns the migration mechanics
  that know no project's schema. A project that consumes none keeps those mechanics in its shared
  backfill runtime package.
- The project's shared backfill runtime package contains reusable backfill and rollback mechanics for
  the project's schema, grouped by database engine where their behavior is engine-specific. When
  those mechanics need a historical format or conversion, the revision supplies it.
- **A rebaseline deletes revision-owned code with its revisions, never the shared procedure.**
  Paging, progress, checkpoint and similar mechanics that name no table or revision are the
  procedure the next data migration runs on, so a rebaseline that leaves one without a caller moves
  it to the schema-independent migration library, or where the project consumes none to its
  shared backfill runtime package, rather than deleting it. The shared Python boundaries rule's
  deletion of code with no consumer still takes the helper written for one revision, which goes
  with that revision.
- The project's revision-owned backfill package contains behaviorally immutable implementation code owned
  by one logical handwritten migration set, including provider and database adapters used only by
  that backfill. Keep it for as long as any deployed database may replay that revision.
- **A revision owns the data contracts it replays.** Keep the shapes it reads and writes and the
  validation, serialization, and conversion behavior it relies on in revision-owned code. Use
  those historical definitions throughout the revision's dependency chain, including through shared
  helpers, so changing a live service model cannot change a replay. Generic migration mechanics
  stay shared. Alembic reads current application metadata for schema comparison.
- Revision files under `versions/` remain the Alembic entrypoints and call the owning backfill
  package when the migration is too substantial to keep inline.

### Where A Revision's Test Scaffolding Lives

- **Test helpers written for one revision are disposable, and their location must say so.** A prepare
  or verify hook that exists to exercise a single migration dies the moment that revision is
  rebaselined away, so it lives under the project's revision-specific fixture package in a topic module that can be
  deleted whole, not in the module holding the registries.
- The revision-specific fixture package sits at the migration-test root, beside every suite and
  shared fixture module that reads it, rather than inside any one suite's package. A package only
  one suite may import belongs inside that suite.
- The project's survivorship policy registry holds only the registries mapping a revision to its
  expectations. Anything it points at that is specific to one revision — a row-transform verifier, a
  population value factory, a fixture arranging the rows a migration will rewrite — is imported from
  the revision-specific fixture package, never defined inline.
- A rebaseline that drops the migration history is an ordinary possibility here rather than a remote
  one. Keeping the disposable half separable is what makes that a deletion instead of an audit.
- **The project's durable migration-test helper package is for helpers that outlive every revision, and the test is whether a
  helper names a table.** A helper spelling out columns in raw SQL is pinned to the schema as it stood
  at one revision: the next rename falsifies it and a rebaseline deletes the migration it was written
  for, so it belongs in the revision-specific fixture package however many modules import it. A helper that only drives the
  database engine — suspending foreign-key enforcement, reading a session setting — knows no schema
  and stays.
- **A module under the project's shared migration runtime package is tested at the migration-test
  root**, following the project's declared test layout and package boundaries; the tests keep no
  package that mirrors the runtime package.
- Reach for the durable helper package because a helper is schema-independent, never because a
  second test wanted it. Two revisions needing the same seeding is ordinary, and it makes that seeder
  shared, not durable; promoting it on import count is what leaves the durable package holding the
  very rows a rebaseline is supposed to take with it.

### Temporary Backfill Tables

- Put a temporary, migration-owned table that must remain visible to ORM metadata under the owning
  application's declared temporary backfill table package.
- That package's `__init__` module exports one metadata registry. The normal table package
  imports that registry so drift detection sees every temporary table, but it must not export the
  individual table models as application tables.
- Application services, routes, and libraries must not import or query backfill table models. If a
  table becomes part of runtime behavior, move it to its permanent domain package and treat that as
  an explicit lifecycle change.
- Before placing backfill-related code under the application package, identify at least one non-test
  application consumer. Code used only by a migration or backfill belongs in
  the project's revision-owned backfill package.
- Keep a temporary table and its metadata registration until the rollback or recovery obligation it
  supports has ended. Its cleanup migration and removal from ORM metadata land together.
- Do not let a temporary backfill table become an implicit permanent application dependency.

## The Branched Migration Graph Problem

### What it is

Each service's canonical migration chain must be **strictly linear** — one head, one tail, no
forks — apart from the merge revision that joins a locked revision to a moved base, as **Applied Is
What Makes History** says. Migration-chain validation fails with:

> `Expected exactly one head revision, found 2: [...]`

or

> `Local migration graph for <service> is not linear. Manual edits are required.`

### How it happens

1. Your branch is created when the latest migration is revision `X`.
2. You add a migration with `down_revision = "X"`.
3. Meanwhile, another migration `Y` (also with `down_revision = "X"`) is merged to the default branch.
4. Now two revisions share the same parent — a fork.

### How to fix it

1. Identify the actual latest revision on the default branch:
   Inspect the project's revision directory.
   Find which file has no other file pointing to it as `down_revision` — that is the current head.

2. Update your unlocked revision's `down_revision` to that head:
   ```python
   down_revision: str | None = "<actual-head-on-default-branch>"
   ```
   A locked revision keeps its parent; the new revision on top joins the two heads as **Applied Is
   What Makes History** says.

3. Also update the `Revises:` comment in the docstring to match.

### How to prevent it

- **Before opening a PR**, check whether any new migrations have landed on the default branch in the same environment/service since your branch point.
- **After rebasing onto or merging the default branch**, re-check `down_revision` in every migration file on your branch.
- When multiple PRs touch migrations simultaneously, coordinate to ensure only one is open at a
  time per service, or chain them explicitly.

## Checklist When Adding a Handwritten Migration

- [ ] `down_revision` points to the service's **actual current head**
- [ ] Revision ID is a real unique hex string (not a placeholder)
- [ ] `Revises:` docstring comment matches `down_revision`
- [ ] Every deployment domain consumes the same canonical revision file
- [ ] Shared and operation-specific helpers use their correct package
- [ ] Migration-only provider and database adapters live in the project's revision-owned backfill package
- [ ] Temporary support tables live in the temporary backfill table package, appear in its metadata
      registry, and have no application consumers
- [ ] A temporary table's cleanup migration removes its ORM metadata registration in the same change
- [ ] `downgrade()` reverses every `upgrade()` step in the correct order (indexes before columns)
- [ ] Corrections to auto-generated revisions follow **Applied Is What Makes History**
- [ ] Destructive operations, rewrites, and backfills are declared in
      the project's survivorship policy registry with per-row verifiers and exact acknowledgments
- [ ] Every inserted background job has the declared migration contract; a job enqueued before the release's worker activates stays unclaimable by the previous worker
- [ ] Data scope is established; every discarded retained value is converted or recoverable through a tested downgrade path
- [ ] Retained stored-format changes test old-to-new upgrade and new-to-old downgrade with raw stored values
- [ ] Resumable or mixed-format rewrites recognize already-converted rows and pass retry coverage
- [ ] The configured migration suite passes — the chain must replay from an empty database,
      verify its declared populated-row policy, and downgrade cleanly at every revision. The
      release sequence meets the rollout and recovery requirements under **Validation**.

## Debugging CI Failures

| CI check | Likely cause |
|---|---|
| The migration replay test job | Branched graph, a runtime error in an `upgrade()` body, or model changes without a matching migration — the failure output names the service chain and shows the missing operations |
| The revision-generation workflow | A generated revision is invalid or the chain is no longer linear |
| The release-submission job for a deployment domain | The release deployment could not be created for that domain |
| A release deployment stuck at `queued` | No runner is polling that domain, or an earlier release is still migrating |
| A release deployment reporting `failure` | A pending chain is invalid, two revisions share the same `down_revision`, or the guard refused the activation |

Read each job's name from the project's CI workflows. Run the suite locally with the project's full
migration validation command; it replays every chain against the local database services the
project's stack runs, so failures reproduce without touching staging.

When a branched-graph error appears ("Expected exactly one head revision"), follow the **How to fix it** steps above.
