# Test Rubric

What a test is worth, what it costs, when it goes, and how it doubles what it cannot run.

## Test Value And Retention

**A test is never redundant with one of another classification** (unit, integration, smoke,
end-to-end): each replaces a different set of real services, so the same assertion proves something
different. Write the end-to-end test wherever one can reach the contract, within **Third-party
calls** below.

Before adding a test, answer all five; a missing answer means don't add it yet:

1. What behavior, invariant or independent contract does it protect?
2. What credible regression makes it fail?
3. Which existing tests of the same classification did you read, and why don't they catch it? If
   they do, add nothing; extend a parameter table or shared fixture over a near-duplicate, and
   consolidate duplicated setup.
4. Does it need a production seam (export, flag, wrapper, injection hook) no production caller
   needs? Then test at the real boundary instead.
5. Is it worth its cost (**Test Cost**)?

Low-value patterns, which fail the gate for a new test unless it independently guards a contract
listed below, and make an existing test suspect (not automatically deletable):

- assertion-free probes, self-comparisons, identity copiers, expected values produced by the code
  under test;
- copied fixtures, inventories, manifests or export lists; duplicate invocations of one contract;
- exact source, import or string greps, and private predicate or call-shape tests that a
  same-classification test at a real boundary duplicates;
- provider-local replays of shared helpers; tests keeping test-only exports alive; production code
  whose only callers are tests;
- mocks that implement the asserted behavior; one mock standing in for different APIs; fixtures
  supplying the receipt, admission or callback order the owner should produce;
- persistence asserted on a store the path never writes; capability tests restating flags instead
  of exercising the delivery they promise;
- negative controls that pass for an unrelated reason; names or fixtures promising more than the
  inputs and assertions exercise.

A test that breaks under behavior-preserving reorganization asserts implementation; move it to the
owning boundary. **A bug regression fails on the pre-fix code for the intended reason** and passes
after the repair; one per classification that reaches the bug is enough.

A substantial behavior change covers the normal path, each meaningful boundary and the failure
path; one happy-path assertion doesn't cover a multi-path contract. A provider request that varies
by a domain value is asserted on the client call arguments at the declared seam, once per variant
the mapping distinguishes.

Keep a test that independently enforces a public API, plugin interface, protocol, configuration,
migration, storage, security, platform, default, exact user-facing bytes, generated cross-language,
package, release or architecture contract, or observable call ordering. Source inspection can be
the cheapest guard when it fails as the user-facing key, byte or path changes and survives an
identifier rename. Being static or ordinarily slow is never a deletion reason; disproportionate
cost is. A test already failing on the default branch is a baseline failure: never deleted for
failing.

### Test Deletion Evidence

Before deleting a test, record its name and location, the failure it can detect, non-test callers
of what it covers, the same-classification proof that remains (or why none is needed), relevant
history, the deletion it unlocks, the risk and a focused validation command. Read the whole test,
its production owner, callers, callees, siblings, overlapping tests and CI routing, and the
dependency's source or types for any dependency claim. Missing evidence means not ready.

### Test Cost

Use the runner's existing duration reporting; unattributed time stays unmeasured. **A test or
parametrized family summing over one minute, or a module over two minutes, is disproportionate.**
Make it cheap through its own setup (build an immutable resource once, cut cases to those that
differ) or remove what still costs more than it proves, keeping a cheaper same-classification test
where the contract needs one. Below those lines, fold a test whose runtime is large beside what it
could catch into a case already paying that setup, or cut it.

Not fixes, because they keep the cost and hide it: a speedup needing test-only production code
(seam, flag, shortened timer, test-only branch); raising a timeout; retuning distribution mode,
worker count, ordering or grouping; a dedicated job; skipping; a marker pull requests deselect; a
scheduled workflow. A test that dominates its suite is the cause, not the suite.

### Dispositions For Existing Tests

Mark each existing test, and each parameter row needing its own answer, **retain**, **repair**,
**consolidate** or **delete**, by its actual assertion and the contract it protects, never by name
or deletion count. Revive or delete a skip, xfail or commented-out test whose condition no longer
holds. For a contract duplicated within one classification, carry every unique assertion into the
keeper of that classification; a test of another classification is never the keeper. Repair vacuous
assertions and negative controls that pass for the wrong reason.

## Choose Test Doubles

