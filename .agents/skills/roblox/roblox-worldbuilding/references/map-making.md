# Map Making

## Composition and traversal

- Set a small visual language (palette, materials, architecture, vegetation, silhouettes,
  landmarks). Detail arrival and main routes first.
- The arrival view shows the first activity with its route reading as the way in. Previews of later
  goals (a gate stating its requirement, a distant landmark) may share the view without competing;
  mark the current route, and keep later-stage features inert and harmless from the start area.
- Compose at normal camera height: varied clusters, contours, paths, landmarks, foreground detail
  and quiet resting spaces, keeping routes readable and room for movement and camera.
- Detail the faces players approach — no blank walls on the main path — and check roofs, gables,
  windows, doors, trim and ground transitions both ways.
- Every access path meets both its destination threshold and a real connected route edge. Never
  stop a connector at an arbitrary length, clamped coordinate or nearby point; an intentional break
  needs a visual purpose and a navigable continuation.
- Derive connector endpoints from canonical entrance anchors and the receiving route's real
  geometry (width, curve, slope, elevation); recompute when an endpoint, building orientation or
  the network changes, and inspect joins in the saved or rebuilt scene.
- Check visual continuity apart from reachability: walk each route both ways with no unintended
  detour, grass crossing, jump or drop, and inspect endpoint joins and seams at player height.
  Record gaps even when pathfinding succeeds.
- Inspect boundaries across the full zoom range: distant islands, tutorial areas and staging
  platforms must not become scenery. Check the real Atmosphere and lighting in Play, never a fog
  value alone.
- Walk bridges and ramps: flush decks, collision covering the route, side rails, and a hidden
  foundation or collision surface where characters could pass under, swim or get stuck.
- Put thin posts on the shoulder, never in the road, where they snag players and pathfinding.
  Ground props on generated terrain against a raycast of the rendered voxel surface, not the
  analytic height; for imported meshes with kept rotations use real bounds and world axes.
- Place encounters, collectibles and waypoints in their intended areas; follow bridges and gates
  with authored route nodes or pathfinding. An arrow straight through an obstacle isn't navigation.
- Keep requested activities inside the explorable map; a separate scene gets a deliberate
  transition and way back. Never move gameplay silently to an off-map development platform.
- Wayfinding is readable from the walking route before the choice or destination: validate each
  approach with the normal gameplay camera on the route, setting orientation, setback, height and
  reading distance together, supports and scenery clear. Where a sign can't do it, use another
  presentation in the game's visual language.
- Larger maps have distinct connected areas with believable transitions; enable streaming when the
  scale warrants. Exclude content from introductory or restricted areas spatially, never by
  scattering unusable interactions.

## Scene audit

- **Repetition.** Count instances per asset over the map and per region; report top assets and
  shares. Anything repeated hundreds of times gets at least three variants, with scale, rotation and
  tint varied in a set range.
- **Primitive stand-ins.** In every space players enter, interiors included, list structures and
  furnishings built from plain primitives in one smooth material, count them against modeled meshes
  in the same view, and compare with the art direction. Where it expects modeled detail, replace
  them with kit pieces or meshes, focal and arrival areas first.
- **Ground.** Large open areas carry more than one terrain material and some height variation,
  broken by paths, edges and clusters. One flat material to the horizon is an empty field.
- **Sibling places.** Lay captures of same-kind places (village houses, dungeon rooms) side by side.
  Each needs its own floor plan, structure, materials, lighting and centerpiece; a shared builder is
  fine only when its parameters change plan and structure, not just colors.
- **Fronts.** List every object with a front (sign, bench, fireplace, notice board, statue, stage)
  and confirm it faces what it serves; move, rotate or replace it otherwise.
- **Stamped treatments.** Count each accent applied to a kind of thing (door ground patch, crossing
  planter, roof trim); one every instance carries reads as generated. Choose accents per place and
  give each entrance its own designed approach.
- **Light and palette.** Capture arrival and each region from the gameplay camera under runtime
  lighting and time of day, with runtime terrain loaded, against the art direction. Lighting that
  buries a bright palette fails.

## Functional placement

- Choose each object's location, orientation, scale, support and neighbors together. Interactive
  objects need recognizable approaches tied to routes, standing space and clear arrival and
  departure directions; decoration supports the scene's use and hierarchy, not just fills space.
- Reserve space to approach, operate, animate, arrive and leave, with character and camera
  clearance. Disabling collision doesn't fix a visual obstruction or a placement that contradicts
  apparent use. Keep an unusual obstructed arrangement only when its purpose reads.
- Barriers, fields and effects show their source, purpose, extent and active state through shape,
  material and placement; a translucent primitive alone doesn't. Inspect them from walking and
  gameplay cameras, both sides and overlaps. Trigger volumes, collision proxies, debug planes and
  helpers stay invisible in player builds.
- State-dependent effects appear and clear at the right moments, after interruption, rejoin and
  streaming too; an unexplained pane or lingering effect fails.
