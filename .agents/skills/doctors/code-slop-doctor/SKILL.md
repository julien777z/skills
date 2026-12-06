---
name: code-slop-doctor
description: Strip the complexity a codebase does not need and code that reads as generated slop — pass-through layers and wrappers, one-case abstractions, fragmented or unbounded use cases, processes holding memory their work does not need, duplicates, divergent siblings, legacy and dead paths, suppressions, censored logs, deprecated usage, hand-written styling in apps, tangled or padded code, prompts held in code, and surplus migrations, build and workflow files, configuration and dependencies. Use to deslop a whole repository or one of its areas, lenses or paths. Run only when the user asks for it.
short_description: 'Remove unneeded layers, duplicates, legacy and dead code, slop, and stale configuration and dependencies.'
---

# Code Slop Doctor

Every layer, abstraction, copy and branch must earn its place by what it does, and every line
should read as a careful author wrote it. Run `doctor-protocol` with this rubric. Every reviewer
reads both lens files whole: [code lenses](references/lenses.md) and
[repository lenses](references/repository-lenses.md).

Follow the repository's migration, test-runner, configuration and deployment skills where it has
them (found by description). The deployment skill is used only to read environments.

## Scope

- Five areas: application; frontend (shared UI packages first, then apps; a scope naming an app
  includes the shared UI packages it consumes); migrations; build, configuration and dependencies;
  tests, audited with the code they test and fixed after it. A test another group's change breaks
  is repaired or deleted in that group, so every wave passes. Skip and report an area the
  repository lacks; a run scoped to a lens or area applies only it.
