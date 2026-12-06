# Code Lenses

Each lens: what to flag, the remedy, what to leave alone. Run every check over the whole area and
report every result.

## Behavior Kept

Applies to every lens that removes or rewrites executable code. Before the edit, name a covering
check that passes on the current tree: a test, a type check over the callers, or a build that loads
the code. Where nothing reaches the code, write the test first (`test-fixture`) in a repository with
tests; in one without, use the type check or build plus a temporary untracked before-and-after run.
Run the same check after the edit and record both results. An unreachable removal records the
consumer count or writers read that prove it.

## Pass-Through Layer

- Flag: one-call wrappers and aliases that only forward the caller's arguments (adding fixed or
  defaulted values is not policy); components that only pass props; components that only run a hook
  and render nothing or children (use the hook); component chains each adding one prop (one
  component with variants, one finding end to end); module layers whose members all forward
  (service over gateway, lib under route, hook over one library call); a second name bound to one
  value; routes, fields or params accepted under two spellings; barrels and re-exports with two live
  import paths to one symbol, only test importers, or a form the language rules forbid.
- Remedy: callers call the target, every importer moving in the same change. A wrapper's fixed
  values become a variant or prop on the component it renders.
- Leave: wrappers adding real policy (validation, error mapping, retries, authorization, caching,
  translation at a provider boundary), domain-operation names, one external name per field at a
  provider boundary, short explicit public-surface re-exports, `"use client"` boundary carriers,
  files a framework looks up by path.

## Speculative Abstraction

- Flag: interfaces, Protocols and abstract bases with one implementation and one consumer, never
  substituted through a declared test seam; one-subclass bases; generics instantiated once;
  one-product factories and registries; parameters, options, flags or props no caller sets or all
  set identically; single-consumer contexts, providers and stores; values threaded through layers
  that never read them.
- Remedy: the concrete thing — the implementation, the subclass folded into the base, the
  constructor, the option's value inline, local state or a prop.
- Leave: declared test seams tests use, plugin points filled by config or external consumers,
  deployment-supplied config fields (Configuration Drift).

## Duplicate Implementation

- Flag: implementation-only declarations carrying matching or subset field sets by hand;
  hand-written types mirroring generated contract types; hand-written validation the validation
  library expresses (constrained type, field validator, reusable alias, type adapter, computed
  field, discriminated union); same-operation helpers under other names, packages or languages
  (match signature and docstring in the symbol index, confirm by reading bodies); overlapping enums
  or literal unions with bridges; second copies of a declaration. Read every detector pair.
- Remedy: one owner, placed by `code-simplify`'s ownership analysis (a shared package when more
  than one deployable needs it); copies and bridges deleted; generated types used directly.
- Leave: generated mirrors, demonstrated dependency, domain or contract boundaries, contract-model
  and test duplicates (other doctors).

## Fragmented Use Case

- Flag: use cases calling several owned operations always needed together; per-item calls in loops,
  list renders or fan-outs; serial calls with no data dependence; owned operations whose callers
  only pipe the result on; static data (published reference lists, owned enums and labels) fetched
  at run time that the client could carry; unbounded list reads and producer-side drain-all-pages
  helpers.
- Remedy: one operation per use case assembled server-side (concurrent where independent), a batch
  operation for sets, independent calls issued together, static data shipped with the client,
  bounded paginated reads (a consumer needing every page loops at its call site; the fetch-all
  helper goes). Move every caller; delete operations left without one, and their client.
- A batch or merged operation authorizes each item and each returned field as the replaced ones
  did; where it can't, they stay separate. Time the use case before and after on the same stack; a
  merge that makes first useful content wait longer is not the remedy.
- A case-by-case call (an operation another use case also calls, a read only some runs need)
  records the operations, the proposed method, path, params and response, every other caller, each
  operation's fate, counts and timings before and after, and the decision with its reason.
- Leave: calls a later interaction triggers (tab, page turn, row expand), reads under different
  authorization or caching, sets one operation can't authorize per item, deliberately separate slow
  sections (timed), third-party operations (batch only where the provider does), the one complete
  own-collection read `fastapi.md` allows a domain service.

## Divergent Siblings

