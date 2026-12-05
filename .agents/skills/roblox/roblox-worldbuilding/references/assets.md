# Assets and Performance

## Blender and imports

- Use Blender for original editable meshes when they improve silhouettes and cohesive detail. Keep
  the `.blend` source, export recipe, asset identity and measured geometry counts; inspect a render
  or contact sheet before import.
- Set scale, origin and pivot, material names, normals and object names before export; verify real
  bounds after import.
- Prefer named material pieces. FBX can drop Blender colors, so inspect the Studio MeshParts,
  repair colors, materials or textures explicitly, and recheck.
- Keep the imported library separate from generated scripts and scene placement, with ownership and
  asset-ID metadata. Reimports can change IDs or grouping and need another permission and loading
  check.
- Import through Studio's supported pipeline under the intended creator. Editor or cached loading
  doesn't prove the published experience can load it: the mesh, texture, audio and animation
  permission check in the published experience is live-only and goes back to the caller.
- Never ship scripts embedded in catalog or model imports because the geometry is useful; inspect
  imported executable content and keep only intended, understood game code.
- Confirm the final Studio import matches the intended materials, scale and silhouette.

## Mesh budgets

- Keep triangles low for each mesh's visible purpose and repetition: detail on silhouettes and
  focal objects, simple repeated and background props. Never treat Roblox's import maximums as a
  budget; agree one from target devices and visible density, and record real triangulated counts
  per asset and per representative scene.
- Remove hidden faces, needless edge loops and excess subdivision while keeping normals, UVs,
  outline and deformation; inspect the exported triangulated result, not Blender's quad count.
- Use texture or material detail instead of geometry where convincing at player distance; keep
  texture memory and material splits economical. Avoid one enormous combined mesh that defeats
  streaming.

## Performance defaults

Apply these to every mesh, prop and light as it's built, never after a measured slowdown
([Roblox guidance](https://create.roblox.com/docs/performance-optimization/improve)):

- One upload per distinct geometry, placed as a marker (below). Each use takes its own `Color` or
  `SurfaceAppearance.Color`, never a recolored re-upload; one texture or SurfaceAppearance per prop
  kind.
- Decoration (nothing stood on, stopped by or interacted with): `CollisionFidelity` Box, and
  `CanCollide`, `CanTouch`, `CanQuery` false. A piece a trigger, pickup or raycast relies on keeps
  the flag that serves it.
- Where a piece must block movement or the camera, a simple invisible collider covers its full
  height through every part stacked on the footprint, not just the base.
- Collision follows appearance: solid-looking pieces (hedge, wall, stacked crate) block over their
  whole shape; pieces nobody could stand on (spikes, pointed rock, thin rail) give no standing
  surface; ankle-height debris stays walk-through.
- `CastShadow` false on small decoration and anything indoors or under a roof; `Shadows` false on
  interior lights the scene doesn't need.
- `RenderFidelity` Automatic, never Precise.
- No partially transparent decorative part; glass and glow use opaque or Neon material or one
  shared transparent surface.
- Textures at most 512 px, 256 px for minor props. Distant models use `LevelOfDetail` where the
  place streams.

A default stays off only where it visibly breaks the result, with the reason beside that piece.
Enforce defaults where pieces are placed and imported: the marker swap applies placement defaults,
and settings scripts can't change (`CollisionFidelity`, `RenderFidelity`) are baked into the
installed asset. Measurement checks a scene against its budget; it never decides whether a default
applies.

Low triangle counts don't guarantee smooth play: also inspect draw calls, materials, overdraw,
texture memory, particles, lights, physics, scripts and streaming, measuring busy views and startup
with Studio tools. Record device or simulator, graphics level, frame time and memory; never call a
desktop or simulator result physical mobile performance.

## Reused art

Art used more than once is placed as a marker, never a copy: a built place has no package-style
links, so a copy freezes the asset as it was
([fully managed layout](https://create.roblox.com/docs/projects/rojo/fully-managed)).

- A marker is a Model, not a tagged Part: the level sets `LevelOfDetail` and `ModelStreamingMode`
  on it (a running game can't set `LevelOfDetail`) and the swap clones it. It holds one small
  invisible handle Part and is tagged for the swap.
- It stands at the placed model's pivot, not the asset's own.
- It records only what differs from a plain copy: scale, single-axis stretch, pivot location,
  solidity, the model's attributes and tags, non-default streaming and detail settings, and one
  entry per changed part with its changed properties and what hangs on it (SurfaceGui, light). It
  skips `RBX_`-prefixed attributes.
- Characters (models with a Humanoid) are never markers; fitted outfits and welded accessories
  don't survive a swap.
- The server swaps every marker at world start from an art library in ServerStorage, after terrain
  restore, before anything stands on the art (NPC grounding) and before the world reports ready.
  Clients only stream finished models.
- Placement defaults live in the swap, and authoring builds through the same swap code the server
  runs.
- Packages can't replace markers: they update only when opened in Studio, never in `rojo build`;
  scripts can't create links; edits beyond the root's name and position stop updates.

Converting copies proves each marker: build it and compare every part's frame, size and changeable
properties with the copy, plus a whole-tree inventory. A copy the comparison refuses stays a copy
until the marker records what it lacks.
