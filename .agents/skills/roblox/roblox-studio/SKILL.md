---
name: roblox-studio
description: Apply when Roblox work needs Studio editor operations, source/place synchronization, imports, uploads, playtests or place delivery, and when planning or changing how a Roblox game's code, art, levels or places are stored, built, edited, tested or published, including converting an older pipeline. Runs every Studio operation in the isolated runner and verifies the built place with real-input, recorded playtests.
short_description: 'Create, polish, and playtest Roblox games in Studio.'
---

# Roblox Studio

Carry a Roblox game request through implementation, art, real playtests and delivery. Adapt
mechanics and art to the user's game; never transplant another project's names, story, map, assets
or architecture. Apply `luau`, `roblox-ui`, `roblox-worldbuilding`, `roblox-characters` and
`roblox-gameplay` where their own triggers match.

| Read | When |
| --- | --- |
| [Source and publication](references/studio-workflow.md) | Project layout, saving files over MCP, terrain, converting a pipeline, editor automation, Studio settings, uploads, multi-place persistence, delivery |
| [Runner](references/testing.md) | Before any Studio operation: choosing, provisioning, locking and controlling the runner, sign-in, warm editors, playing a published experience, cleanup |
| [Verification](references/verification.md) | Choosing coverage, test helpers, input, recordings, placement checks, MCP connection, engine suites |
| [Game brief](references/game-brief.md) | A task supplies a game brief JSON |

## Work to completion

- Continue until the issue is resolved and verified, or a concrete blocker leaves no safe,
  authorized path. A pushed pull request, passing CI or a status report is not a stop.
- Before declaring a blocker, name the exact failing action, the evidence, the recovery paths tried
  and the specific external input needed, and keep independent work going. Distinguish an
  unavailable tool from an unsolved product defect; never turn an unconfirmed cause into a
  conclusion or repeat an unchanged attempt.
- First establish the workspace, the intended place and experience, the signed-in owner, existing
  source and art, and excluded games; whether the task creates a place or updates one. Never infer
  place identity from a similarly named recent place. Record place ID, universe ID, owner, local
  file, build paths and verification status in the workspace.
- Stay within supplied authorization for paid assets and account changes; add no approval gate for
  ordinary edits, fixes, imports or tests. Uploading the game's own original free assets (audio,
  images, meshes, animations) to the owner's creator account is part of building the game, not an
  account change or a publish. Prefer an original asset over a library stand-in for anything that
  carries the game's identity, such as its signature sounds.

## The isolated runner

