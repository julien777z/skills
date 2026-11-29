# Structured player data with ProfileStore

Use **[ProfileStore by loleris / Mad Studio](https://github.com/MadStudioRoblox/ProfileStore)** for structured player profiles, behind one server-side player-data owner. It owns cached profile sessions, periodic saves, and lock handoff between servers. The creator's [DevForum announcement](https://devforum.roblox.com/t/profilestore-save-your-player-data-easy-datastore-module/3190543) explains the intended use. It is not a leaderboard or shared, frequently written global-state store.

Pin a maintained upstream release through the project's dependency manifest and preserve its license. Keep exact resolved commits in the lockfile. Keep it server-only behind one typed profile service.

Follow the [official tutorial](https://madstudioroblox.github.io/ProfileStore/tutorial/) for acquiring a session when a player arrives, canceling when they leave during loading, associating the user ID, reacting to session loss, and ending sessions on departure. Make gameplay wait for a valid profile. Recheck player presence after asynchronous acquisition and release a session acquired after departure. A failed load must never become a default profile saved over unknown data.

Consult the [current API](https://madstudioroblox.github.io/ProfileStore/api/) before integration. Write only during active ownership, without yielding between the ownership check and critical mutation. Do not bypass normal session locks with the steal option. A save request or session-end callback alone is not proof of durable completion; verify the documented saved-data/after-save boundary for teleport handoff. Use Mock for disposable local checks and a separate validation namespace for real save/rejoin tests; these provide different evidence.

Every game ships versioned, append-only migrations from its first saved profile, released or not: testers and staging players keep their profiles across builds just as players do. No project or release-stage policy opts out, and a new store name or a reset of existing profiles never stands in for a migration. A disposable test profile may be reset only when the project authorizes that operation and identifies the affected keys.

- **Each saved-shape change appends one migration**: a field renamed, removed, split, retyped or given a new meaning. Test it against the actual earlier shape. Never edit or reorder a shipped migration.
- **A migration works on the stored shape**, on its own copy, replacing each nested table it changes rather than editing it in place. It is self-contained: it requires no module that describes today's shape, since those change later.
- **A guard test fails a shape change that has no migration.** Record the saved shape of each version (field names and value types, recursively, from a profile with every map and list filled), check that the current template encodes to the newest record, and check that the oldest recorded profile migrates to it.
- **Order on load:** migrate, then reconcile, then validate. A field added with its default and type is filled by reconciliation. ProfileStore's `Reconcile` also fills missing list entries from the template, so a profile that saves lists fills only missing top-level fields.
- **Reject data from a newer version** without writing it, so an older server never overwrites it, and ask the player to rejoin.
- **A failed migration never saves over the stored profile.** The migrated profile reaches the store only through the next normal save.

Define the migration API and rollout behavior in the consuming project.

When verifying real persistence with a ProfileStore version that exposes `DataStoreState`, assert it reaches `"Access"` after bounded initialization. Selecting the non-Mock store alone is insufficient when the installed version can fall back to an internal mock after Studio API access fails. Keep that failure distinct from a successful durable save. In a dedicated test experience, inspect Studio’s Experience Settings → Security → Enable Studio Access to API Services; re-run in a fresh Play session after the authorized setting is saved. Do not enable access on a live-data experience just to simplify a test.
