---
name: schema-doctor
description: Audit and correct unjustified nullability, model complexity, primary-key design, index design, and table and model declarations that depart from the repository's rules, across API contracts, serialized schemas, persisted schemas and the field flows connecting them. Use to review requiredness, optional fields, nullable columns, duplicated contract models, unneeded fields, shared model ownership, missing or redundant indexes, primary keys, or schema consistency across a repository. Run only when the user asks for it.
short_description: 'Check models and schemas for unneeded nulls, complexity, keys and indexes.'
---

# Schema Doctor

Trace every field and contract model from its authoritative source through live consumers and
storage, then replace unjustified nullability, model complexity and access paths with the clean
contract and index design. Run `doctor-protocol` with this rubric; every reviewer reads
[the lenses](references/lenses.md) whole. `pre-production` and the repository's migration skill
(found by description) govern every requiredness cascade and index change.

## Scope

- Inventory every first-party field and its model in API requests and responses; RPCs, events,
  commands, queues and serialized contracts; protobuf sources, descriptors, validation rules and
  generated consumers; persistence models, schemas, constraints, indexes and migrations; local
  models that mirror, narrow, proxy or persist third-party data. Inspect serializers, converters,
  validators, producers and live consumers (admin interfaces, front ends, API clients, workers,
  exports). Implementation-only fields are not contracts.
- For persisted models, inspect every live query and mutation that filters, joins, orders, groups,
  paginates, updates or deletes, and trace foreign-key actions through referencing tables.
- Trace each declaration across ownership boundaries to its authoritative source, every producer
  and live consumer, persistence, generated contracts and validation. A live consumer is anything
  that reads the value in any language: a call site, serializer or read mask naming the field, wire
  contract, stored column, first-party front end in any user-owned repository, or a third-party
  library reading an env var a settings field fills. Absence from call sites in one language is
  evidence about that language only; masks built from a model's whole field set and hand-written
  mirror types in other languages hide readers. Only state that never leaves the interface is
  outside the field inventory.
- Generated output and vendored definitions are evidence; edit their canonical source or
  regenerate through their owner.

## Evidence

- Tests, fixtures and factories may reveal assumptions and must validate the result, but are never
  evidence for requiredness, nullability, retention, duplication or ownership, and never block a
  merge, removal, rename or move.
- Never infer a domain invariant from current non-null rows, one payload, one fixture, one producer
  or a test around the current shape; enumerate every valid producer and live consumer before
  tightening or simplifying a shared field.
- An external, equivalence, ownership or workload question the evidence doesn't settle is recorded
  unresolved, and no dependent change is made.

## Pre-pass

- A field dump: load every first-party model (validation-library fields, ORM metadata, protobuf
  descriptors, other languages' exported types through their compiler) and print, per model pair,
  shared names, names one lacks, and shared names whose annotations differ.
- Nullable declarations (optional annotations, nullable columns, optional protobuf fields, absence
  defaults); the migration tool's drift check; declaration-shape searches
  (`@dataclass|NamedTuple|create_model(|Field(description=`, `Column(|lazy=|DateTime(|text(|execute(f"`).
- Where a database is reachable read-only: index definitions, indexes with zero scans, and foreign
  keys with no index leading on their columns (from the engine's catalog). Null counts are
  supporting evidence only. An unreachable database is recorded as not read; never change an index
  ad hoc against a live database.

Measures: contract models and fields; nullable declarations; overlapping model pairs; divergent
shared-name annotations; drift findings; declaration-shape hits; indexes, unused indexes, foreign
keys without a supporting index.

## Reviewers

Partitions follow the schema, service or contract owner; each reviewer returns ledger entries for
its declarations. The cross-cutting reviewer owns Convergence and Model Surplus from the field dump
and ledgers: traces shared and cross-service fields, finds missing producers and consumers and the
canonical shared owners, compares access paths with index coverage, and challenges changes lacking
full flow or semantic evidence. The final review challenges requiredness and simplification
decisions, retained nullable or separate states, shared ownership, index dispositions and
cross-boundary consistency, and confirms every planned cascade reached each live consumer. The run
states the end-to-end conclusion for each field, model and table.

## Boundary

- What may change: contract and persistence declarations, validation, serialization, migrations,
  generated outputs, and every user-controlled producer and consumer, in any repository, that a
  changed field, model, key or index reaches. Application logic beyond those edges is outside.
- Each finding names the declaration changed and every producer, consumer, migration and generated
  output changing with it; its proving check is the repository's contract, generation and
  migration checks over that cascade.
- Breaking an owned API, protobuf or model contract to reach the clean shape is ordinary
  (`pre-production`); a contract a party outside the user's control speaks stays and is reported.
  Never keep a transitional nullable path.
- Every schema change lands through the canonical schema and the migration skill; index changes
  also run the database's schema checks and representative read-only query plans where configured.

## Maps

When asked for a map: Mermaid flowcharts in the response unless a repository file is requested; one
detailed map per domain plus an overview of cross-domain connections only. Annotate required,
nullable, omittable and unresolved transitions, and consolidated ownership and index coverage where
material; never group nodes in a way that hides a nullability transition or an unresolved source.

## Report

Inventory; declaration and flow-edge counts per domain by disposition, already-correct included;
requiredness cascades corrected, with evidence; fields and models removed, merged, reshaped or
shared, with consumers; retained overlaps with their distinction; retained nullable or omittable
fields with the supported state; primary-key and index dispositions with evidence, and unresolved
ones with the missing evidence; unresolved provider edges; migrations, backfills, placeholders,
generated outputs and deliberate breaks; expected compatibility failures apart from unintended
ones; unread databases; declarations fixed by rule.
