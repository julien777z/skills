# Client security

Read this before writing or reviewing a server handler for anything a client can drive: a remote or
Blink event, a ProximityPrompt, ClickDetector or DragDetector, Touched, character movement, a
trade, or a value read from a replicated instance. It adds to **Authority and durable state** in
the skill and **Feature networking** in [architecture](architecture.md). It does not repeat them.

An exploiter runs any code on their own client. They can fire any remote at any rate with any
arguments, move their character and the unanchored parts they own anywhere, edit their local
DataModel, and decompile every script sent to the client. Only the engine-supplied sender argument is
reliable ([Security tactics](https://create.roblox.com/docs/scripting/security/security-tactics),
[Client-server boundary](https://create.roblox.com/docs/scripting/security/client-server-boundary)).

- [What a typed network library does not check](#what-a-typed-network-library-does-not-check)
- [Client values are claims](#client-values-are-claims)
- [Server-to-client calls and relays](#server-to-client-calls-and-relays)
- [Movement](#movement)
- [Transfers between players](#transfers-between-players)
- [Responding to a rejected request](#responding-to-a-rejected-request)
- [Replicated code](#replicated-code)
- [Hostile-input tests](#hostile-input-tests)

## What a typed network library does not check

A typed network library such as Blink checks declared shape and bounds only: string and array lengths,
numeric ranges, enum values and union variants. Its generated server decoder:

- reads `f32`, `f64` and vector fields raw, so NaN and inf reach the handler. NaN fails every
  comparison and slips past range and balance checks. A handler checks each float, and each vector
  component, with `math.isfinite`;
- does not validate UTF-8, so a client string is checked with `utf8.len` before it is saved or shown;
- decodes many batched events from one client packet and starts each one. The engine's per-message
  remote limit therefore bounds nothing a handler sees. Rate limits count each decoded event, per
  player and per action, and their state is cleared when the player leaves.

## Client values are claims

A value the client writes or simulates is a claim the server checks, never truth:

- **Local edits:** leaderstats, attributes, Value objects and UI the client edited stay local. The
  server reads its own state, never a replicated mirror of it.
- **Physics:** the character's and owned parts' CFrame and velocity, and Touched on a part the
  client owns. A Touched-driven outcome is confirmed by a server spatial query against server
  positions before it grants anything.
- **Prompts and detectors:** a ProximityPrompt can fire while disabled, with zero hold time, and its
  distance and line-of-sight properties can be changed on the client. ClickDetector and
  DragDetector have no server checks at all. The handler rechecks enabled state, distance from the anchor's server position,
  that the player is alive, and eligibility.
- **Anchors:** a part whose position gates an interaction or a reward is anchored, or owned by the
  server with `SetNetworkOwner(nil)`. Otherwise the client can carry it to the player to pass a
  distance check.
- **Identities:** a player, userId or target the client sends is data to authorize, never the
  caller's identity.
- **Instance arguments:** an Instance argument's type, class and expected location
  (`IsDescendantOf` a known container) are all checked. Never `require`, load an asset or index a
  path that a client names.

## Server-to-client calls and relays

- The server never calls `RemoteFunction:InvokeClient`. It errors when the client errors or leaves,
  and it yields forever when the client never returns
  ([RemoteFunction](https://create.roblox.com/docs/reference/engine/classes/RemoteFunction)).
  Send an event instead, and accept the reply as an ordinary validated request with a timeout the
  server owns.
- A handler that rebroadcasts to other clients validates before it relays: type, finiteness,
  cooldown, permission and range.

## Movement

No universal movement check exists
([Network ownership](https://create.roblox.com/docs/scripting/security/network-ownership)).

- Validate over time with latency-tolerant accumulators.
- Project ground movement onto XZ so falls and jumps are not flagged, and leave headroom above the
  designed speed.
- Exempt the game's own teleports, knockbacks and other server-driven moves explicitly.
- Correct a violation by returning the player to their last valid position. Never kick or ban for
  it, since an unstable connection produces the same signal.

## Transfers between players

A trade, gift or any transfer changes both profiles as one operation:

- hold both sessions active;
- keep other trades, item use and departure from completing it midway;
- apply both sides or neither.

An item that can be transferred carries an identifier issued once, when it is created, so a
duplicate shows. Session locking is in [player data](player-data.md).

## Responding to a rejected request

Respond by how a legitimate client could have caused the rejection:

- **Drop silently** what lag, a despawned target or a burst can produce: distance, timing, a
  missing target, a rate-limit overflow.
- **Kick** only for a shape a correct client cannot send.
- **Ban** only on evidence impossible without an exploit, such as a client firing a remote the
  client never sends.

Log each rejection through the project's log port with a stable reason and the user ID. Rate-limit
the log itself, so a flood of requests cannot flood the log.

## Replicated code

Every LocalScript, client-run Script and replicated ModuleScript can be decompiled, even when
disabled or never required
([Access control](https://create.roblox.com/docs/scripting/security/access-control)). Server logic,
server-only branches and secrets stay in server-only containers, never in a shared module behind an
`IsServer` check.

## Hostile-input tests

Invalid-request coverage, which [tooling](tooling.md) requires, sends hostile input to the handler
through its fakes:

- wrong types;
- NaN and inf in every float and vector component;
- overlong and invalid-UTF-8 strings;
- unknown IDs and other players' IDs;
- out-of-range targets;
- stale or out-of-order session and round IDs;
- concurrent duplicates and bursts past the rate limit.

Each case is rejected with no grant and no change to state.
