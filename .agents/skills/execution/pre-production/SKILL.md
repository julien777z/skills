---
name: pre-production
description: "Build only the target contract, with no compatibility shim or support for an obsolete owned contract; update owned consumers and migrate retained data. Read before changing any contract, stored value, configuration or provider integration, in implementation, review, maintenance, tooling and CI repairs: which contracts and records have users or are disposable, migrations, actor facts and which operation carries them, contract field order, cross-repository breaks, third-party provider contracts, requiredness changes and backfills."
short_description: 'Build the target contract for the product before it ships, with no compatibility for obsolete owned shapes.'
user-invocable: false
---

# Pre-Production

Build the clean target contract instead of preserving transitional behavior. Before a requiredness
change, a backfill, or building anything that needs a value some stored records lack, read
[retained data](references/retained-data.md).

## Product State

- Apply this in every repository. Project guidance says which contracts have outside users, which
  environments and records are disposable, and which surfaces are privileged; never infer that from
  an environment's name.
- **In the user's own repositories, the user is the only consumer.** Search for the actual callers
  and update the owned ones, across repositories too. A public repository or reusable interface
  doesn't prove outside consumers; only the user's word, project guidance or concrete usage does.
  Never add an opt-in or keep an old contract for hypothetical consumers.
- **Establish retention from the user's instructions and repository facts before proposing
  preservation.** A schema, audit field or test rows prove a supported shape, not real users or
  valuable data. Apply an explicit statement that the affected data is nonexistent or disposable; "no
  real users" describes the product, not the data. Ask only about a concrete conflicting fact or an
  open retention choice. Never invent a production environment or require queries against one.
- **Pre-production permits breaking owned contracts, never skipping a migration.** Deployed databases
  hold rows, test rows included, so every change to what they hold ships a versioned migration that
  converts them: a renamed stored status rewrites rows holding the old value, and a new canonical
  stored form is converted where it is already stored.
- **A migration converts every row it keeps.** A row that looks inconsistent (a fingerprint matching
  nothing, a failing checksum, an audit gap) converts like the rest, and derived values such as
  signatures are recomputed over the new content. A row that can't reach the new shape fails the
  revision. Never guard, skip, delete, preserve or stop for inconsistent-looking rows, or offer to.
  Where a surviving record's stored derived value is relied on as evidence, ask the user a retention
  question before designing.
- Verify the selected target versions of affected owned services work together, across pull requests
  too. Dependency order and migration sequencing go in the release procedure; a running predecessor
  adds no mixed-version check, release blocker or runtime support for an old contract. A plan that
  changes a stored shape or a cross-component contract states how the target environment rolls a
  release out and the order that follows. Ordinary recovery runs on the target contract, handling
  only in-flight states those prerequisites allow.
  - **Components that exchange a changed contract switch to the new release together**, which the
    release procedure owns; a procedure that lets them run mixed versions is a design flaw fixed in
    that procedure, never worked around in the components.
- Release versioning is a reason to cut over cleanly: ship the break in a new version, after finding
  which mutable aliases resolve to what. It never justifies an opt-in, fallback or old contract in new
  code, and an unversioned owned contract can change with its owned consumers.

## Target Contract

- **Implement only the target contract.** Never add a compatibility shim or keep support for an
  obsolete owned contract or revision, even temporarily, in runtime code, configuration, tooling, CI,
  data handling, docs or instructions. An existing writer or stored shape shows current behavior, not
  the target: replace the producers and consumers of an obsolete shape, migrate retained data and
  references (object keys included) through the owning versioned migration, and remove the old paths.
- Configuration is an owned contract: replace a stale deployed value at its existing setting and
  deployment owner, never with another file, environment key or fallback path. New or changed
  configuration is set at every place that reads it and read back before the merge or deploy that
  needs it, then confirmed on the running service.
- Ordinary reads of a fact the product owns use its saved copy, never the original upload or the
  provider, and keep working with that source unavailable.
- **An owned workflow boundary has one canonical representation.** Normalize a provider's layout,
  cardinality or revision at the owned adapter; a downstream branch, probe, fallback or helper that
  accepts an earlier representation is compatibility to remove.
- **A fact about an actor or entity goes on the operation for the resource it applies to**, read from
  the one place the domain keeps it. A member's newsletter consent goes on the request that opens the
  subscription, never on the one adding a delivery address. A value describing the operation's own
  resource (an address's lines on its create) stays there. Where a provider takes the fact only on
  another operation, send it there, still read from the one place.
- Resilience (error handling, empty states, provider failures) stays within the current contract;
  supporting an obsolete owned shape is a shim even when called resilience.
- **Prefer a deliberate break** to an owned API, wire, schema, payload or stored shape when it
  materially simplifies. Update every owned consumer and generated contract in the same change,
  migrate data, and remove the old shape. A break the requested work or a defect requires needs no
  question.
- **Owned contracts are numbered in reading order.** When a field or value is added, changed or
  removed in an owned protobuf message or enum, API model or enum, renumber or reorder the whole thing
  so related entries sit together, with no gaps or reserved slots: a `ship_to_postcode` beside field 4
  `ship_to_city` becomes field 5. Convert stored values that depend on the numbers by migration.
  Third-party order and physical column order stay, as do numbers a release contract fixes for an
  affected outside consumer.
- **An owned contract stays owned across repositories.** A sibling consumer the user owns makes the
  break multi-repository work; an outside consumer constrains only the release it receives. The new
  shape reaches every affected owned site, not only the starting one.
- Never weaken a compatibility gate to hide an intended break; report the failure and the contract
  change it caught.
- For disposable development records, the repository's policy decides what may be discarded, never
  how a change reaches a deployed database. Never assume released user data is disposable, or carry a
  tester conversion as runtime compatibility.

## Owned And Third-Party Contracts

- **A third-party provider's contract can't change.** Our model accepts what the provider sends, in
  the shape it sends it, so a provider difference never justifies a second model mirroring the one it
  converts into.
- **Adapting is not imitating.** Carry the provider's encoding (string tokens, date formats, nesting,
  keys) through validators and aliases on our fields; field names, casing and domain terms stay ours.
- Never require a field the provider may legitimately omit; require only what an owned validation or
  selection boundary proves present.
- **Derive a value describing a domain record from the record.** An entity type, tax classification
  or country sent to a provider comes from the record's own field through one mapping covering every
  variant: members who are people or organizations send `person` or `organization` from their own
  kind, never `organization` for all. Mocked gateways and test modes accept wrong values, so check per
  variant what the provider client is called with. A value fixed for every record (the one currency a
  single-currency product charges) stays a constant; one merely uniform across today's records is
  still derived.
