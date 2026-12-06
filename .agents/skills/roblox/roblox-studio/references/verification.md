# Verification

Scale tests to the change: a small UI edit gets focused visual and input checks; a new chapter gets a
full journey. Don't add a final walkthrough, reopen or live launch once evidence suffices; repeat
only after an invalidating change or an observed failure.

## Coverage for the change

- **UI changes**: affected screens on desktop and mobile (touch targets, safe areas, scrolling,
  modals); a shared component covers its affected consumers.
- **Significant changes** (new map, big world expansion, major input or gameplay, streaming or
  rendering): include representative mobile journeys.
- **Small shared-world fixes** (clipping, a misplaced prop): the placement audit, desktop visuals and
  walking checks only.
- **Mobile defects or requests**: reproduce and verify on the affected device layout.

Evidence layers prove different things; record which one each result proves:

1. Engine-independent suites (Lute Jest-compatible is not Roblox Jest; Edit-context engine results
   are not Play).
2. Studio integration with real server and client instances.
3. Player journey from a fresh disposable profile with real movement, prompts, menus and buttons,
   finishing the requested content and fixing any blocked route found.
4. Live-only investigation, only when requested or for a live-only defect.

A fast automated driver's time is not a first-time player's session length.

## Probes, multiplayer and persistence

- Check current docs before relying on `StudioTestService:ExecutePlayModeAsync` or
  `ExecuteMultiplayerTestAsync`. Inspect running and queued state before another launch and give
  setup waits deadlines.
- Probes use the correct script classes, an explicit deadline and a structured result, and stay out
  of production Rojo projects. Clean up scripts, test remotes, time-scale overrides, persistence
  flags and disabled directors even on failure; no test hooks remain in the game.
- **Multiplayer**: at least two independent clients and the supported capacity; real disconnects,
  independent progression, joins during supported phases, duplicate and late requests, no rewards to
  unrelated players, UI and movement restored after exit. If a fixture disables auto-engagement,
  prove proximity entry separately. Count actually connected players and inspect each process; keep
  startup and gameplay deadlines separate; investigate before one bounded retry.
- **Persistence**: isolated validation keys, partial progress saved, end and rejoin across sessions,
  rewards granted once; competing session ownership, failed loads and shutdown where applicable.
  Never infer persistence from a table surviving in one process.
- **Arrival**: a persistence fixture asserts the actual place's arrival contract; never weaken
  arrival to satisfy a fixture. For teleport failures mock only the transport in a disposable copy
  and remove injected modules; a mocked failure is not a published teleport.

## The game's test helpers

Every repeated step has one tested helper in the game repository's test tooling, built on the
[studio_mcp](../scripts/studio_mcp/__init__.py) package and tested with doubles so CI needs no
skills. Helpers cover: setting a profile's state, walking to a target, pressing prompts and
controls, starting a mode from its real entry, multi-client runs, captures and recordings.

- **Set up on the server, act as the player.** Start state is made server-side; everything judged
  is driven by client input through the real path (`Studio.click`, the
  [VirtualInput helper](../scripts/virtual_input.luau)). Refuse Play scripts that set the camera or
  character position or call handlers directly.
- Confirm each input from the state it changes, never from the call returning.
- A walk stops inside the prompt's activation distance, measured from the prompt's own part.
- Rerun a multi-client test only when a client failed to join (connected-player count).
- Helpers return structured results and fail with what they observed. A false alarm traced to a
  helper is fixed in the helper. Helpers are test support under `test-fixture`, shipped through the
  game's source pull request; a Studio brief names the helpers to use.

## Input

Prefer MCP `user_mouse_input` and `user_keyboard_input`; verify the event and result, not transport
success. `UserInputService:CreateVirtualInput()` drives experience input (not CoreGui or the OS).
Convert a GuiObject center with the full inset:

```luau
local center = button.AbsolutePosition + button.AbsoluteSize / 2
local screenPosition = center - GuiService:GetInsetArea(Enum.ScreenInsets.None).Min
```

- Verify a small target too; wide controls hide coordinate errors.
- Assert response through visible state and the authoritative outcome; a timeout can fake progress.
- Dismiss tutorial or modal overlays first; recheck the round and modal after every transition.
- Release VirtualInput keys and mouse buttons in failure cleanup as well as success.
- MCP clicks on an instance can be offset by the safe-area inset: click by coordinates when one
  misses, check ancestor visibility and clipping, and scroll hidden controls into view.
- Camera orbit: press the right button, wait a frame, then `SendMouseDelta()`; assert the camera
  changed and the character stayed still.

## Visual coverage

- Exercise normal actions and failure boundaries: unavailable resources, invalid targets,
  timeouts, defeat, retreat, respawn, rewards, save and rejoin. Invalidated actions keep resources;
  rewards never duplicate.
- Inspect spawn, principal routes, encounters, state changes and the finale; animation and
  replication, asset load errors, framing and cleanup after repeats. Navigation goes around actual
  collision geometry.
- Operate the camera throughout: orbit, pitch and zoom; view the avatar and held objects from
  front, side and rear; circle signs and doorways; enter and leave encounters from a changed
  heading. Respect locked cameras. Static views don't substitute.
- Check arrangements (formation, facing, spacing) in world positions first, then show them in a
  capture; one projection hides depth.
- **Device simulator**: configure in Edit before Play (Edit is unavailable during Play: stop, set,
  start fresh). `SetDeviceAsync` before orientation, `SetScalingModeAsync(FitToWindow)` when it
  overflows; read back, record the device and resolution, and restore the default afterward. Never
  claim hardware performance.