- Flag: a slot filled by a shared helper in one deployable and by hand in another, filled
  differently in each, or empty without a contract reason; sibling routes, pages or features
  differing in data fetching, folder layout or submit, load and error handling, or split where
  siblings keep one place; any kind built more than once (routers, clients, helpers, config
  entries, error raising and reporting) with an instance unlike the majority; drifted copies of one
  module, compared line by line; service responses and client error handlers against `http.md`:
  statuses outside its set, tables mapping provider statuses onto repository messages, timeout or
  retry overrides on official SDKs without a stated reason.
- Remedy: one structure per kind — the shared shape in a shared package, siblings supplying only
  differences, the best implementation becoming the shared one; a better shape lands on every
  instance in the run, never some.
- Leave: a difference a named contract requires.

## Scattered Structure

- Flag: modules with one or two small public symbols; modules that belong in an existing owner;
  module and folder pairs answering one question; one concern split across folders; catch-alls
  mixing owners; `lib` and `utils` pairs without a placement rule; files named for something other
  than their contents; files past `code-simplify`'s 1,000-line standard; application, test-support
  or command modules importing from a script or command entrypoint; imports against the language's
  layering rules; prompts held as text in code (trace model-client arguments to the declaration);
  declaration lists ordered by when they were added (fields, enum members, config keys) and owned
  wire contracts whose numbers record history. Run `code-simplify`'s Five Greps over every tree in
  the area, listing every hit.
- Remedy: merge, move or regroup by concept; helpers leave executables for an application, utility
  or test-support owner; prompts move to their own files in the application's prompts folder,
  loaded and filled by code. Update every importer, producer and consumer, regenerate generated
  targets in the same change, leave no re-export. Renumbering an owned wire contract is a
  deliberate break (`pre-production`): every consumer moves at once and stored data migrates
  through a revision, never a second read path.
- Judge a UI folder only after its pass-through wrappers have become variants.
- Leave: framework-prescribed boundaries, build or distribution packages, one component per file,
  tests importing a command to exercise it.

## Repeated Literal

- Flag: class-name and style literals (className, class, style tokens, `cn` arguments) in three or
  more places, with count and locations; inline error-to-message conversion beside a helper; ports,
  hosts or URLs declared twice; repeated message templates; lists restating enum members; constants
  restating theme tokens (breakpoints, colors, spacing, layers) in script or a second stylesheet —
  read them from the theme through one shared hook; one-machine paths in source, config or fixtures
  (make them root-relative or configured); environments named without their full domain; sample
  values shaped like real identifiers from another system (`engineering-conventions`).
- Remedy: one owned definition every site reads.
- Leave: trivial single-use literals, protocol- or provider-defined literals, prose repeats.

## Hand-Written Styling

- Flag: in every app on a shared UI library, each className, `cn(`, class constant or style module,
  style rule or styled component, and inline `style` not from saved data; inside the library, raw
  layout, spacing, color or type classes a primitive expresses, and every shared component that
  accepts `className`.
- Remedy: the existing prop or variant at the call site, else a new one on the owning shared
  component — never a local wrapper, class constant or style module. Remove `className` props.
  A finished run brings every app's count to zero; a remaining use is an open finding.
- Leave: inline styles from saved data (a dragged column width), primitive-internal classes, what
  the React rules allow.

## Memory Footprint

Partitioned by deployable. Runs on every long-running deployable, a light one included, from the
pre-pass measurements; one with nothing to fix keeps its numbers in the record.

- Flag: resident memory after startup or after first use of its routes and jobs past two thirds of
  its instance memory; a library, SDK, client or model loaded at startup that only some routes or
  jobs use (a PDF renderer only an export job needs); a first-request build that blocks the event
  loop or every request (a validator compiled over every type a payload could carry when the
  handler reads one); an artifact built at startup but served only on request (a sitemap); a
  type-only import loaded at runtime; an image shipping source without its precompiled form; a
  worker or process count that multiplies memory without a measured need.
- Remedy: load what only some work needs on first use, through one owned client created lazily and
  closed at shutdown; parse only the types the handler reads; build an on-request artifact on first
  request and keep it; keep type-only imports under the type-checking guard; ship the precompiled
  form; move rare heavy work into the process that runs it. Measure each fix before and after in the
  same container with the same command. A larger instance is never the remedy.
