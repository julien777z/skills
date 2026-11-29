---
name: roblox-studio
description: Apply when Roblox work requires editor operations, source/place synchronization, imports, playtests, or place delivery, and when planning or changing how a Roblox game's code, art, levels or places are stored, built, edited, tested or published, a plan to convert an older pipeline included. Coordinate implementation, artwork, testing, and relevant technical guidance for the verified place.
short_description: 'Create, polish, and playtest Roblox games in Studio.'
---

# Roblox Studio

Carry a Roblox game request through implementation, visual polish, real playtests, and delivery. Adapt the mechanics and art direction to the user's game; do not transplant another project's names, story, map, assets, or architecture.

## Dependencies

- `luau`
- `share-media`
- `roblox-ui`
- `roblox-worldbuilding`
- `roblox-characters`
- `roblox-gameplay`
- `agent-lock`
- `test-fixture`

## Work autonomously within the requested scope

Apply the listed technical dependencies whose own discovery conditions match the work, retaining
any guidance already active for the task.

- Treat an approved plan as an implementation request. Make routine design and engineering choices, fix failures, and continue through verification with minimal user input.
- A task that supplies a game brief, a JSON file of an approved game idea's product facts, asks for that game to be built: read the [game brief reference](references/game-brief.md) before planning.
- Continue until the stated issue is resolved and verified, or a concrete blocker leaves no safe, authorized way to make further progress. An unresolved defect, passing CI, a pushed PR, a failed recovery attempt, or a status report is not a stopping point. Investigate the next supported hypothesis, repair the failed capability, or use an authorized alternative; do not make the user repeatedly say "continue".
- Before declaring a blocker, identify the exact required action that cannot succeed, the evidence, the relevant recovery and alternative paths tried, and the specific external change or user input needed. Distinguish an unavailable tool from an unsolved product defect. Continue independent work while a dependent action is blocked; avoid repeating unchanged attempts or turning an unconfirmed cause into a conclusion.
- First establish the workspace, intended place/experience, signed-in owner, existing source/art, and any explicitly excluded games. Verify whether the task calls for creating a place or updating one, then work against that destination. Never use a similarly named recent place as proof of identity.
- Record the place ID, universe ID, owner, local file, source/build paths, and current verification status in the workspace. Preserve this state across long runs.
- Use authorization already supplied in the task. Paid assets and account changes must remain within that authorization and the active tool policies, and publishing follows **Deliver the verified result**. Input on the user's own desktop stays within that authorization; input posted inside the runner needs none. Do the reviewable work before any confirmation the platform itself requires for a paid asset or account change. Do not add a blanket approval gate for ordinary edits, fixes, imports, or tests. **Uploading the game's own original assets — audio, images, meshes, animations — to the owner's creator account is part of building the game**, neither an account change nor a publish under **Deliver the verified result**: the task that asks for the game authorizes those free uploads, and an original asset made for the game is preferred to a library stand-in wherever it carries the game's identity, such as its signature sounds.
- **Every Studio operation runs in an isolated runner — on a macOS host, the game's own VM — never in Studio on the user's desktop unless the user chooses it for the task**: editing and building places and their asset, area and terrain files, uploads, captures, tests, playtests and multiplayer checks alike, whether or not the operation needs input. On the Tart runner, a game with no VM yet gets one without asking, named `<game>-vm`, as the [testing reference](references/testing.md#add-a-vm-for-a-game) describes. On a host without a runner, ask the user through the question tool whether to install the runner and set it up, as the [testing reference](references/testing.md#provision-a-runner-when-none-exists) describes, and use it once they agree. Inside the runner the agent acts freely: installing or updating Studio and the tools the work needs, opening places, and setting every Studio setting or permission an operation needs — approving the upload staging directory or an Open Cloud scope, accepting a plugin's permission prompt, enabling an experience setting the authorized work requires — through input inside the runner, as [direct VM control](references/testing.md#direct-vm-control) describes for a Tart VM, then saving and confirming it as the [source, editor, and publication reference](references/studio-workflow.md) says. Only a step needing the user's identity on their own device goes to them; the setting itself never does. Confirm its input, capture, and window behavior before relying on it. Read the [testing reference](references/testing.md) before choosing the control path.

## Choose the tooling and protect the artwork

**Roblox's documented recommended workflow is the project's only workflow.** Before building or changing how the game's code, art, levels or places are stored, built, edited, tested or published, read Roblox's current Creator Hub page for that work from its source in the `Roblox/creator-docs` repository (`content/en-us/...`), since a summarizing fetch shortens what it quotes, and follow it. A project pipeline that departs from it is converted to it, never extended, and a case the page leaves open is settled the way its closest documented workflow implies. Today that is a [fully managed Rojo](https://create.roblox.com/docs/projects/rojo/fully-managed) project:

- Code, art and levels are files in the repository, and every place is built from them with `rojo build`.
- Art and levels are binary `.rbxm`, one file per asset and one per area, so a change touches only its own file; terrain keeps a file of its own.
- A level places reused art as markers the game swaps for the asset at world start, never as copies, as `roblox-worldbuilding` describes.
- An asset or area is edited in Studio, through Studio's [MCP server](https://create.roblox.com/docs/ai/accelerated-workflows) for an agent, in a build of the freshly fetched branch head, saved back to its file as [saving files through MCP](references/studio-workflow.md#saving-files-through-mcp) says, read before any save, and the place rebuilt.
- `rbx-merge` diffs and merges the `.rbxm` files, installed in every clone.

Read the [source, editor, and publication reference](references/studio-workflow.md) for the layout's areas, file locations, area assignment, saving files over MCP and converting an older pipeline, and before importing or exporting, running Studio automation, or publishing. Read [source and place delivery](references/source-delivery.md) when validating built places or updating an asset.

Use Studio's MCP server for editor operations and input posted inside the runner for Studio-only UI. Blender is encouraged for original editable assets; its background Python mode is useful for repeatable modeling, export, and contact-sheet renders. Python and the Luau CLI are useful for build orchestration, artifact validation, and pure rules tests.

Apply `roblox-worldbuilding` and its world-space text reference whenever changing or testing an authored sign or runtime world-space message, regardless of renderer.

Keep generated scripts separate from imported assets and Studio-authored scenery. Maintain editable source, Blender originals, exported assets, and build instructions. A routine script rebuild must preserve manual art. Test that the built place contains the actual assets and terrain, rather than relying on the current Studio session or cached meshes.

## Assets and characters

Read [uploaded asset standards](references/uploaded-assets.md) before uploading an asset for the game. Apply `roblox-characters` for avatars, NPCs, creatures, their rigs and their animation.

## Record operational lessons as they occur

Distill a verified lesson into usable guidance in its owning skill. For setup or recovery instructions, give the parameterized command or API call, prerequisites, action order, fallback conditions, and success check; resolve machine-specific values from configuration. Generalizing a lesson must preserve the procedure that lets the next agent succeed, not reduce it to “inspect, retry, and verify.” Apply this to the entry point and every supporting reference.

Keep incident timelines, machine inventories, project identities, and dated evidence in the project record or verification output. Include a platform constraint only when it changes the procedure, with its applicability and source; one observation does not establish a universal cause or fix. Replace conflicting guidance rather than appending another exception.

Code, interface, gameplay, and environment lessons belong to their respective dependencies. Keep Studio operations here and avoid duplicating another owner's guidance.

## Experience and place operations

Read [the multi-place reference](references/studio-workflow.md#multiple-maps-and-persistence) for loader, session handoff, and teleport operations. These operations lose no existing artwork and keep the authorized save contract. Keep temporary test profiles separate from live data.

## Test through completion

Read [Studio testing](references/testing.md) before choosing a runner or verification pass. A world change is verified by the testing reference's [placement checks](references/testing.md#placement-and-before-and-after-verification) — a whole-world placement diff of every published place where that section calls for one, and a grounding, blocking, boundary and surface audit in Play — never by captures alone. Prefer supported Studio MCP operations for editor inspection, Play orchestration, input, and viewport capture. Apply `agent-lock` before controlling a Tart runner, holding one editor of the game's VM for a check and the VM's own lock for work on the whole VM; qualify input, capture, rendering, and window isolation separately. The testing reference includes the retained Tart/macOS runner and its VM viewer procedure, and a Linux container runner that runs Studio under Wine, signing in by a relayed Quick Sign-in code where Roblox offers it.

The optional [VirtualInput helper](scripts/virtual_input.luau) converts UI coordinates across safe insets; inject it only into temporary Studio test fixtures.

Verify the intended editor and place before every operation. If a tool is unavailable, inspect its actual setting and connection state before changing it. Keep unrelated editors and user windows untouched. Drive Roblox sign-in in the runner yourself, as [authentication](references/testing.md#authentication-and-user-handoff) describes, which also names the user's part. Never request secrets in chat or transfer cookies.

**A repeatable check step runs through the game repository's committed, tested helpers**, and a worker extends them rather than writing a throwaway script, as [the game's test helpers](references/testing.md#keep-the-games-test-helpers-in-its-repository) describes. Use relevant automated checks and one focused Studio playtest for the affected behavior. Exercise normal player controls and inspect the visible result; direct server calls provide different evidence. Add device, multiplayer, or persistence coverage when the change affects those behaviors. Reuse passing evidence when the tested source, packages, and assets match the delivery build. Repeat checks only after an invalidating change or observed failure. Follow [delivery build acceptance](references/source-delivery.md#test-the-delivery-build-directly) for artifact identity.

**Show the game as each capture arrives.** Every capture of the game the work produces and reads is sent: the state a change reached, each screen a playtest, device-simulator or multiplayer check passes through, a defect a check finds and then the capture showing it fixed, an asset render. Captures a script saves are read and sent the same way; one left on disk is a check the user never saw. Only a capture of the runner itself, such as its desktop taken to diagnose a launch, and the frames of a playtest recording that [playtest recordings](references/testing.md#playtest-recordings) keeps with the recording stay on disk. Prefer the gameplay camera with runtime lighting and terrain, and a short recording from the runner for motion outside Play, such as an animation or effect previewed in Edit; a still asset is judged from its stills. **Every playtest is recorded from the moment Play starts until it stops, whatever it checks**, and its frames are read one by one before any account of the run, a report, a pass or a log, is trusted, as [playtest recordings](references/testing.md#playtest-recordings) describes: a still shows what a check looked for, and the recording also holds what happened around it. A stretch of visible work that reaches the user without media is the failure. Send each through `share-media`, and render a choice between looks as its **Previews for a choice** says. A brief for visual work asks the worker for its captures, each with the caption `share-media` requires.

For visual work, inspect actual screenshots and movement, including camera angles and approaches relevant to the change. Record whether evidence came from Studio, a published client, a device simulator, or physical hardware. Remove temporary fixtures, and leave the runner's files and settings as [leaving the shared runner as you found it](references/testing.md#leave-the-shared-runner-as-you-found-it) describes. Checks run in the warm editors of the game's VM, one check per editor and as many at once as its pool holds, with source synced live, as [keeping the game's editors warm](references/testing.md#keep-the-games-editors-warm) describes; they belong to the game's VM and stay open. **Every other Studio process closes as soon as the operation that needed it ends**, never kept for a later step and never left behind when the editor's lock is released: another editor, a Play or local-server session, and every test server and client it started are closed and their exit verified before the lock goes back, and reopened when the next segment needs them. Every stray editor costs the VM memory that other sessions' tests need. Preserve unrelated user sessions and retained runner state.

## Deliver the verified result

Save the authorized source, artwork, and place artifacts and verify their destination and content. When publishing, publish to the verified experience, owner, place, and visibility, and confirm terminal publication success and version. Do not infer live-client behavior from Studio evidence; run published-client tests only when requested or needed to investigate a live-only defect. Report any unverified live-only behavior accurately.

## Output

After a game task and cleanup are complete, report the verified changes, publication state, concise controls, source/place links, and material verification limits. Include a clickable Roblox game URL when a verified published experience exists; label an existing version clearly when the task published nothing. Distinguish implementation, saved artifacts, publication, and live-client evidence. Do not call the task complete while required work remains or silently substitute a prototype for the requested playable scope.
