---
name: roblox-worldbuilding
description: Apply when planning, inspecting, creating, modifying, importing, optimizing or playtesting anything placed in a Roblox world — maps, terrain, water, roads, buildings, rooms, props, environmental meshes or Blender assets, in Studio or through builder scripts — and when handling authored signs or runtime world-space text. A world change is reported finished only after its grounding, blocking, boundary and surface audit passes in Play, and a new map or visual pass only after a fresh-eye review too.
short_description: 'Build and improve Roblox worlds, terrain, structures, props, and assets.'
user-invocable: false
---

# Roblox Worldbuilding

Build worlds that make sense, look intentional and reward exploration. Keep the requested genre;
change existing art, gameplay or visual identity that reads wrong or could be better, without
asking. Apply `luau` to builders and scripts.

Read before working in the area:

- [Map making](references/map-making.md) — composition, routes, scene audit, functional placement,
  terrain and surface joins, frame-relative terrain.
- [Assets and performance](references/assets.md) — Blender, imports, mesh budgets, performance
  defaults, reused-art markers. Read before creating or importing assets.
- [World-space text](references/world-space-text.md) — authored signs and runtime messages in the
  world, whatever renders them.

## Purpose and places

- Before extending a world, identify its role, arrival and exit routes, neighbors, landmarks,
  terrain, inhabitants, activities and traversal.
- Each region has a recognizable identity within one palette and architectural language, and
  plausible geography: roads lead somewhere useful, bridges cross real obstacles, settlements have
  believable entrances and functions.
- **Every playable space is enclosed by a boundary the player can see and cannot cross** — map
  edge, cliff top, open water, void ledge, an interior's open side — closed by something fitting the
  setting (ridge, wall, dense forest, fence, a sea that turns players back). Where nothing solid
  fits, an invisible collision wall sits behind scenery that explains the limit. Any space where
  walking, jumping, swimming or climbing reaches unbuilt space is unfinished.
- Choose one place or several per the game's established architecture. Never hide distant
  production maps as player-visible staging areas. With several places, keep each one's scenery,
  terrain, spawn and exit definitions and build inputs separate, behind a validated registry and
  deliberate transitions. Never create an experience without task authorization.

## Environments

- Vary terrain shape, sightlines, silhouettes, landmarks, architecture, vegetation, lighting and
  the open/enclosed rhythm, with focal areas and quiet spaces between. A larger empty field, random
  scatter or endless copies of one tree is not a design.
- Each district has a useful role and visible connection to its neighbors. Detail supports
  navigation, story or atmosphere and leaves room for movement and the gameplay camera; it never
  blocks an encounter's play space or brings a threat or hazard into a safe zone.
- Inspect approached building faces, roof orientation, doorways, signs, supports, interior scale,
  shorelines and terrain joins.
- Signs state what is true where they hang: an interior's name sign names that room; exit and
  direction signs name their destination. A building's sign is what a town would call it
  ("<owner>'s House", or the shop name alone), never a name from a room's use ("Trophy Room") and
  never a tagline.
- Every decoration fits its setting — kind, materials and wear: weathered and outdoor-made outside,
  indoor furnishings inside. A miners' camp holds a pick rack and ore carts, never a velvet
  armchair. A piece borrowed from another kit goes only where it would belong; when no fitting
  piece exists, make one.
- Judge each object's placement in the whole scene — why there, what it faces and connects to, how
  it's approached and used, its neighbors — and reserve full approach, interaction and exit space
  before decorating. Isolated asset quality, collision checks and working interactions don't prove
  a coherent arrangement.
- Use shared map and model frames and named anchors as `luau` describes; update geometry and its
  gameplay consumers together.

## Accepting a map or visual pass

Before accepting a new map or visual pass, a new or rebuilt interior included, and so before its
pull request merges, run the map-making reference's **Scene audit**, then a fresh-eye review: one
reviewer at `subagent-matrix`'s standard level, given only the audit captures (sibling places side
by side) and the stated art direction or the user's reference, never the build notes. Ask what
reads unfinished, repetitive, empty, off-palette or wrongly turned, and of each prop whether a
player would expect it there; an out-of-place prop is a finding. Fix confirmed findings and
recapture; a finding you'd reject goes to `council` in Ask mode and its ruling is followed.

## World audit in Play

Every placed piece rests on support actually built. Whether pieces float, sink, pass into each
other or the terrain, overlap or step at seams; whether a piece meant to sit inside another does;
whether a standing character's feet rest on one surface; whether edging strays off its edge or
leaves it bare; and whether players walk through pieces is measured by an automated grounding,
blocking, boundary and surface audit in Play with a clean rerun, never judged by eye.

- A clean audit proves only its checks. Where the project's audit lacks one listed here (overlapping
  planes, seam steps, edging, nested pieces), add it before running. It covers the whole world, so
  older defects it finds are fixed with the new.
- The audit tries to leave every place by every route a player has and fails when the player gets
  past a boundary.
- Run it, with a comparison of changed placements against the base (using the project's tools or
  writing one first), before a world change goes to review or gate and before it's reported done. A
  push in progress needs only the fast checks.
- Fix defects in the canonical builder and the saved artwork so a rebuild keeps the repair.

## Walk and verify

- Trace every affected entrance and activity route all the way to the established traversal
  network; a reachable destination or walkable grass doesn't prove the path connects.
- Walk the arrival route, changed connections, bridges, ramps, doors and activity boundaries both
  ways at player height, from several approaches and across camera zoom and pitch: clipping,
  flicker, inaccessible steps, collision snags, misleading paths, bland sightlines, accidental
  views of other maps.
- For major maps or streaming changes, test stream-out and re-entry, destination preloading,
  interiors, missing assets and mobile coverage, and check whole activity footprints avoid
  protected routes.
- Check the saved or rebuilt artifact for terrain, assets, lighting, source and package closure and
  no test fixtures; reopen it when serialization needs proof.
- Report code checks, Studio traversal, simulation, performance and published-client results
  separately.

Sources: [Roblox places](https://create.roblox.com/docs/production/publishing/publish-games-and-places),
[teleporting](https://create.roblox.com/docs/projects/teleport).
