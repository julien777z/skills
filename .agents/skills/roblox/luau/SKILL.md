---
name: luau
description: Apply whenever Roblox Luau source is opened, read, reviewed, created or modified, including scripts, modules, builders, tests, network contracts and tooling configuration. Enforces readable strictly typed code, server authority and exploit-resistant remotes, safe player data and purchases, lifecycle cleanup, shared spatial definitions, and the project's configured checks.
short_description: 'Apply Roblox Luau conventions when reading or changing game code and tooling.'
user-invocable: false
---

# Roblox Luau

Read the repository's conventions and canonical implementation before editing. Reading code does not
require changing it or running the whole suite.

| Read | When |
| --- | --- |
| [Architecture](references/architecture.md) | Changing ownership, composition, ports, networking, environment or secrets |
| [Client security](references/client-security.md) | Writing or reviewing a server handler for anything a client drives: remotes, prompts and detectors, Touched, movement, trades, replicated values |
| [Player data and purchases](references/player-data.md) | Changing saved data, ProfileStore use, or a purchase |
| [Tooling](references/tooling.md) | Running or configuring checks and tests |

The stack is Core/Features with typed server platform ports; Rokit, Wally, Rojo, Blink and `just`;
React Luau with ReactRoblox for UI.

## Readable code

- Follow [Roblox's style guide](https://roblox.github.io/lua-style-guide/): descriptive names,
  expanded statements, small cohesive functions, explicit dependencies, one canonical
  implementation. Split startup, network dispatch, gameplay services, presentation, camera and UI
  when their responsibilities are independent; never hide compressed or brittle code behind a
  framework, and don't impose a large architecture on a small feature.
- Use the checked-in formatter settings. Keep a repository-wide mechanical format separate from
  behavioral changes, and avoid unrelated rewrites in a small fix.
- Separate logical groups with one blank line (imports, module state, functions, guards,
  construction, state changes, animation, cleanup); keep tightly related statements together, such
  as an instance and its properties. Passing a formatter is not proof of readability.
- `--!strict` in new and rewritten runtime modules. Define precise types for profiles, snapshots,
  spatial definitions, props and tagged network unions; refine unknowns at boundaries. Never use
  blanket `any`, disabled diagnostics or broad lint suppression to go green; inspect dependency
  type exports before casting, and fix a missing contract at its owner.

## Server authority

- Authoritative state and rewards live on the server; a client request is an intention. Parse
  unknown input into bounded tagged values, reject non-finite numbers and invalid indices, and
  validate eligibility, session and round identity, ownership, proximity, targets, costs and rate
  limits. Static types do not validate client data.
- Development commands require server-side authorization.
- Separate animation and camera completion from authoritative resolution: missing assets, slow
  rendering or canceled effects never stall gameplay. Keep content definitions, gameplay services
  and client presentation distinct.

## Durable state

- Preserve session ownership, serialized saves, failed-load protection, shutdown saves and
  once-only rewards. Never overwrite a failed load with defaults. Use ProfileStore through one typed
  server-side owner.
- Keep the save contract unchanged unless the task changes it. A save refers to content by a fixed
  save key written once into its definition, never computed from a name or ID, through one lookup
  the content module owns; keys are never changed or reused, and a spec holds every key against a
  frozen list. Every saved-shape change ships a tested append-only migration with a guard test,
  from a game's first saved profile.
- Test persistence with isolated Studio profiles and validation keys.

## Spatial ownership

- Use explicit map IDs; never infer map identity from coordinate thresholds. Named bounds may
  locate a player in a combined test map, but identity stays explicit.
- Author geometry, destinations, navigation, doors, spawns and protected areas relative to named
  map or model frames, shared between builders and runtime. Numeric coordinates are fine as authored
  content; duplicated positions and implicit identity are the problem.
- Movable anchors are named attachments or tagged instances; validate proximity against their
  current server position. Keep stable authored quest destinations when actors move or stream out.
- Check whole protected footprints, not centers. A spatial regression test moves a frame or anchor
  and verifies its consumers together.

## Lifecycle

- Connections, render callbacks, tweens, spawned and delayed work, and camera ownership each have
  an explicit owner and cleanup path.
- Invalidate stale work on unmount, character replacement, streaming removal, encounter exit and
  shutdown; check generation or session identity after every async wait.
- Restore prior state rather than guessed defaults; release held inputs even on failure.

Record a verified reusable Luau or tooling lesson here or in a reference; game-specific rules go in
the project's guidance.
