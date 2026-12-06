# Schema Lenses

## Nullability

- Classify every declaration and flow edge, with evidence, and record the end-to-end conclusion; a
  disposition may change after an owned generation or validation boundary:
  - **Required** only when every valid creation path can supply the value and absence is not a
    supported domain or lifecycle state;
  - **Nullable** when absence is a supported state (a documented provider outcome, a variant-only
    field);
  - **Omittable, non-null when supplied** when an update or partial contract may omit the field but
    not clear it;
  - **Unresolved** otherwise.
- Don't confuse transport omission with a nullable value, a serializer default with a domain
  guarantee, or a database constraint with proof that every producer meets the contract.
- Where a shared table or contract keeps a nullable field for legitimate variants, document the
  variant; never weaken or tighten the shared shape by assumption.
- Establish requiredness at the earliest repository-owned boundary where it becomes true, and update
  the whole downstream cascade: validation, contracts, serialization, storage, reads, tests,
  generated consumers. Never fix only the column, and never add a runtime fallback that hides an
  upstream mismatch.
- Requiredness migrations follow `pre-production` and the migration skill (data, migration-only
  placeholder, constraint, survivorship, validation). A placeholder never proves a genuinely
  optional field should be required.
- Leave: nullable fields whose absence is supported, with the variant or provider outcome named.

## Third-Party Data

- Find the official docs, schemas or specs for the integrated API version, then the pinned SDK's
  models, generated definitions and runtime serialization; prefer primary sources and record the
  version and contract surface.
- Where docs and SDK disagree, establish whether they describe different versions or operations;
  never pick the source that supports a desired conclusion. If it stays uncertain, the external edge
  is unresolved while provable internal edges continue.
- A local provider-shaped model represents what the provider can send; a narrower repository model
  may require a provider field only after an owned validation or selection boundary proves it
  present.