Every Studio operation — editing, building, uploading, capturing, testing, playtesting, multiplayer
— runs in an isolated runner (on macOS, the game's own Tart VM), never in Studio on the user's
desktop unless the user chose it for the task. No operation reaches the host by falling back. On
Tart, create a missing `<game>-vm` without asking; on a host with no runner, ask through the
question tool whether to install one. Inside the runner, act freely: install Studio and tools, open
places, and set any Studio setting or permission an operation needs through input inside the
runner. Only a step needing the user's identity on their own device goes to them. Drive Roblox
sign-in yourself; never request secrets in chat or transfer cookies. Take `agent-lock` before
controlling a Tart runner. Verify the intended editor and place before every operation, inspect a
tool's actual setting and connection state before changing it, and leave unrelated editors and user
windows untouched.

- Never resubmit a partly typed credential, in a file picker or any sign-in field; clear it and
  retype it whole.
- Report a shutdown (Studio closed, VM stopped) only once read back; a suspended VM or an unfinished
  test is reported as such.
- Never promise that captures stay on the user's Mac: they pass through the tools that read them.

## Storage and tooling

Roblox's documented recommended workflow is the project's only workflow. Before changing how code,
art, levels or places are stored, built, edited, tested or published, read the current Creator Hub
page from its source in `Roblox/creator-docs` (`content/en-us/...`), since a summarizing fetch
shortens what it quotes. Convert, never extend, a pipeline that departs from it; settle an open case
by the closest documented workflow. That workflow is a
[fully managed Rojo](https://create.roblox.com/docs/projects/rojo/fully-managed) project:

- Code, art and levels are repository files; every place is built with `rojo build`.
- Art and levels are binary `.rbxm`, one file per asset and per area; terrain has its own file.
- Levels place reused art as markers swapped for the asset at world start, never as copies.
- An asset or area is edited in Studio through its
  [MCP server](https://create.roblox.com/docs/ai/accelerated-workflows), on a fresh build of the
  freshly fetched branch head, saved back to its file as the Source and publication reference's
  saving procedure says, and the place rebuilt.
- `rbx-merge` diffs and merges the `.rbxm` files and is installed in every clone.

Use Studio MCP for editor operations and input inside the runner for Studio-only UI; Blender
(background Python mode for repeatable modeling, export and renders) for original editable assets;
Python and the Luau CLI for orchestration, artifact validation and pure tests. Keep generated
scripts separate from imported assets and Studio-authored scenery, so a routine rebuild preserves
manual art. Maintain editable source, Blender originals, exported assets and build instructions.
Test that the built place holds the actual assets and terrain, not the current Studio session or
cached meshes. Authored signs and runtime world-space text follow `roblox-worldbuilding`'s
world-space text reference.

## Uploaded assets

Every uploaded asset carries a plain, descriptive name and description that read innocently to a
stranger in an asset list or moderation queue, such as `door-creak-1` or `coin-pickup`. Read each
aloud and replace any word or pairing that could read as suggestive, crude or bodily, including in
the file, folder and identifier names that carry it. Record each asset's ID, name and role where the
game's content module reads it, and verify it loads in Studio before relying on it. Avatars, NPCs,
rigs and animation follow `roblox-characters`.

## Test

- Repeatable check steps run through the game repository's committed, tested helpers; extend them,
  never write a throwaway script.
- Use relevant automated checks plus one focused Studio playtest per affected behavior, operating
  real player controls and inspecting the visible result; direct server calls are different
  evidence. Add device, multiplayer or persistence coverage only when the change affects them or the
  user asks.
  Reuse passing evidence when source, packages and assets match the delivery build.
- A world change is verified by the verification reference's placement checks — the whole-world
  placement diff where it applies and the grounding, blocking, boundary and surface audit in Play —
  never by captures alone.
- Every playtest is recorded from Play start to stop, and its frames are read before any report,
  pass or log is trusted.
- Send every capture of the game the work produces and reads — states reached, playtest screens,
  defects and their fixes, asset renders — through `share-media` with a caption; prefer the gameplay
  camera with runtime lighting and terrain. Visible work reaching the user without media is a
  failure; only runner-desktop diagnostics and read recording frames stay on disk. A brief for
  visual work asks the worker for its captures.
- For visual work inspect actual screenshots and movement from the relevant camera angles, and
  record whether evidence came from Studio, a published client, a simulator or hardware.
- Remove temporary fixtures and leave the runner as found. The game's warm editors stay open;
  every other Studio process closes as soon as the operation that needed it ends, never kept for a
  later step since each stray editor takes memory other sessions' tests need, and its exit is
  verified before its lock is released.

## Deliver

Save the authorized source, art and place artifacts and verify their destination and content.
Publish only to the verified experience, owner, place and visibility, and confirm terminal success
and version. Never infer live-client behavior from Studio evidence; run published-client tests only
when requested or for a live-only defect, and report live behavior as unverified otherwise.

Report the verified changes, publication state, concise controls, source and place links, and
verification limits, with a clickable game URL when a verified published experience exists (label
an existing version when nothing was published). Distinguish implementation, saved, published and
live evidence. Never substitute a prototype for the requested playable scope.

## Lessons

Record a verified operational lesson in its owning skill as a parameterized procedure (command,
prerequisites, order, fallback, success check); keep incident timelines and project identities in
the project record, and replace conflicting guidance rather than appending.
