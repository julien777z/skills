# Source, editor and publication

## Project layout

Every place, for iteration and delivery, is a `rojo build` of the repository's code, art, area and
terrain files. An update loses no saved progress or authored art.

- **Art** is one `.rbxm` per asset in an art directory mounted in ServerStorage; the file name
  becomes the instance name, so asset names must be safe file names.
- **An area is the unit of a level file.** An `.rbxm` has one root and a Rojo node one `$path`, so
  each area file is one Folder named for the area holding its role folders. The world folder holds
  one folder per map, each mounting that map's area directory, at the same depth in every place.
- **Lookups go through one shared helper** that finds an object by role and name across areas and
  observes role folders streaming in on the client; no code indexes a world role folder directly.
- **Area files live outside the code tree**, such as `world/<map>/<area>.rbxm`, because linters, the
  type checker and the sourcemap own the code tree.
- **Every object is filed by one deterministic rule**, most specific first: the interior a door
  leads into, a named area, a district, the map's base area. An object named for a world point
  (an NPC's post, an arena) files at that point; any other at its bounding-box center. An object no
  area holds is refused with its name and position and the map volume widened, never dropped.
- **A builder change reaches a level only once rebuilt or edited and saved.** Rerun the builder
  over the affected pieces in an editor on the built place and save their areas.
- **`rbx-merge`** is pinned with the project's tools (`rokit add kennethloeffler/rbx-merge`). One
  person runs `rbx-merge install --write-gitattributes` and commits the `.gitattributes` block;
  every clone runs `rbx-merge install` from the install recipe (in a worktree it writes the main
  clone's `.git/info/attributes`). Without a prebuilt binary (such as Linux arm64), build with
  `cargo install --git <rbx-merge repository> --tag <pinned tag> rbx_merge_cli` (Rust 1.85+).
- Check serializer compatibility against installed and current official releases before
  diagnosing an asset as corrupt.

### Terrain

Rojo cannot live-sync terrain. Keep each map's terrain in its own file: copy with
`Terrain:CopyRegion()`, restore with `PasteRegion()` at the recorded 4-stud voxel corner, and copy
distant maps separately. After restoring, wait a simulation step and check readiness with
representative voxel samples (part hits alone prove nothing) before deriving navigation raycasts.
Runtime pasting proves the game can restore terrain, not that the built place shows it: open the
built place, restore the region and sample occupied voxels near the arrival. Never publish to fix a
local build omission. `ReadVoxels` arrays include a `Size` field; iterate numeric dimensions only.

### Converting an older pipeline

For whole-world archives, in-place splicing or maps exported by cutting a world apart:

1. Measure the starting world from a `rojo build` of each place: how reused art is copied, what
   per-placement changes copies carry, which role folders hold them, whether names are safe. Where
   one map lives in several sources, compare them and read each map from the source its published
   place builds from.
2. Move the runtime first: the lookup helper, every consumer of old role folders, and the marker
   swap at world start.
3. Write the authoring steps that turn copies into markers (each proven against the copy it
   replaces) and file a built world into map, area and role.
4. Run the conversion once from a script outside the repository: build each published place from
   its old project, run both steps in Edit, save every area and asset file. Keep each Studio call
   within the runner lease.
5. Mount the art and area directories in every Rojo project and delete what is superseded:
   archives, splice and export tools, receivers.
6. Verify with the verification reference's placement diff.

## Saving files through MCP

Studio's Save to File has no MCP equivalent:

1. In Edit, serialize with `SerializationService:SerializeInstancesAsync()`, base64-encode with
   `EncodingService:Base64Encode()`, and hold the string in `shared` with its byte count. Do not
   retry an API that reports the wrong security context.
2. Read it back through `execute_luau` in chunks of at most 60,000 characters (the tool truncates
   near 100,000); a `StringValue` cannot hold a large export.
3. Decode, check the byte count and the `<roblox!` signature before replacing the file, keep the
   original until then, and clear `shared` even on failure.

A save writes the whole file from the editor, so a stale or wide save overwrites other workers' art:

- Start from the freshly fetched branch head, built from a separate checkout such as a worktree at
  that commit. Before writing into the working tree, confirm the file has no uncommitted change;
  another writer's change holds the save until they commit.
- Save only the area files the change touches.
- Select pieces by exact identity (name and prior position), stop if the selection differs, and
  narrow builder reruns to the intended pieces.
- Before committing, `git diff --stat` lists only touched files, and each touched file differs only
  by the intended change, as the `rbx-merge` diff shows.

Wrap these steps in one repository helper used for conversions, builder reruns and ordinary edits.

## Editor automation

- Use Studio MCP for editor operations and for bringing files back. Never build a host-loopback
  receiver (it never reaches Studio in the runner), a code-execution endpoint, or cookie extraction
  to work around UI limits.
- Editor code runs against the editable DataModel, not the running server or client. Inject
  isolated fixtures, keep them out of every built place, clean up after termination.
- Editor `require()` caches ModuleScript values after a sync; recreate or clone module instances
  before relying on changed content.
- When Rojo maps a service such as `StarterPlayer`, declare every default container
  (`StarterPlayerScripts`, which receives the engine's `PlayerModule`, and
  `StarterCharacterScripts`). A missing one cannot be added from a script and fails silently;
  check the first Play's console for an infinite-yield warning on an engine module.
- Script Source may serialize as `<string>` or `<ProtectedString>`: read the property regardless of
  tag, reject missing Source, cover both in sync tests, and verify actual source text after an
  update (an empty-string default makes all sources look equal).
- Set lighting explicitly in generated places (`LightingStyle`, `PrioritizeLightingQuality`) and
  inspect the reopened place; the deprecated `Technology` readback is not proof.
- At scale, spatial queries use a few scene-root filters with a query collision group, cached static
  obstacle positions, and `RespectCanCollide` for physical clearance; keep geometry checks and
  re-measure startup.

### Studio's interface

- Choose every UI item (experience tile, place row, menu item, button) from fresh accessibility
  state and a fresh screenshot, never a remembered position; Studio reorders lists by recent use.
  Recapture after each click and confirm the intended item is selected before the next.
- Before a destructive confirmation such as Overwrite, recapture and confirm the dialog names the
  intended experience and place. A native `Cancel` often works where Escape does not.
- Before native input, check the receiving desktop is unlocked (`CGSSessionScreenIsLocked` from
  `CGSessionCopyCurrentDictionary()`) and the sender is trusted (`AXIsProcessTrusted()`); a locked
  screen drops input. The agent unlocks the VM; the user unlocks their own desktop.
- Activate and verify the exact target process, release held keys and buttons, find the named main
  window (window 1 can be a tooltip), and convert downscaled screenshot coordinates to window
  bounds. Host input applies only when the user chose host Studio.
- Opening a local place can launch a separate process; verify the new file and process before
  editing. Close task-owned editors other than warm ones once saved or published.
- An AppleScript browser query may reach an automation instance rather than the signed-in browser;
  verify the page and account, and never browse unrelated tabs.
- A missing setting or permission: open the named setting in the verified window, change it, press
  that page's Save, confirm with a request that cannot create anything (such as an upload with an
  invalid asset type, which passes the directory check), then retry. Assistant MCP permissions are
  per Roblox-saved place; use a private test place of the same owner, never the live game.
- Open Cloud uploads read only from approved directories: approve one staging directory per
  machine, `~/Roblox/Uploads`, and upload from a per-project subfolder, never a checkout, worktree
  or build path.

## Multiple maps and persistence

Places in one experience share DataStores. A loader start place reads the durable profile and sends
the player with server-side `TeleportService:TeleportAsync()` to the saved map's entrance, through a
validated map ID → place ID registry. Never treat teleport data as inventory or progression
authority. Persist map identity, not an arbitrary position. Save and release session ownership
before another place acquires the profile, and freeze mutations during handoff. Handle thrown errors
and `TeleportInitFailed` with bounded retries, never dropping progress or duplicating grants; a
failed load never routes with a default profile that overwrites progress. Studio cannot run
cross-place teleports: report them unverified unless a live test was requested or a live-only defect
needs one. Keep test profiles separate from live data. Check current
[teleporting](https://create.roblox.com/docs/projects/teleport),
[data store](https://create.roblox.com/docs/cloud-services/data-stores) and
[Rojo release](https://github.com/rojo-rbx/rojo/releases) docs before relying on them.

## Delivery

Existing places publish through Open Cloud from the project's deploy workflow, with no runner:

- A push to the default branch publishes to staging; a manual dispatch with an environment input
  publishes the dispatched branch. The job runs under that GitHub environment, builds every place
  as a binary `.rbxl` with `rojo build` (the endpoint refuses over 10 MiB; XML is far larger), runs
  the place integrity check, and calls one checked-in script.
- The script reads universe and place IDs from project config, fails clearly for an environment
  with no universe, publishes maps before the start place with
  `POST https://apis.roblox.com/universes/v1/{universeId}/places/{placeId}/versions?versionType=Published`
  (place file as body, key in `x-api-key`), reads each update time back through Open Cloud v2
  `GetPlace`, and writes a table to the run summary.
- The key gets `universe-places` write on each target experience only. Never use the Assets API
  place route: its permission covers every asset the account reaches.
- A missing workflow is added as source work under the `github-workflows` rule.

To add a built map to an existing experience: Publish to Roblox As → the verified experience → Add
as a new place, then inspect and update the child place's metadata (the Rojo project name is not
the published name).

### Delivery build checks

Build from the delivery head, compare expected source revisions and confirm fixtures are absent.
Derive expected source, module and package trees from actual builds, not a hardcoded inventory;
compare each place and the combined build with its own closure; check every marker names an
art-directory asset and marker counts match a fresh build. A synchronized editor's playtest counts
for delivery when source and package equality, assets, terrain and fixture exclusion match; don't
replay the journey to change the form of evidence. Reopen only to investigate serialization or
verify a repair; a reopening check verifies editor and file identity, complete source equality,
package requires, art/area/terrain presence, arrival voxels and fixture exclusion. An asset update
reaches a place only through its own file (edit, save, rebuild); a copy in an area never relinks.
Verify hierarchy, mesh IDs and bone rest poses in the built place. Retain a reproducible build and
editable originals. A saved file, an upload, a Studio test and a live test are distinct evidence.
