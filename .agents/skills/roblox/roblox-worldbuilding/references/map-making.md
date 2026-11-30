# Map making and surface integration

Apply this guidance to the requested genre and map.

- [Composition and traversal](#composition-and-traversal)
- [Scene audit](#scene-audit)
- [Functional placement](#functional-placement)
- [Terrain, paving, and adjoining parts](#terrain-paving-and-adjoining-parts)
- [Spatial rules and inspection](#spatial-rules-and-inspection)
- [Frame-relative terrain and scenery](#frame-relative-terrain-and-scenery)

## Composition and traversal

- Establish a small visual language: palette, materials, architecture, vegetation, silhouettes, and focal landmarks. Detail the player's arrival and main routes first, then connect the rest of the world coherently.
- Compose the arrival view so the first activity is in sight and its route reads as the way in. A preview of a later goal, such as a gate stating its requirement, a distant landmark or a locked doorway, can share the view without competing with it. When features meant for later stages share the arrival view, mark the current route so they are not mistaken for it, and keep those features inert and harmless from the start area.
- Compose views at normal camera height. Use varied tree/building clusters, terrain contours, paths, landmarks, foreground detail, and quieter resting spaces. Keep routes readable and preserve space for movement and gameplay cameras.
- Detail the faces players actually approach. A building can appear finished from one side while presenting blank walls on the main path. Check roof orientation, gables, windows, doors, trim, and ground transitions in both directions.
- Treat entrances, branches, crossings, and the main traversal network as connected routes. Every intended access path must meet both its destination threshold and an actual connected route edge. Do not stop a connector at an arbitrary length, clamped coordinate, or nearby point and assume the remaining gap is acceptable. Intentional broken routes, dead ends, or unpaved transitions need a clear visual purpose and navigable continuation where gameplay requires it.
- Derive connector endpoints from canonical entrance anchors and the receiving route's actual geometry. Account for width, curve, slope, and elevation so surfaces meet across a usable walking corridor. Recompute affected connections when either endpoint, the building orientation, or the network changes; inspect the joins in the saved/rebuilt scene.
- Verify visual continuity separately from reachability: walk each affected route from the network to its destination and back without an unintended detour, grass crossing, jump, or drop. Inspect both endpoint joins and intermediate seams at player height. Record any gap even when pathfinding reaches the destination; an isolated building screenshot does not validate its connection.
- Inspect boundaries from the full supported zoom range. Distant islands, tutorial areas, and staging platforms should not become accidental scenery. Separate distinct spaces sufficiently and enclose them intentionally; do not rely on a fog value without checking the active Atmosphere/lighting configuration in play.
- Verify bridges and ramps with real walking. Decks should connect flush to approaches, collision surfaces should cover the route, and rails should run along the sides. A decorative bridge above water may still let a character pass underneath, swim, or become stuck. Use an appropriate hidden foundation/collision surface when the geometry needs it.
- Check small decorative blockers too: a thin lamp post in a road can snag both players and a pathfinding driver. Place posts on the shoulder. For generated terrain, ground props against a raycast of the rendered voxel surface; the analytic height can sit noticeably above it. For imported meshes with retained rotations, use their actual bounds and world axes when fitting or grounding them.
- Place encounters, collection objects, and navigation waypoints in their intended areas. Follow bridges and gates with authored route nodes or suitable pathfinding. A direct arrow through an obstacle is not usable navigation.
- Keep requested activities inside the explorable map. If a separate scene is intentional, give it a deliberate transition and return path. Do not silently move gameplay to an off-map development platform.
- Place wayfinding information where it is visible and readable from the intended walking route before the relevant choice or destination. Validate each expected approach direction using the normal gameplay camera while staying on the route; a close-up from a specially chosen angle is not acceptance. Set orientation, setback, height, and reading distance together, keeping supports and scenery clear of the message. Choose one or multiple readable faces according to the approaches served. If physical signage cannot communicate reliably there, use another presentation suited to the game's visual language rather than requiring players to leave the route or hunt for the readable side.
- Apply [world-space text inspection](world-space-text.md) to authored signs and runtime messages placed in the map.
- Give a larger map distinct, connected areas with believable transitions in terrain, materials, buildings, and vegetation. Detail should support each area's role and guide exploration; scattered repeated props do not substitute for composition.
- Enable streaming when the map's scale warrants it.
- Exclude content spatially when it does not belong in an introductory or restricted area instead of scattering unusable interactions through that area.

## Scene audit

The qualitative criteria above pass easily in prose and fail in the scene, so measure them before
accepting a map or a visual pass:

- **Repetition.** Count instances per mesh or model asset across the map and per region. When one
  asset makes up a large share of a category, such as a single tree model forming most of the
  vegetation, add variants of that asset — at least three shapes for anything repeated hundreds of
  times — and vary scale, rotation and tint within a deliberate range. Report the top assets and
  their shares.
- **Primitive stand-ins.** In every space a player enters, an interior included, list the
  structures, furnishings and props built from plain primitive parts in one smooth material, such as
  a box house with flat colored panels for windows or a bed made of three blocks, and count them
  against the modeled meshes in the same view, then compare the space with the art direction the
  game states or the reference the user gave. Where that direction calls for modeled detail, replace
  them with modular kit pieces or meshes, focal and arrival areas first; a space that still reads as
  built from blocks against it fails the pass however well it is arranged.
- **Ground.** Large open areas carry more than one terrain material and some height variation,
  with paths, edges and clusters breaking them up; one flat material from the camera to the
  horizon is an empty field.
- **Sibling places.** When a pass builds several places of one kind, such as houses in a village,
  cabins at a campsite or rooms in a dungeon, lay their captures side by side and compare them as a
  set. Each place's purpose shows in its own floor plan, structure, materials, lighting and one
  centerpiece; places that share one shell and differ only in tint, signage or the loose props
  read as one room repeated, however well each is furnished. A shared builder is fine when
  its parameters change the plan and structure, not only the colors.
- **Fronts.** List every object with a front, such as a sign, bench, fireplace, notice board,
  statue or stage, and confirm from the captures that each front faces what it serves: the space
  players stand in or approach from, or the view or centerpiece it is placed for. A front turned
  to a wall or to nothing is moved, rotated or replaced before the pass is accepted.
- **Stamped treatments.** List each accent or piece of set dressing applied to a kind of thing,
  such as a ground patch at a building's door, a planter at a crossing or trim along a roof, and
  count how many of that kind carry it. One every instance carries by default reads as generated:
  choose accents per place, where they fit its setting, such as a worn shortcut or a garden bed,
  and reach each entrance by its own designed approach from the route that serves it.
- **Light and palette.** Capture the arrival area and each region from the gameplay camera under
  the lighting and time of day players see at runtime, with runtime-loaded terrain present, and
  compare the result with the game's stated art direction or the reference the user gave. Lighting
  that buries the palette in dark or desaturated tones fails a bright or colorful direction even
  when every asset is right.

## Functional placement

Place each object for a legible gameplay, environmental, or compositional purpose.
Choose its location, orientation, scale, support, and neighboring objects together.
Interactive objects need recognizable approaches connected to the intended routes,
usable standing space, and clear arrival and departure directions. Decorative objects
must support the scene's use and visual hierarchy rather than merely fill empty space.

Reserve the space needed to approach, operate, animate, arrive at, and leave an object,
including character and camera clearance. Check this space against nearby props,
architecture, terrain, and other interactions. Disabling collision does not resolve
a visual obstruction or a placement that contradicts the object's apparent use.
Keep deliberately obstructed or unusual arrangements only when their purpose is
understandable and consistent with the intended gameplay.

Visible barriers, fields, and other effects must communicate their source, purpose,
extent, and active state through their shape, material, placement, and appropriate
visual cues. A translucent primitive alone does not establish that meaning. Inspect
them from normal walking and gameplay cameras, including both sides and views where
they overlap characters or other transparent surfaces. Keep trigger volumes, collision
proxies, debug planes, and other technical helpers invisible in player builds. Verify
state-dependent effects appear and clear at the intended moments, including after
interruption, rejoin, and streaming; an unexplained pane or lingering effect fails
visual acceptance even when it does not block movement.

An object that breaks, shatters or is destroyed leaves the player's view when it
breaks: its pieces fall away, fade or hide, and no intact or cracked copy stays
standing. Where nothing else depends on the broken state, a client-side hide for
that player is enough and needs no saved state, even though the object
returns whole when the player rejoins.

Review the assembled scene from each normal approach and perform its intended
activities in context. Check both individual placements and their relationships;
objects that work separately can form an incoherent or obstructed scene together.
After moving or adding an object, recheck its neighbors, sightlines, routes, and
interaction clearances. Scene acceptance must record this review separately from
functional tests; move, reorient, or remove unexplained placements before passing it.

## Terrain, paving, and adjoining parts

Treat visible intersections as map defects to repair during the affected visual pass, even when compilation and gameplay assertions pass. Preserve intentional embedded foundations, overlaps, and terrain variation.

- **No two objects pass into each other unless the contact is meant**. Vegetation, props, built pieces and moving parts
  keep clear of every solid around them, measured from their full extent, such as a tree's whole
  canopy, a sign's board or a turning part's whole sweep, never from a trunk, a post or a center,
  and the placement or scatter rule that set them keeps that clearance. The audit flags every
  unintended intersection across the world, built piece against built piece included, and each
  is fixed where it was placed: moved, reshaped or removed.
- **A built space shows no gap into unbuilt space.** Walls meet each other, the floor and the
  roof or ceiling, so sky, terrain or empty space shows only through an opening designed as one,
  such as a window or a doorway. An opening a player can see into, such as a stair down to a
  cellar or a dungeon mouth, shows what lies beyond it, lit enough to read, never a flat black
  hole.
- Inspect the entire footprint and perimeter of circular plazas, disks, pools, steps, thin slabs, roof edges, and other parts touching terrain or geometry. Checking only the center misses grass wedges at curved edges and crossings at road joins.
- Trace the actual source of clipping: solid terrain, decorative grass, a placed plant/mesh, intersecting parts, or nearly coplanar faces. Fix the relevant geometry/material/placement rather than concealing it with lighting or a camera restriction.
- Clear or grade terrain beneath paving with enough margin for the voxel surface's interpolation. Use suitable non-grass material under hard surfaces when needed to prevent blades protruding. Prefer a local terrain edit that preserves nearby water, landscaping, and contours. Do not globally remove vegetation to fix one plaza.
- Thin parts need a deliberate foundation and clearance. Avoid exposed undersides, unsupported rims, holes, or floating slabs. Increasing thickness below the intended walking surface can help; simply raising the top can create an unintended step and leave the original terrain collision unresolved.
- **Every placed piece rests on the support actually built, never at a height a builder calculated.** A calculated ground height drifts from the terrain and parts the place ends up with, and the piece floats or sinks. Builders mark each piece for grounding instead, and one pass grounds them all once the terrain and every builder's parts exist: a piece on open ground drops onto the terrain, and is left out where it would land on a path, under a root or more than 3 studs from where it was placed; a piece set on a structure rests on whatever surface lies under it; a piece on water floats at the water's surface. A piece that hangs, such as a lantern from a beam, is marked as hanging instead, and grounding leaves it where it was placed. A pickup may hover a little above its support so it reads as collectible; any other piece's base meets the support. A plant rests on its stem bottoms, never on its bounding box.
- **Paving and every flat-based piece meet the ground across their whole footprint.** On a slope, paving steps or tilts with the grade, or the terrain is graded to it, so no edge stands above the ground beside it beyond its curb; a grade too steep to walk gets steps or a ramp. A flat-based resting piece, such as a mailbox, a crate or a statue's base, stands on a flat spot, a base shaped to the slope or a small graded pad, and rests wholly on one support, set back from its edge, never with one side hanging over falling ground or a foot over the edge onto another surface. Grounding by its lowest point alone leaves the rest of it floating, so the audit samples under the whole base, its corners and center at least, and fails a piece when any sample finds open air beneath it.
- **No ground passes through a piece above its footing.** The grounding check tests terrain against a piece's whole surface on both faces, wherever the ground can reach it, never only under its lowest point, and exempts no piece for not resting on anything. A piece meant to sit in something, such as a plant in a tub or a post in a footing, is checked to sit inside it.
- **Walkable seams are flush, and no two overlapping surfaces share a plane.** Where paving pieces, a path and a floor, or a slab and the ground meet, the walking surface carries on with no step and no piece lying on top of another. Where one surface ends on another, such as a walkway meeting a round square, its end is shaped to the other's edge, so the two read as one surface with no straight cut line across it. Overlapping faces on one plane, or nearly so, part against part or part against terrain, shimmer as the camera moves, so one is lowered, trimmed or removed; a still capture can hide it, so the visual check moves the camera across each seam.
- **Fit adjacent roads, ramps, curbs, and circular edges into continuous walkable approaches, and run every edging strip along its whole edge.** Blend the surrounding grade; do not leave a trench or conspicuous bare ring as the fix. An edging strip, such as a curb, border or trim, runs parallel and flush with the edge it lines, with no stretch of that edge left bare and through every bend, built from that edge's own geometry, never placed by eye or at a fixed angle. Check actual imported bounds and terrain raycasts rather than assuming mathematical centers or analytic terrain heights match the rendered surface.
- Correct both the canonical builder/source and the saved map: run the builder over the affected areas and save those area, asset or terrain files, then verify a fresh `rojo build` of the place so the defect does not return on rebuild.

## Spatial rules and inspection

If a game defines protected traversal areas, share their actual geometry between scenery and gameplay. Validate whole activity footprints and moving NPC body bounds, not just center points, and apply the game's intended trigger exclusions. After moving an activity area, update its authored geometry and rewalk the affected routes. This is a geometric technique; it does not make every game's roads safe.

For a local geometry repair, focused desktop coverage is normally sufficient; broaden coverage for new maps, substantial changes, or device-specific concerns according to the selected test scope. Walk across repaired surfaces and joins in both directions, then move the camera around them at low, normal, and elevated supported angles. Inspect the perimeter as well as the main approach for grass penetration, flicker, gaps, floating edges, and collision snags. Fix defects found in that pass and recheck their immediate neighbors. Record representative views of the actual saved/rebuilt scene, not only the currently edited viewport.

Use normal-input coverage for affected routes. Use [Blender and imported assets](blender-assets.md) for Blender/import details; keep those procedures canonical there.

## Frame-relative terrain and scenery

Keep analytic height/material functions in map-local coordinates, including fixed noise phases. Convert at the terrain writer and scenery boundary. Heightfield terrain should explicitly support upright translation/yaw and reject pitch/roll unless the generator implements them. A yaw-rotated terrain volume needs an enclosing voxel archive plus a mask for empty corners; transforming only its minimum and maximum is insufficient.

Use the canonical house/door definitions for planting exclusions and approaches as well as visible architecture. Duplicated convenience lists can leave vegetation behind when the map moves. Give procedural random generators a per-build seed so repeating generation is reproducible. Compare generated part positions, rotations, sizes, appearance, and collision before/after refactoring, and test translated/rotated frame consumers in temporary folders without clearing the user's saved terrain. A builder change reaches the saved areas only once they are rebuilt, or edited and saved; deliberate world regeneration is a separate operation from an ordinary build.
