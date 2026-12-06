# Client security

An exploiter fires any remote at any rate with any arguments, moves their character and owned parts
anywhere, edits their local DataModel and decompiles every replicated script. Only the
engine-supplied sender is reliable
([security tactics](https://create.roblox.com/docs/scripting/security/security-tactics)).

## What a typed network library misses

Blink checks declared shape and bounds only.

- Floats and vector components arrive raw: check each with `math.isfinite` (NaN fails every
  comparison and slips past range checks).
- Strings are not UTF-8 validated: check with `utf8.len` before saving or showing.
- One packet decodes into many events, so the engine's remote limit bounds nothing. Rate-limit each
  decoded event per player and per action, and clear the state when the player leaves.

## Client values are claims

- Client edits to leaderstats, attributes, Value objects or UI stay local; the server reads its own
  state.
- Character and owned-part CFrame, velocity and Touched are claims: confirm a Touched outcome with a
  server spatial query against server positions before granting.
- ProximityPrompt, ClickDetector and DragDetector handlers recheck enabled state, distance from the
  anchor's server position, that the player is alive, and eligibility.
- Anchor, or `SetNetworkOwner(nil)`, every part whose position gates an interaction or reward.
- A player, userId or target the client sends is data to authorize, never the caller's identity.
- Check an Instance argument's type, class and location (`IsDescendantOf` a known container). Never
  `require`, load an asset or index a path a client names.

## Calls and relays

- Never call `RemoteFunction:InvokeClient` (it errors or hangs forever on the client's whim); send
  an event and accept the reply as a validated request with a server-owned timeout.
- A handler that rebroadcasts validates type, finiteness, cooldown, permission and range first.

## Movement

Validate over time with latency-tolerant accumulators, project ground movement onto XZ, leave
headroom above designed speed, and exempt server-driven moves explicitly. Correct a violation by
returning the player to their last valid position; never kick or ban for movement.

## Transfers

A trade or gift changes both profiles as one operation: hold both sessions, block concurrent
trades, item use and departure, and apply both sides or neither. A transferable item carries an
identifier issued once at creation, so duplicates show.

## Rejections

- Drop silently what lag or bursts explain: distance, timing, a missing target, rate overflow.
- Kick only for a shape a correct client cannot send.
- Ban only on evidence impossible without an exploit.

Log each rejection through the log port with a stable reason and the user ID, and rate-limit the
log itself.

## Replicated code

Every client-visible script can be decompiled, disabled or not. Server logic, server-only branches
and secrets stay in server-only containers, never in a shared module behind `IsServer`.

## Hostile-input tests

Send each handler, through its fakes: wrong types; NaN and inf in every float and vector component;
overlong and invalid-UTF-8 strings; unknown and other players' IDs; out-of-range targets; stale or
out-of-order session and round IDs; concurrent duplicates and bursts past the limit. Each is rejected with no
grant and no state change.