- A user-owned contract can change, a provider's cannot: move the repository's model toward what the
  provider sends, never a second model plus a conversion. An encoding difference is an annotation
  on the field (a coercing validator, an alias for the key, an alias path for nesting); only a
  content difference (fields deliberately omitted, a shape annotations can't express) earns a
  separate model. A conversion between two field-for-field mirrors is an encoding difference
  disguised as a model. Provider encoding (tokens, date formats, nesting, keys) crosses into the
  model; provider vocabulary (field names, casing, domain terms) doesn't — use aliases.

## Protobuf

- Source and descriptors are canonical evidence: inspect presence and default semantics, messages,
  optional fields, oneofs, wrappers, validation annotations, RPCs, conversion layers, producers and
  consumers.
- A scalar decoding to its default is not required, and some editions and field kinds can't tell
  omission from an explicit default: express intent through the canonical protobuf or
  boundary-validation mechanism, or choose a cleaner breaking message shape (`pre-production`).
- Edit protobuf source, never generated output; update every producer and consumer the user
  controls in any repository; regenerate every owned target; run generation and contract checks.
- Never weaken a compatibility gate; report the expected failure of an intentional break apart from
  any unintended one.

## Convergence

- Compare every first-party model pair from the field dump; reading files and noticing familiarity
  misses type divergences.
- Report duplicate field sets (substantial overlap without inheritance, strict subsets included) as
  candidates for one shared base; divergent types (one name, different annotations, counting a
  normalizer, validator, constraint or permission annotation on one side only — resolved through the
  validation library's metadata, never by hand-unwrapping types); divergent names (`id` and
  `<noun>_id`, `name` and `full_name`); sibling fields of one concept validated differently; a
  field losing its annotated type when it becomes required.
- Unify into one declaration rather than deriving around the difference; helpers that intersect or
  subtract field sets are a second mechanism. An owned contract break is preferred to a
  compatibility path.
- Never erase a real authorization, disclosure, persistence or wire distinction to reduce the
  declaration count.
- Leave: implementation-only declarations crossing no serialized or stored boundary (code-slop
  doctor) and pairs Model Surplus retains.

## Model Surplus

- Remove a field with no live producer-to-consumer purpose after tracing every boundary (serialized
  contract, stored row, whole-field-set masks, the language boundary into a first-party front end);
  serialization that only preserves it and conversions between unused shapes don't make it live.
- Remove or collapse a model or translation layer with no live consumer or no distinct contract or
  policy boundary.
- Merge semantically duplicate fields only after proving shared meaning, authoritative source,
  normalization, units, lifecycle, disclosure rules and consumers; similar names or shapes aren't
  equivalence.
- Consolidate overlapping models with the same guarantees, update every user-controlled consumer in
  any repository, and remove the superseded shape rather than adding an adapter.
- Prefer an existing shared owner found at runtime, without forcing a consumer's policy,
  persistence, provider or transport dependencies into it. A new shared owner only when none suits,
  several independent consumers exist, and the dependency direction stays sound.
- Retain separate fields or models that encode a real semantic, lifecycle, authorization,
  disclosure, persistence or wire distinction, and record it; equivalence lacks evidence while such
  a distinction can't be ruled out.

## Keys And Indexes

- Discover the engine, version, schema owner, migration mechanism, index features and automatic
  constraint-index behavior; never assume a primary key, unique or foreign key creates every index
  needed.
- Every persisted table has a primary key or a justified keyless design: it identifies one logical
  row and is minimal, non-null, stable, correctly typed, and meets ORM, foreign-key, replication,
  change-capture and storage needs. Judge its shape against live reads and writes (composite order,
  width, generated-value distribution, insertion hot spots, locality, referencing types, engine
  clustering), keeping the logical constraint apart from the physical clustered index.
- Inspect every foreign key from the referencing side: joins and cascading or validating updates and
  deletes must find rows without scanning the referencing table.
- Derive candidate indexes from complete live access paths (equality and range filters, joins,
  ordering, grouping, pagination, high-volume mutations), choosing key order, predicates,
  expressions, included values and access method from them; compare with existing keys and indexes
  by leading keys, predicates, ordering and coverage, and reshape a justified index rather than add
  a near-duplicate. Weigh write amplification, storage, locking, build time and maintenance; don't
  index every column mechanically, and don't keep an unused index because it exists.
- Use read-only query plans, metadata and usage statistics where safely available; small fixtures,
  current row counts, one request or tests don't establish a production access pattern. Change an
  index only when live operations justify it: workload-dependent calls without plans or statistics
  stay unresolved (recording what is missing), while structurally provable gaps — a referential
  action scanning an unbounded table — are fixed.

## Declarations

- Persisted tables against `sqlalchemy.md` (table definitions, relationships, queries, time): an
  untyped column, a missing explicit name or argument, a relationship without its required loading
  strategy, a non-timezone-aware timestamp, a string-assembled query.
- Data-holding classes against `pydantic.md` (model design, construction, fields and
  serialization): a dataclass, named tuple, dynamically created model, or Protocol standing for
  data; a module-level helper that only constructs a model; a field function used only to describe;
  a field in provider casing instead of aliased. Report each section's result, empty included.
- Remedy: the cited shape, every reader updated in the same change, a migration where the stored
  shape changes. Leave generator-emitted declarations (fix at the source) and settings classes.

## Ledgers

- Field: domain and canonical declaration; authoritative source and presence guarantee; every
  producer, validation step, serialized boundary, persistence target and live consumer; the shape at
  each edge (required, nullable, omitted, defaulted, presence-indistinguishable); evidence and
  unresolved edges. Group equivalent fields only with identical guarantees and edges.
- Model: owner, dependency direction, producers and consumers; the lifecycle, authorization,
  disclosure, persistence and wire guarantees it represents; overlapping models, conversions,
  wrappers, aliases and enums for the same concept; unconsumed fields; evidence for its disposition.
- Index, per table: the primary key or keyless justification and physical arrangement; each index's
  keys, included values, predicate, uniqueness, method and owning constraint; the operations it
  serves; overlap, benefit, cost and plan evidence; evidence for its disposition or what is missing.
