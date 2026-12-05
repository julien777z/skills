# Architecture

## Dependency direction

- Source is split by server, client and shared ownership: `Core` for game-independent
  infrastructure, `Features/<Feature>` for game behavior. Entry modules compose and start features.
  One server and one client startup root per place; keep functional engine override scripts
  separate and inspect their purpose before removing one.
- Core never requires feature implementation and never knows quests, map names or enemy IDs. Narrow
  composition files may combine feature contracts (profile defaults, the root Blink schema).
  Contracts hold only types, frozen constants, defaults or schema, and require only other contracts.
- Requiring a module for types still runs it: avoid cycles and engine work at load; resolve
  services and start subscriptions in explicit constructors or start functions.
- Expose a feature's public module or contracts; keep private modules private. Wire optional
  cross-feature events in the entry module through injected callbacks or GoodSignal. Mutual
  dependencies mean moving the shared contract, using a signal, or rethinking ownership.
- Rojo string-path requires: `@game/...` for public mounted modules, `./Name` or `../Name` within a
  module tree, `@self/Child` for children of a folder's `init.luau` (`./Child` resolves to a
  sibling). Use the actual sourcemap; avoid service-chain requires except at a runner boundary.
- State and tag unions use frozen constants with literal-preserving casts beside the feature
  contract; reuse generated network types. Registries check unique IDs and required fields.
  Separate mechanics from content definitions; never branch on named spells in generic rules.

## Server platform ports

- Server engine access sits behind typed ports: narrow function tables in domain terms, built at the
  composition boundary, with each service injected only the ports it uses. Engine values (`game`,
  `workspace`, `Instance`, `Enum`) stay in adapters, documented boundaries or roots; engine types in
  annotations are fine. An architecture check enforces this; never broaden its allowlist to hide
  coupling.
- Time, logging, players, persistence, networking, characters, world queries and teleportation are
  explicit ports returning domain values, with enums translated in adapters. Add only ports the game
  uses.
- Log through the typed `log` port with `LogService:Info` or `Warn`, a stable message and separate
  structured context; never log credentials or full profiles, and never `print(message, context)`.
  Warn for a recoverable failure; raise when the caller must unwind.

## Environment

Resolve the environment centrally and lazily: production, staging, development, test. Production is
explicitly configured; an unknown universe never silently uses production data. Leaked test-place
markers in a listed game universe are invalid test isolation. Studio uses mock persistence by
default; real persistence verification uses an isolated namespace and a cloud-backed editor, and
mock saves are never labeled durable evidence.

## Networking

- Declare server-client messages in feature-owned `.blink` files imported by the root schema;
  generate with the configured recipe. Never edit generated modules or add handwritten remotes.
  Only the network owner loads the generated runtime, at startup.
- Feature services take typed event or transport dependencies so tests deliver requests without
  traffic.
- Bound strings, arrays and numbers with syntax the pinned Blink supports (Blink 0.18.8's
  `Parser.Map` takes no range suffix; never claim an unenforced map bound). Generated types are not
  authorization: the server validates player, session and round ownership, proximity, targets,
  resources, rates and once-only outcomes, and derives positions, stats and rewards from its own
  state.
- Keep acknowledgments for pending UI operations; reject stale and duplicate requests without
  duplicate rewards.
- Sync handlers never yield; yielding work uses Async handlers and rechecks ownership after waits.
  A Single listener replaces earlier ones; Many listeners need explicit disconnect ownership.
- Under Jest, don't require generated Blink per spec; test handler policy through fakes and verify
  transport in a client/server Play test.

## Secrets

Keep credentials out of source, logs, fixtures, pull requests and generated artifacts. Scoped Open
Cloud credentials live in CI secrets; runtime integrations use Roblox's secret facilities; test,
staging and production resources stay separate. Scan staged files and full history with Gitleaks (a
history scan misses untracked files). Never expose credentials to privileged runs of fork code.
