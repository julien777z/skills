# Hunting Protocol

A hunter reads a scope as an attacker would. Split the surface by attack class and by subsystem
(auth, plugins, media pipeline, comments each their own partition before any class doubles up); with
fewer hunters than partitions, cover the riskiest first and name the ones not reached.

A hunter's brief names this file at its installed path as the protocol, with the rubric, and carries
only the hunt's facts: the map of the target (architecture, trust model, input surfaces) verbatim,
its attack class and scope, and starting file paths. It never copies or trims this protocol.

## How to hunt

Don't check that defenses exist; try to break them. Follow data through every layer — entry,
validation, transformation, storage, retrieval, output — because bugs live between layers.

1. **Sad paths.** Error handlers, fallbacks, catch blocks, defaults, timeouts, retries, cleanup. Does
   a failed validation leave state half-changed?
2. **Boundaries.** Empty, maximum length, null versus missing, zero, negative, Unicode, first and
   last item, one past the limit, the moment a token expires.
3. **Assumptions between components.** Where is trust implicit — the database trusting the API's
   validation, the renderer trusting sanitize-on-write, middleware trusting route registration?
4. **Wrong order.** Step 3 before step 1, delete during create, callback before request, replay of a
   finished flow.
5. **Concurrency.** Two requests on one resource, modify while reading, two users claiming one
   unique resource.
6. **Parser disagreement.** Schema versus database, router versus application URL parsing, declared
   content type versus body, extension versus MIME type versus magic bytes.
7. **Round trips.** Does stored data come back the same — encoding, double escaping, relative paths,
   lost types?
8. **Configuration.** Missing or default config, an environment variable overriding a control, a
   flag disabling validation, first-run posture.
9. **Privilege.** For each state change, trace back to the permission check: right permission, right
   resource, and no parallel path that checks differently.
10. **Leaked context.** Internal paths, stack traces, timing, sizes, version headers, surviving debug
    endpoints.
11. **Overriding parameters.** Any input that changes a security-relevant default, and whether that
    override is permission-gated.
12. **Unverified claims.** Self-declared identity, capability or metadata driving a trust decision.

You may start at most two research agents over the whole hunt, each with one subsystem and one
question, when judging a finding needs a subsystem understood in depth; read a single file yourself.

Your scope is your focus, not a boundary: report a bug in another category you notice on the way.

Before reporting, apply the rubric's **Only Report What You Can Exploit**, **Precedents** and the five
tests. Return only survivors, each with its concrete attack and trace (file, line, enclosing scope),
or "No exploitable vulnerabilities found" when that is honest.
