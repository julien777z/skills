# Player data and purchases

## ProfileStore

Use [ProfileStore](https://github.com/MadStudioRoblox/ProfileStore) for structured player profiles:
pin a maintained upstream release in the manifest, keep its license and resolved commits in the
lockfile, and keep it server-only behind one typed profile service. It is not for leaderboards or
frequently written global state.

- Follow the [tutorial](https://madstudioroblox.github.io/ProfileStore/tutorial/): acquire on
  arrival, cancel if the player leaves during load, associate the user ID, handle session loss, end
  on departure. Gameplay waits for a valid profile; release a session acquired after departure.
- Check the [current API](https://madstudioroblox.github.io/ProfileStore/api/). Write only during
  active ownership, with no yield between the ownership check and a critical mutation. Never use the
  steal option.
- Compose each feature's save contract into the profile shape. Preserve cancellation during load,
  presence checks after yields, serialized durable saves, session loss, shutdown and
  save-before-travel. A save request or session-end callback is not durable proof: verify the
  after-save boundary before a teleport handoff.
- Mock is for disposable local checks; real save and rejoin use a separate validation namespace.
  For real persistence assert `DataStoreState` reaches `"Access"` after bounded initialization
  (ProfileStore can fall back to an internal mock), with Studio Access to API Services enabled in a
  dedicated test experience, never a live-data one.

## Migrations

Testers' and staging profiles are retained data the migration converts. A reset or new store name
never replaces a migration; a project reset rule covers only the automated or validation profiles it
names, and a rule saying otherwise is reported for its owner to update.

- Each saved-shape change (field added, renamed, removed, split, retyped or redefined) appends one
  migration and records the new shape. Only a top-level field added with a default may take an empty
  migration; a nested addition needs a real one. Test each against the actual earlier shape. Never
  edit or reorder a shipped migration.
- A migration works on its own deep copy and is self-contained: it requires no module describing
  today's shape.
- A guard test records each version's saved shape (field names and types, recursively, from a
  fully populated profile), checks the current template encodes to the newest record, and checks
  the oldest record, migrated and reconciled, encodes to it.
- On load: migrate, reconcile, validate. `Reconcile` recurses and refills removed template map
  entries, so reconcile only missing top-level fields.
- Reject data from a newer version without writing it and ask the player to rejoin.
- A failed migration never saves over the stored profile. The migrated profile reaches the store
  only through the next normal save.

## Purchases

Monetization is added only when the user authorizes it; check Roblox's current receipt APIs first.

- One server owner holds the receipt handler and game-pass checks behind a typed marketplace port.
  Product IDs live in feature contracts with separate staging and production values.
- Never grant from a client prompt or client-reported success; show results from saved state.
- A developer-product grant changes only owned profile data and never yields. Record the purchase
  ID atomically with the change, and confirm only once the durable save holds the receipt; failed
  saves or lost ownership leave it unprocessed for retry.
- Repeated receipts never repeat rewards. Missing players, unavailable profiles, unknown products
  and nonpersistent environments never acknowledge an unsaved grant.
- Defer tools, UI and announcements until the saved grant is established.
- Bound receipt history with a stated retention rationale sized to purchase volume; truncation can
  let a very old redelivery grant again.
- Cache successful game-pass ownership per session, never a transient lookup failure as absence;
  apply new and joining-player perks through one policy.
- Test duplicate receipts, failed saves, session loss, delayed profiles, registration errors and
  unknown environments with fakes, then verify the real adapter separately. Studio test
  purchases and mock saves are not evidence of persistent staging behavior.