- Leave: a library every request uses; memory a measured workload needs, reported with its numbers
  as a capacity question; memory held inside a third-party package that no release reduces and no
  owned call or configuration changes.

## Reads As Slop

Only these checks, or a concrete named shape (the lines, the careful-author alternative, the
reader's cost); "reads as generated" alone is no finding. Read packages whole. A shape a rule
prescribes or exempts is kept; if still judged slop, the run proposes the rule change.

- Tangled flow: nesting past the lint config (default three), nested loops a map, set or single
  pass replaces, if/else ladders a table, match or early return replaces, boolean parameters
  switching behavior.
- Narration: comments restating the line, justifying a choice the code shows, narrating guards or
  recounting old behavior; second comments on third-party behavior; docstrings listing
  signature-declared params, returns or raises, or past the language rule's length; JSDoc on props,
  fields, types or components; quirk comments past two lines; banners; comments a better name
  replaces.
- Ceremony: a temporary returned on the next line, branches returning True or False to restate
  their condition, `== True/False/None`, loops a comprehension or builtin does, helpers
  re-implementing the standard library, separate phases run together without a blank line.
- Defensive noise: try/except around code that can't raise the caught type; catch, log and reraise
  at each layer.
- Names that obscure content, qualifiers that misstate behavior, several names for one concept,
  protocol and contract names included (`engineering-conventions`).
- Padding: functions past the configured length (default about 60 lines) with separable phases;
  logs restating the step; emoji or exclamation marks in comments and logs.
- Remedy: flatten, look up, return early or inline; delete the comment and let a name carry it; cut
  docstrings to the language rule's line; cut quirk comments to two lines; rename for the whole
  operation; split at phases. A comment stating a behavior the code must keep becomes a test that
  fails on regression where the repository has tests, otherwise it stays. Each lint rule that
  reported becomes a guard.
- Leave: nested loops over small fixed sets, short third-party or protocol quirk comments, existing
  to-do notes, logs reporting outcome, status, progress or failure, long functions whose phases
  share state.

## Tolerated Past

- Default over contract: `or` and nullish literal fallbacks, lookup or attribute defaults and probes
  on the repository's own types, optional chains on present-typed values, total-map fallbacks,
  coercion of values the module writes in one shape.
- Dual path: branches on input format or encoding, defensive import or version branches, config
  selecting former behavior, env-selected backends, two wire fields for one concept, reserved or
  deprecated wire fields. Runtime cutover code (owned-version checks, runtime repair of partly
  migrated shapes, rollout-only branches) goes with the tests that only exercise it
  (`pre-production`), retained data converted by migration. An unsupported owned state reachable
  only during cutover stays a finding while the older writer exists.
- Silent tolerance: catches that return a default, pass, or log and continue; every suppression
  (read the check's output with it removed); `Any`, quieting casts, unnamed pass-through arguments;
  rules switched off with zero instances; pipeline steps whose failure is ignored; checks narrowed
  to changed lines.
- Censored failure: logging that drops the message, notes or traceback, renders the type alone,
  uses a placeholder, omits a provider's error response or redacts wholesale; read every log call
  in handlers and beside raises, and every redaction filter. Log failures whole, concealing only
  typed secrets.
- Deprecated usage: each baseline warning and deprecated call, setting, default or dependency; move
  to the replacement or turn on the coming default.
- Dead entries: union members and arms nothing passes, arms unreachable per the module's own
  writer, enum members nothing produces, label-map keys the producer lacks, tool config naming gone
  paths, exports with no non-test consumer and their client.
- Remedy: the current path alone — raise the violation, fix the shape at its source, delete the
  suppression and let the check gate, type the hidden value, delete the branch or test that only
  exercises it, remove reserved owned wire fields and merge duplicated ones, delete symbols only
  tests consume along with those tests.
- Leave: optional third-party fields, failover between live providers, non-temporal second
  strategies, compensate-and-reraise catches, cancellation carve-outs, rule-prescribed patterns,
  members current contracts require, checks after a lock, transaction or await, loading-slot guards,
  controlled or uncontrolled primitives, framework-prescribed names, test support symbols,
  non-failure records withholding personal data, `test-fixture`'s one narrow warning ignore,
  migration bodies and backfills.
