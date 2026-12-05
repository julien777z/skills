---
name: database-migrations
description: "Apply before changing persisted database schema or stored representations, including how values are normalized or canonicalized before they are stored, in a pre-production product as in a released one, and in repositories without a migration runner or with startup schema reconciliation. Versioned Alembic revisions only, never ad hoc runtime migrations. Covers authoring, rebasing and fixing the chain, retained-data conversion, locked revisions, and online rollout and recovery."
short_description: 'Author, rebase and validate Alembic migrations, convert retained data, and keep rollouts online.'
user-invocable: false
---

# Database Migrations

Every change to what a deployed database holds goes through one versioned, replayable, linear
Alembic chain per service, keeps the data it must keep, and keeps the service up while it rolls out.
Resolve every role below through the repository's migration tooling, CI jobs, fixtures and
project guidance; never invent paths.
[references/layout.md](references/layout.md) holds where support code, backfills, temporary tables
and migration tests live, backfill registration, job-enqueuing revisions, fixing a forked chain,
and CI failure causes.

## Data scope

`pre-production` decides whether the affected data must survive; reuse a scope already settled.

- Disposable or nonexistent data needs no preservation backfill, recovery store or legacy reader.
  Disposability decides what a revision keeps, never whether one exists: every change to deployed
  databases, a reset of stale values included, is a chain revision, never a one-time script,
  hand-run statement or per-environment reset (rebuilding a local stack is not such a change). Keep
  the replay tests. A value a new requirement needs that disposable rows lack is still backfilled.
- Values that must survive: **Retained data** applies.

## Structure

- Schema and stored data evolve only through the chain, never at startup, in ordinary reads or
  writes, or in a helper that inspects the database and conditionally reshapes it or rewrites
  legacy values. An existing reconciler is the same defect: remove it and create the chain.
- A runtime version check may tell operators to migrate; it never infers a revision from inspected
  objects, stamps a baseline or accepts an unversioned database. Adopting a chain for an existing
  database needs an explicit operational baseline that verifies the known starting schema first.
- One canonical chain per service, under the project's revision directory, consumed by every
  deployment domain. The root revision creates the whole schema, so `alembic upgrade head` on an
  empty database always succeeds; the replay check on every pull request compares the result with
  the SQLAlchemy metadata.
- Populated replay fills every table before each revision and compares an exact per-row census:
  every stored value survives byte-identical unless the revision's survivorship-registry entry
  declares the change and verifies it per row. Generated rows test declared behavior; they create
  no retention duty for deployed data.
- The destructive-operation check scans each `upgrade()`: every `drop_column`, `drop_table`,
  `drop_constraint`, type change, UPDATE/DELETE or SQL not provably read-only needs an exact
  registry acknowledgment (kind, table, target, statement digest). Missing and stale ones fail.
  Rewrites and backfills also declare a per-row verifier; data-reading revisions get a `prepare`
  hook arranging eligible, ineligible and boundary rows.

## Authoring

- **One unlocked revision per chain per pull request.** Generate it with the project's
  revision-generation tooling; every later schema or data change on that chain goes into it
  (backfills in dependency order, registry entries merged), never a second revision, whatever a
  backfill mechanism prefers. Fold several unlocked revisions on one chain first.
- **A column rename is hand-written**: `op.alter_column(table, old, new_column_name=new)`, mirrored
  in `downgrade()`. Autogenerate sees a rename as drop plus add and destroys the data.
- Tables, standard entity columns, enums and backfills use the project's shared revision
  utilities, never the raw operation a utility covers; rewrite generated revisions onto them.
  Where a utility or the check refusing the raw form is missing, add both before the revision uses
  the operation. A utility an applied revision calls is frozen: a new convention is a new versioned
  utility.
- Real hex revision IDs, never placeholders like `a1b2c3d4e5f6`.
- `downgrade()` reverses every `upgrade()` step in the right order (indexes before columns).
- Docstrings follow the Python formatting rule's migration-revision exception. Backfill
  registration and job-enqueuing revisions follow the reference.

## Retained data