- Exclude generated code (by the repository's markers) and vendored code.
- Inventory:
  - slots per deployable and kind (entrypoint, app construction, lifecycle, health, config,
    middleware, logging, wiring, data fetching): file and symbol, or `none`;
  - modules: lines, public symbols, concern, and every catch-all (utils, helpers, common, misc);
  - a symbol index: name, kind, signature, first docstring line, module, references split
    application, test and script;
  - use cases: entry point and each owned-operation call per hop. Candidates (several owned calls,
    calls in a loop, list or fan-out, serial awaits without data dependence, unbounded reads) are
    loaded on the running local stack for calls, order and wait (network log, traces); never load
    one the code clears;
  - migration chains: revisions, registries, backfills and hooks, same-name revisions across
    chains, applied state per environment from the real version table, else treated as applied;
  - a configuration matrix by name, never value: settings models (type, default, required), env
    examples, test env, container, CI and deploy manifests, workspace env files, docs, every reader,
    and each hosting environment read through the deployment skill (unreadable is recorded unread,
    never empty). Per defaulted field, whether production on the default gets full behavior; per
    absence default, whether the reader refuses, branches or passes through;
  - per project: manifests, lockfiles, runtime version files, container base images, tools
    workflows install outside a manifest, first-party imports, and every tool invocation in CI,
    scripts and hooks.
- Search for transition words in comments, constants and messages: legacy, compat, fallback,
  deprecated, kept for, formerly, transitional, temporary, cutover, rollout, mixed version, old
  format.

## Pre-pass

Over the whole scope, never filtered to changed lines:

- configured lint and type checks, then one run with complexity rules on (Python: ruff
  `SIM,RET,C90,PLR,ARG` and pylint R codes; TypeScript: Biome's complexity group);
- the repository's duplicate detector over non-test trees at its default similarity;
- dead code: vulture with and without test roots; knip;
- dependencies: deptry or knip for unused, undeclared and transitive; outdated through the package
  manager, runtime version files and container `FROM` against newest stable; audit advisories;
  commit-hash pins in workflows, manifests and checkouts;
- one-call wrappers and single-implementation abstractions with caller and implementer counts
  across the tree (an AST script in the run's files: Python `ast`, ts-morph);
- the import graph (import-linter or pydeps, madge) marking every edge into an executable;
- suppressions per file: `type: ignore|pyright: ignore|noqa|pylint: disable|@ts-ignore|@ts-expect-error|biome-ignore|eslint-disable|Any|cast(`;
- warnings from the baseline output (never rerun suites with warnings as errors to find them);
- env reads outside settings modules (`os.environ|os.getenv|process.env|import.meta.env`) and
  one-machine paths (`/home/ /Users/ /tmp/ C:\`) in committed files; migration replay and drift
  check; hand-written styling count per app;
- memory footprint (**Memory Footprint**): every long-running deployable (server, worker, frontend
  server) started in a container from its production image and start command with example
  configuration; resident memory after startup and again after the first request of each route or
  job that loads code on first use, beside its declared instance memory; and the module-load profile
  ranked by memory (Python: a `tracemalloc` snapshot after startup grouped by file, `python -X
  importtime` only for load order; Node: a heap snapshot after startup).

Measures: lines and files per project; exported symbols; dependencies declared, outdated and with
advisories; suppressions; duplicate pairs; lint and type findings; dead, wrapper and
single-implementation candidates; files past the size limit; warnings; env reads outside settings;
styling counts; each deployable's memory after startup and after first use beside its instance
memory; calls and wait per changed use case.

## Reviewers

Partitions never span two areas and follow ownership inside one. The cross-cutting reviewer owns
the whole-repository checks from the inventory: helpers and declarations matched across
partitions, implementer and consumer counts, slots and kinds compared across deployables and
languages, defaults against producers, chains and registries, deployment columns against settings
models, one name on two models, one package pinned differently, a check one project runs and its
sibling lacks.

The final review tries to reach each removed layer, branch, alias and operation from a live caller;
confirms merged operations return only what every run needs, authorize each item and field as the
replaced ones did, and make no use case wait longer; finds no import of a moved path; replays every
touched chain and checks stacked corrections kept downgrade and survivorship coverage; challenges
revisions kept as applied without version-table evidence; confirms removed config names and
packages have no reader, retained packages have one, regenerated lockfiles resolve and styling
counts are zero; re-measures each deployable's memory the run changed in the same container with the
same command; re-reads deployment columns for fields kept as local tools; and reruns each
rewrite's covering check.

## Boundary

- Each fix names the surviving owner, every moved caller and importer, and what is deleted; its
  proving check is the Behavior Kept covering check.
- Restructuring is ordinary work: merges, moves, renames and regroupings land with every importer
  updated and no old path left. No finding is too small.
- Breaking an owned contract to remove slop is ordinary (`pre-production`); never narrow, shim or
  drop a removal to keep an owned shape. Data left in an old shape follows `pre-production` and the
  migration skill. A contract a consumer outside the user's control speaks stays and is reported.
- Fix the reader or the writer, never both. A tolerance hiding a wiring defect is a confirmed
  defect. Unsupported historical records are never findings and get no fallback.
- Migration corrections follow the migration skill's rule on applied history, stacked when applied
  state can't be established; a data-loss path with no recovery is reported as a blocker.
- An even split between equally fit sibling structures goes to the one leaving the fewest
  mechanisms and moving the fewest importers, stated in the pull request.
- Docs, contract models and the deep test audit belong to other doctors and are named, not fixed.

## Report

Per area and lens: findings and pre-pass tools run; slot tables before and after; modules changed
and layers removed with their importers and callers; use-case calls and waits before and after with
merge decisions; duplicates and their owner; suppressions removed and the guard rule; warnings and
deprecations cleared; per chain, heads, corrections and coverage; build, CI and root changes by
broken bullet; matrix changes, environments read or unread, and each field's outcome; dependency,
runtime, image and pin changes with lockfile commands and held-back packages; styling counts;
each deployable's memory after startup and after first use, before and after, with each fix's saving;
Reads As Slop rewrites by check; covering checks before and after, and tests written first.
