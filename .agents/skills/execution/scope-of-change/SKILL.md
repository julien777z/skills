---
name: scope-of-change
description: "What a change takes on and which of its choices go to the user. Read before planning, fixing, reviewing or gating a change, when a check fails or work turns up a problem, and before putting a decision to the user: failing checks, how far a fix reaches, design repairs over workarounds, third-party package issues, side work and when to ask before it, deferrals, and product choices versus routine details."
short_description: 'Decide what a change fixes, carries and leaves, and which of its choices go to the user.'
user-invocable: false
---

# Scope Of Change

A change fixes the whole defect and every defect it meets, hides nothing, puts unrequested work
on the side pull request, and asks the user only the choices that are theirs.

## Encountered Issues

For a failing check, read [failing checks](references/failing-checks.md) first: classify it against the default branch and fix every finding of a required
check on the pull request. **Never loosen, disable, rescope or ignore a check to turn it green.**

## Scope Follows The Defect, Not The Request

- **Scope is the whole shape of the problem**, not the files the request named; a symptom is where
  the defect surfaced. Find the boundary from the failed behavior, the violated invariant and the
  mechanism producing it. Repair every affected implementation, sibling path, parallel copy,
  consumer, generated contract and retained-data migration in the same change. Mechanisms that only
  share a directory, naming or a quality rule are not one defect.
- Fix and validate every defect remaining in the task, even one predating it. Follow evidence through
  callers and owners, no further.
- A reported example is evidence, not the boundary: trace the same decision's other modes and
  consumers. When the user says an action applies to everything, include every sibling
  control performing it, through confirmation and result. Ask about an unclear exception or sibling.
- **A parallel copy gets one owner**, chosen by the fewest-mechanisms test across repositories; move
  every consumer onto it and delete the copies.
- **Repair the design that causes the defect, never work around it.** Trace from the entry point to
  the component that decides. If an owned contract, model, flow, configuration or release procedure
  can't express the intended behavior, change it and its callers; caller count is a cost, not a
  reason. Never invent an entity, identity, scope or state to fit the old shape; a guard, fallback or
  special case must represent a supported case at its owning boundary. A need for a workaround (a
  pause that refuses or stops requests, a rollout or migration gap, a second release, a reader
  tolerating a value an owned writer should supply, a shim, a flag) shows such a flaw, fixed where it
  lives: a workaround keeps the flaw and adds a mechanism to remove. Never offer one; ask the user only
  between designs needing none, about the fix's scope or authority, or a product choice it makes. The
  repair meets `pre-production`'s Target Contract.
- The bar is the cleanest result, not the smallest diff; effort never justifies parallel mechanisms.
  Include local refactoring that simplifies the affected owner and its consumers once its full change
  is traced, but don't chain cleanups into an unrequested redesign. A requested broad refactor gets
  its stated scope.
- **Existing code earns its place by what it does.** Before editing or carrying any flag, command,
  step, setting or helper through a rewrite, read what it does and search for its uses. Remove one
  serving no requirement, with its callers and docs, and report it; never offer "keep as today". Ask
  only when its purpose stays unclear, saying what it does and what removal changes.
- Read [repairs](references/repairs.md) before standardizing a shared boundary, dropping a stored
  setting's read, adding a limit, preservation step or restriction, or adding a derivative class,
  flag, parallel helper or second declaration, or a config key, compiler option, alias or exclusion
  answering a tool's report.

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
  supported replacement or the announced default, upgrade a dependency calling deprecated code to a
  release that stops it, and move off a package its owner deprecated. A check a library warns it will
  enforce is deprecated usage while off. Behavior the replacement changes (a stricter check, a refused
  token, a new sign-in) is part of the fix, never put to the user; stored rows convert. Only a
  user-only step goes to them. A warning no release fixes follows the next bullet.
- **Our rules govern only what the user controls.** An issue inside a third-party package no release
  fixes (a warning, a type or lint finding, a fault changing nothing the product does) is noted in the
  run's report and the work goes on: a narrow ignore matching its module and message keeps
  warnings-as-errors runs passing; a type or lint finding follows the language rule on third-party
  types. Never investigate further, post upstream or raise it with the user; a security
  advisory stays a vulnerability.
- A missing safeguard is not a defect unless its absence is an exploitable security finding.

### Noticed defects and vulnerabilities

- **A noticed defect is fixed**, wherever it lives (shared component, owned library, another
  owned repository); never silently deferred or noted. A suspected defect a run, walkthrough or
  measurement can confirm is investigated now. One the change introduced or
  the requested behavior needs stays on the change at any size; any other goes on the side pull
  request, asked first when significant ([side work](references/side-work.md)).
- **A security vulnerability is fixed now**, whoever found it and however old the code, with a test
  reproducing the attack first where one can exist. Trace every attack path across layers; trace a
  possibly exploitable shape to an attacker or rule it out in the same run. Close it by enforcing the
  access the product already intends, with every mitigation within reach; report a step only another
  party can take (rotating their credential) as a gate with owner and next action. Never offer it as
  an option, defer it, leave a hardening note or recommend a later audit.

## Side Work And The Size Budget

Read [side work](references/side-work.md) before placing, deferring or widening work: unrequested
work the task doesn't need (warnings, upgrades, cleanup, other noticed defects) goes on the session's
side pull request (`github.md`), and significant unrelated cleanup is asked first.

## Product Choices

Read [product choices](references/product-choices.md) before proposing or deciding anything a reader
sees: visible reach, fitting content, existing text and trade-offs.

- **Fixing an issue doesn't authorize a new product experience.** A product choice changes what the
  product does or offers: what a feature does or shows, who a surface serves, the steps or quantities
  a reader meets, a new layout, control or surface, scope, anything touching security, disclosure or
  authorization. Unless an instruction or standing guidance settles it, show alternatives with a recommendation and ask first. Argue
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