- A revision converts retained values its change would strand (retyped column, re-keyed
  encryption, reshaped payload). Take the first that works: a cast (`postgresql_using`); else a
  read-transform-write conversion, which is ordinary work; else removal, only where rows invalid
  for the new type block their own `ALTER`, only on that column's table, and said in the pull
  request. Never delete rows to spare a read path or tidy records.
- A conversion needing a live external service is still a migration; the pull request says what it
  needs and what happens to a row it cannot convert.
- An acknowledgment documents destruction; it does not permit it. Before discarding a retained
  value, carry it into the new shape or keep exact recovery material for `downgrade()`. Without a
  backfill or a tested restoration path, the revision fails finalization.
- Read the representation the previous revision stored, never the post-change ORM or decoder, and
  prepare tests with raw pre-revision values.
- Test both directions: upgrade real old values and check the domain value under the new reader;
  downgrade new values and check the old reader; compare bytes when values are moved, not
  rewritten.
- A batched, resumable, external-service or mixed-storage migration recognizes both
  representations, treats converted rows as done, transforms only old ones, and is tested on mixed
  rows and on retry.
- Encryption: carry every decrypt capability for the old ciphertext through the rewrite and verify
  ciphertext written for the new key; never switch configuration first. Downgrade restores the
  original ciphertext or re-encrypts the same plaintext for the old reader through a tested key
  path.
- A row is never malformed merely for having the format being replaced. An unconvertible row
  fails the revision, with its sensitive value left out of logs; never skip, null or delete it.

## Applied revisions and locks

- **An applied revision is history.** Its schema result, data transformation, up/down outcome,
  ordering, transactions, retries and failures never change. A behavior-preserving refactor needs
  focused tests proving equivalence; a correction is a new revision. Editing an applied revision
  silently diverges environments that drift detection cannot see.
- **An unapplied revision is edited in place**, whatever the mistake; say so in the pull request.
- A revision the pull request adds is unapplied unless it carries the lock marker or the owner
  reports a deploy containing it. A reported deploy locks it before any other work; later changes
  go into a new revision, and no push hold starts.
- For a revision the pull request did not add, "unapplied" needs the real `alembic_version` row in
  every environment that may have applied it, or an explicit user or repository fact that none
  exists. Disposable data alone never establishes it.
- Once applied, only a later revision follows, and it cannot repair a destructive body: that
  database lost the values; recovering them is an operational restore.
- **Lock marker** — a locked revision's first line, and nothing else changes:

  ```python
  # Locked: an environment may have applied this revision. Put later changes in a new revision.
  ```

- **A lock the owner places is a push hold.** Until the owner unlocks, push no change to a locked
  revision, no new revision and no source change depending on either; commit them on a local
  branch off the pushed head, recorded with its head in the task notes, while other work keeps
  pushing. On unlock, rebase that branch onto the pull request's branch, validate and push; the
  marker stays. A locked revision keeps its ID, parent and behavior; changes go into one new
  revision on top, added without asking.

## Linear chain

Each chain is strictly linear except the merge revision joining a locked revision to a moved base.
After every base update, re-parent each unlocked revision onto the default branch's actual head and
update its `Revises:` line. Never re-parent a locked revision, since environments that applied it
would skip revisions inserted below: add an Alembic merge revision whose down revisions are the
locked head and the base's head. Fixing a fork is in the reference.

## Validation

- Preflight a handwritten migration: review its entrypoint, backfill, registry entry and scenario
  together, run the preflight command, fix its whole result and rerun before the full target. Full
  replay is not for finding registry and verifier errors one at a time.
- Before pushing, run the full migration validation command (empty replay compared with metadata,
  populated-row policy, clean downgrade at every revision). Reproduce CI failures with it; read job
  names from the workflows.
- A rollback test targets its own revision resolved from the graph, never `"-1"`, which later
  revisions redirect.
- **Online rollout and recovery.** Validate startup and the affected operations of each component
  version on the schema it meets at every rollout and rollback stage, deferred contract migrations
  included; final-schema replay misses these. Reorder any migration or release that would need a
  maintenance window.
