---
name: scope-of-change
description: "What a change takes on and which of its choices go to the user. Read before planning, fixing, reviewing or gating a change, when a check fails or work turns up a problem, and before putting a decision to the user: failing checks, how far a fix reaches, side work and when to ask before it, deferrals, and product choices versus routine details."
short_description: 'Decide what a change fixes, carries and leaves, and which of its choices go to the user.'
user-invocable: false
---

# Scope Of Change

A change fixes the whole defect and every defect it meets, hides nothing, carries unrequested work
on the side pull request, and asks the user only the choices that are theirs.

## Encountered Issues

For a failing check, read [failing checks](references/failing-checks.md) first: classify it against the default branch first, and fix every finding of a required
check on the pull request. **Never loosen, disable, rescope or ignore a check to turn it green.**

## Scope Follows The Defect, Not The Request

- **Scope is the whole shape of the problem**, not the files the request named; a symptom is where
  the defect surfaced. Find the boundary from the failed behavior, the violated invariant and the
  mechanism producing it. Repair every affected implementation, sibling path, parallel copy,
  consumer, generated contract and retained-data migration in the same change. Mechanisms that only
  share a directory, naming or a quality rule are not one defect.
- Fix and validate every defect remaining in the task, even one that predates it. Follow evidence
  through callers and owners, no further.
- A reported example is evidence, not the boundary: trace the same decision's other modes and
  consumers. When the user says an action applies to everything, include every sibling
  control performing it, through confirmation and result. Ask about an unclear exception or sibling.
- **A parallel copy gets one owner**, chosen by the fewest-mechanisms test across repositories; move
  every consumer onto it and delete the copies.
- **Repair the design that causes the defect.** Trace from the entry point to the component that
  decides. If an owned contract, model or flow can't express the intended behavior, change it and its
  callers; caller count is a cost, not a reason. Never invent an entity, identity, scope or state to
  fit the old shape; a guard, fallback or special case must represent a supported case at its owning
  boundary. The repair meets `pre-production`'s Target Contract.
- The bar is the cleanest result, not the smallest diff; effort never justifies parallel mechanisms.
  Include local refactoring that simplifies the affected owner and its consumers once its full change
  is traced, but don't chain cleanups into an unrequested redesign. A requested broad refactor gets
  its stated scope.
- **A narrow option that adds structure is not smaller:** a derivative class, flag, parallel helper
  or second declaration added to avoid touching something, or a config key, compiler option, alias or
  exclusion that hides a tool's report (bundler warning, type error, lint, size limit). Fix the
  structure: split the module, remove the unused export, move the import.
- **Existing code earns its place by what it does.** Before editing or carrying any flag, command,
  step, setting or helper through a rewrite, read what it does and search for its uses. Remove one
  serving no requirement, with its callers and docs, and report it; never offer "keep as today". Ask
  only when its purpose stays unclear, saying what it does and what removal changes.
- Read [repairs](references/repairs.md) before standardizing a shared boundary, removing a read of a
  stored setting, or adding a limit, preservation step or restriction.

### What counts as a defect

- Anything the system does or shows that a reader would call broken, tooling included: a suite
  failing in a fresh checkout, a fixture building data the code would never hold, a setup step or
  documented command that errors.
- **Slow, unbounded or fragile work is a defect too:** work that can't finish in useful time, a resource
  growing with the data unbounded, a stored value nothing limits, work a restart loses, a job that
  advances only while a container stays alive. "Still correct" never exempts it. A measured failure
  on a live run (rate, duration, kill, resource trail) is a defect, never a trade-off.
- **The deployment's size is not the design.** Few rows, a small instance or low traffic describe
  today; "small enough today" is never an argument. Judge whether the work grows with the data and
  what bounds it.
- **Deprecated usage and printed warnings are defects** (tests, build, install, CI): move to the
  supported replacement or the announced default, and upgrade or replace a dependency calling
  deprecated code (a narrow ignore only for an unfixable third-party defect). A check a library warns
  it will enforce is deprecated usage while off. Behavior the replacement changes (a stricter check, a
  refused token, a new sign-in) is part of the fix, never put to the user; stored rows convert. Only a
  step only the user can take goes to them.
- A missing safeguard is not a defect unless its absence is an exploitable security finding.

### Noticed defects and vulnerabilities

- **A noticed defect is always fixed**, wherever it lives (shared component, owned library, another
  owned repository); never deferred, noted or asked about. A suspected defect you can confirm by a run,
  walkthrough or measurement is investigated now and fixed if confirmed. One the change introduced or
  the requested behavior needs stays on the change at any size; any other goes on the side pull
  request.
- **A security vulnerability is fixed now**, whoever found it and however old the code, with a test
  reproducing the attack first where one can exist. Trace every attack path across layers; trace a
  possibly exploitable shape to an attacker or rule it out in the same run. Close it by enforcing the
  access the product already intends, with every mitigation within reach; report a step only another
  party can take (rotating their credential) as a gate with owner and next action. Never offer it as
  an option, defer it, leave a hardening note or recommend a later audit.

## Side Work And The Size Budget

Read [side work](references/side-work.md) before placing, deferring or widening work. In short:

- Unrequested work the task doesn't need (warnings, upgrades, cleanup, other noticed defects) goes on
  the session's side pull request (`github.md`).
- **Incidental cleanup** (duplication, dead code, a misplaced helper, a one-implementation
  abstraction, layout) is done where met, one hop from the requested change.
- **Significant unrelated cleanup is asked first** (a defect never is: fix it), through the question tool with its scope: work as
  large as the change itself, a sweep across areas the task doesn't touch, a refactor of another
  system, or a toolchain, runtime or repository-wide dependency upgrade. Build it only on a yes;
  record a no with `defer-scope`. Upgrade dependencies only when the task or a failing check needs
  it, with one update command.
- Otherwise defer only for an external blocker or the user's decision.
- Only the user's words widen scope ("widen scope", "clean up what you find").
- **A better shape is proposed, never swept in**; it is built only on approval.

## Product Choices

Read [product choices](references/product-choices.md) before proposing or deciding anything a reader
sees: visible reach, fitting content, existing text and trade-offs.

- **Fixing an issue doesn't authorize a new product experience.** A product choice changes what the
  product does or offers: what a feature does or shows, who a surface serves, the steps or quantities
  a reader meets, a new layout, control or surface, scope, a workaround for the user's constraint,
  anything touching security, disclosure or authorization. Find the instruction or standing guidance
  that settles it; otherwise show alternatives with a recommendation and ask before building. Argue
  from usefulness to the product and its users, never from the fact a behavior exists.
- **Decide, build and report instead:** how the work is built and verified (implementation, test
  data, fixtures, seeds, walkthrough routes, tooling, a new method for a failed plan step); a routine
  presentation detail (alignment, spacing, size or tone on the existing scale, placement among
  established positions, wording of an added message, a small confined layout adjustment) unless the
  user decided it or said such details are theirs; closing a vulnerability within the established
  pattern; moving off a deprecated API; a game's design.
- Preserve established behavior outside a focused request: what loads on open, what an action does,
  what information is shown.
- Never silently reclassify a condition, reinterpret a rule, hide a conflict or narrow the work to
  dodge the conversation. Keep the issue open while its decision waits, and keep independent work
  moving.
- **A correction to one screen** with a reason holding wherever the shape appears, or a request to
  codify it, fixes every page with that shape in the same pass and becomes a rule. Without one it
  applies to that page; list the others for the user.