- A broken, shattered or destroyed object leaves view as it breaks (pieces fall, fade or hide; no
  intact or cracked copy stays). A client-side hide is enough where nothing depends on it.
- Review the assembled scene from each normal approach while doing its activities; after moving or
  adding an object, recheck neighbors, sightlines, routes and clearances. Record this review apart
  from functional tests, and fix unexplained placements before passing it.

## Terrain, paving, and adjoining parts

Visible intersections are map defects even when compile and gameplay checks pass; keep intentional
embedded foundations, overlaps and terrain variation.

- No two objects pass into each other unless meant. Clearance is measured from full extent (a
  tree's whole canopy, a sign's board, a turning part's sweep) and kept by the placement or scatter
  rule. The audit flags every unintended intersection — piece against piece, and terrain against a
  piece sampled over its whole surface, top and sides, hanging and floating pieces included — and
  each is fixed where it was placed.
- A piece meant to sit inside another (torch in sconce, candle in holder) sits inside it, and the
  audit checks it.
- A built space shows no gap into unbuilt space: walls meet each other, the floor and the roof or
  ceiling, and sky or terrain shows only through designed openings. An opening players see into
  (cellar stair, dungeon mouth) shows a lit, readable interior, never a flat black hole.
- Inspect the whole footprint and perimeter of circular plazas, disks, pools, steps, thin slabs,
  roof edges and terrain-touching parts, not only centers.
- Trace clipping to its source (solid terrain, grass, a plant or mesh, intersecting parts,
  near-coplanar faces) and fix the geometry, material or placement, never hide it with lighting or
  a camera limit.
- Clear or grade terrain under paving with margin for voxel interpolation; use a non-grass material
  under hard surfaces; prefer local edits that keep water, landscaping and contours. Never remove
  vegetation globally for one plaza.
- Thin parts get a deliberate foundation and clearance: no exposed undersides, unsupported rims,
  holes or floating slabs. Thicken below the walking surface rather than raising the top.
- **Pieces rest on built support, never at a builder-calculated height.** Builders mark pieces for
  grounding, and one pass grounds them after the terrain and every builder's parts exist:
  open-ground pieces drop to the terrain (left out if they'd land on a path, under a root, or more
  than 3 studs from placement); pieces on a structure rest on the surface under them; water pieces
  float at the surface; hanging pieces are marked hanging and left. Pickups may hover slightly;
  every other base meets its support. Plants rest on stem bottoms, not the bounding box.
- Paving and flat-based pieces meet the ground across their whole footprint. On slopes, paving
  steps or tilts or the terrain is graded, with no edge above the ground beside it beyond its curb;
  too steep gets steps or a ramp. A flat-based resting piece (mailbox, crate, statue base) stands on
  a flat spot, shaped base or graded pad, wholly on one support and set back from edges. The audit
  samples under the whole base — corners and center at least — and fails on any open air.
- Walkable seams are flush, and no two overlapping surfaces share a plane. A surface ending on
  another is shaped to its edge, with no straight cut line. Near-coplanar overlaps (part or terrain)
  z-fight, so lower, trim or remove one; the visual check moves the camera across each seam.
- Roads, ramps, curbs and circular edges form continuous walkable approaches that blend the grade,
  with no trench or bare ring. Edging strips run parallel and flush along the whole edge through
  every bend, built from that edge's geometry, never by eye or at a fixed angle. Use real bounds and
  terrain raycasts, not mathematical centers or analytic heights.
- Fix both the canonical builder or source and the saved map: run the builder over affected areas,
  save the area, asset or terrain files, and verify a fresh `rojo build` so the defect doesn't
  return.

## Spatial rules and inspection

- Where a game defines protected traversal areas, share their real geometry between scenery and
  gameplay; validate whole activity footprints and moving NPC body bounds, apply trigger
  exclusions, and after moving an activity area update its geometry and rewalk the routes.
- For a local geometry repair, walk repaired surfaces and joins both ways and orbit at low, normal
  and elevated angles, checking the perimeter for grass, flicker, gaps, floating edges and snags;
  recheck neighbors. Record views of the saved or rebuilt scene, not the edited viewport.

## Frame-relative terrain and scenery

- Keep analytic height and material functions in map-local coordinates, fixed noise phases
  included; convert at the terrain writer and scenery boundary.
- Heightfield terrain supports upright translation and yaw and rejects pitch and roll unless
  implemented. A yaw-rotated terrain volume needs an enclosing voxel archive plus an empty-corner
  mask.
- Use canonical house and door definitions for planting exclusions and approaches, never duplicated
  lists.
- Give procedural generators a per-build seed. Compare generated positions, rotations, sizes,
  appearance and collision before and after refactors, and test translated or rotated frame
  consumers in temporary folders without clearing saved terrain.
- A builder change reaches saved areas only once they're rebuilt, or edited and saved; deliberate
  world regeneration is separate from an ordinary build.