- `execute_luau`: pick `Client`, `Server` or `Edit` from the live schema; never advance progression
  for inspection; run no `Client` script while a game-owned camera frames the judged scene.
- World-space text is judged only in a capture shown to draw it (a window grab or recording frames),
  confirming a known label first. Use `screen_capture` for the viewport, never a host screenshot.

## Playtest recordings

Every Play session is recorded from just before Play to just after it stops, and its frames are
read before any report, pass or log is trusted.

- On Tart record the VM display with `screencapture -v -x -D 1` under the focus lock, the judged
  editor or client in front and sized to the screen; hide the game pointer with a per-frame hide
  installed as the client starts. On Linux record the Xvfb display. One recorded session per VM at
  a time; other slots do Edit work meanwhile.
- Check the recording every few seconds and join segments if it ends early. Stills during a
  recording come from MCP viewport capture.
- Crop each stretch to its view using temporary edge marks the helper draws, never a fixed offset.
- Cut with `ffmpeg`: one frame per second, scene changes, one contact sheet. Read frames region by
  region: faces, who is present and whether they belong, contact with the ground, props. Fix a
  defect and record again.
- Send the contact sheet and defect and fix frames; keep the rest with the recording. A place change
  ends a recording; record the arrival in its own session.

## Placement checks

- **Whole-world placement diff** for a layout change, a change to how art is placed, or one moving
  more than a few pieces: every part's frame, size and look (color, material, transparency,
  collision, text) before and after, in Edit with markers placed as the server places them. Every
  difference must be intended. Run it for every published place against its own build at the
  previous commit and the change, each in its own lease; a combined build never stands in. A world
  from before area files reads as one unfiled area; an older asset copy nesting a same-named model
  matches the marker that replaced it. Captures alone never establish placement.
- **Audit in Play** after the runtime swap, for any world change: grounding (cast down from 2.5
  studs above each foot, the middle, and terrain-only from above; flat bases also at corners and
  edges) flags floats over 0.3 studs, pickups over 1.2, water pieces over 0.25 off the water, and
  buried pieces; blocking flags floor-standing pieces at least 2 studs tall with collision under 70%
  of their height; boundary walks, jumps and swims to every edge, drop and open water; surface flags
  coplanar overlapping faces, step heights and edging gaps. Support is terrain, solid structure,
  solid resting pieces, flat kit meshes up to 1 stud and floors. Group findings with counts, worst
  gap and sample positions; fix in builders and rerun until none.
- Run `roblox-gameplay`'s quest-gate audit in Play, then confirm with fresh and per-step profiles
  that objects appear when their step is active and persist when done.
- A view that looks different gets a Play dump of nearby parts on server and client in both places.
- Prove the runtime swap in Play in every place; if world start fails silently, patch the server
  entry in a scratch editor to `warn` the error.
- Before-captures come from the commit just before the change. Wait for the view to settle
  (`ContentProvider:PreloadAsync`, close one-time windows), discard the first capture, pair
  fixed-camera views, and read every capture before trusting a difference.

## MCP connection

Discover the installed `StudioMCP` path. Keep the proxy alive and await a nonempty inventory with a
bounded timeout. Use `list_roblox_studios`, verify the file and place, and pass the explicit
`studio_id` to every call. Record Studio's version from the app bundle. A cloud editor uses the
[command line](https://create.roblox.com/docs/studio/command-line-interface)
`--task EditPlace --placeId <id> --universeId <id>` (a local file `--task EditFile --localPlaceFile
<path>`); local files have zero IDs and cannot prove cloud persistence; discard fixture changes
unless publication is authorized. A stdio client reads binary chunks into a newline-delimited JSON
buffer, matches distinct request IDs, keeps one owned transport per walkthrough, serializes control
of one editor, and never auto-replays a possibly completed action after a timeout.

## Engine suites

- A collection permission error is a runner problem. Use the project's dedicated setup in a stopped,
  unpublished local editor; never weaken production security.
- Edit context lacks `WritePlayer`: use real clients for player lifecycle or typed fakes from shared
  test support; never add capabilities or cast services to `any`.
- In MCP's synthetic requiring context `@game/...` can fail; use an explicit ModuleScript Instance
  only at that boundary and keep runtime source on string-path requires.
- Open Cloud tests run only against the game's dedicated private test experience (one per game),
  with uploads and runs serialized. Serialize sessions sharing a place or profile and edit no source
  a running check reads. A rejected or canceled Roblox Jest run is a failure.
- A test runner has a bounded wait, structured current-run results, cleanup in `finally`, and Play
  stopped; disable an Edit-only entry in ordinary Play; never parse historical `all tests passed`
  lines. A separate test project syncs its complete mounted trees; verify the entry before dispatch
  and fixture removal after. Delivery builds reject test trees.
- Pending startup: inspect the request, fixture, dialogs and `get_studio_state`; try
  `start_stop_play(is_start=true)` once on the same `studio_id`; never inject a duplicate fixture,
  replay an ambiguous request, or solo-Play a multiplayer test.

## Report

Concise latest results, raw evidence for failures, the tested revision and publication outcome;
separate verified behavior from untested latency, hardware performance and estimates. See
[testing modes](https://create.roblox.com/docs/studio/testing-modes) and
[VirtualInput](https://create.roblox.com/docs/reference/engine/classes/VirtualInput).