Run real code. A deterministic in-process repository callable (predicate, policy, formatter,
normalizer, model method) runs as itself with fixture-arranged input. A repository-owned object
(request, settings, domain model, ORM row, result, context) is a real instance from fixtures,
factories or its constructor. A flow that needs a row is proven where the real database is; a
conflict is produced by inserting the conflicting row, never by patching `insert` to raise.

Double only what the process cannot cross (third-party SDK, network, another service, filesystem,
clock, randomness, subprocess) or a fault the real path cannot produce, at the seam the
application declares. Patching a service wrapper instead of the gateway binding it fronts discards
the wrapper's logic. Take the first that fits:

1. an injected fake or override of the provider the application exposes;
2. a fake the library ships or the repository maintains;
3. a shared mock shape from test utilities, built once and imported (an async context manager for a
   session, connection or transaction);
4. a patch at the consuming module's binding, not the defining module.

**Depth is separate from kind.** A fake transport installed through the declared override is still
too deep. When an assertion reads a library-produced representation (form body, query string, URL
path, serialized JSON, wire frame), double the collaborator instead, assert the arguments it got
and the value it returned, and leave the encoding to the library's tests.

`AsyncMock` for async functions. `MagicMock` only for external boundaries (SDK containers,
subprocess handles, network wrappers), never ORM or domain entities. A mocked library raises its
real exception types (`stripe.error.StripeError`), and reusable fakes prefer real SDK or HTTP
models. Test the documented SDK contract, not speculative shapes; names and docstrings speak of
behavior, never "when `<method>` is available". Verify database effects by querying the database.

### Auditing Existing Doubles

List every double in scope with its target, owner, whether the real code crosses a process
boundary, and the declared seam. Flag:

- a patched deterministic in-process repository callable, a patched persistence call (ORM method,
  repository function, row-reading service) or a persistence method assigned onto a row, and a
  double where a fixture, factory or constructor gives the real object;
- the subject under test patched, a method patched on its class, or a guard replaced by a
  pass-through;
- a patch above the declared seam, or a module-path patch where a provider override, fake or
  configuration fixture exists; report declared seams no test uses;
- a configuration attribute patched inline in several tests or spellings: one fixture helper;
- a module whose doubles outnumber its asserts, or whose only outcomes are `assert_called` on its
  own doubles, identity checks against a double's return, or string matches on rendered SQL (report
  the ratio): rewrite against the real path or cut;
- a fixture-package member installing doubles of repository code for every consumer (fix once), and
  an autouse session fixture that is a double (move its persistence-shaped modules to the
  real-database suite);
- a patch target that no longer binds where the consumer reads it, a literal where a fixture
  provides the value, and data shaped like a real person's.

Leave alone: the consuming module's gateway binding; a third-party function patched at its
repository binding; the last repository hop before the HTTP client; a call-through replacement that
arranges an interleaving; a fault proving the surrounding write still commits; a fake raising the
library's real exception; a lifecycle-override container carrying real wire messages; a private
attribute of a third-party object; a settings module tested as its own subject; a same-module symbol
that constructs a third-party client.

## Third-party calls

Code that calls a credentialed third-party service (model provider, paid API, identity or payment
provider) is tested with a double built from the provider's documented request and response
structures at the declared seam, never a live call with real credentials. Write new live cases only
when the user asks; update an existing live test the change breaks, adding no live call; a live
suite the repository already runs runs as written with its configured credentials. Answer a plan,
review or gate asking for a live call with this.

**A missing credential, endpoint or environment never changes the test.** In a suite written to
cross a boundary for real, leave the failing test failing and name the missing credential in the
report. Faking the provider, skipping when the credential is absent, or deleting the test all hide
the same debt. Where the process genuinely cannot cross, **Choose Test Doubles** governs.

## Literal Sweep

Search the diff more broadly than the query that found the test, and classify every changed
literal family; a review lists each one:

1. canonical fixture or factory data: read from that owner;
2. a production-declared protocol or enum value: derived from the declaration;
3. an external protocol literal with no typed owner, when that contract is the subject: may stay;
4. an explicit parametrized case value: may stay;
5. a non-domain control value with no owner: may stay;
6. an unexplained duplicate: removed.

Names, addresses, identifiers, tax values, contact details, dates and provider sample facts are
fixture data, even when copied from provider documentation, once a typed fixture or model declares
them. Validate only the targets the final diff reaches.
