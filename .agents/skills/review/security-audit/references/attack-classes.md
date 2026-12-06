# Attack Classes

Pick the classes the traced paths can carry, add application-specific ones, and split classes per
subsystem in a large codebase.

## Injection

Trace untrusted input to a dangerous sink for the application type: queries, HTML, shell commands,
templates, file paths, redirects and deserialization in web apps; buffers, parsers and format strings
in libraries; command construction and environment interpolation in CLIs; message serialization,
logs and LDAP or XPath queries in services. Look past direct paths: data stored safely then used
dangerously by other code; injection through field names, keys, headers and metadata; injection into
secondary systems such as logs, caches, search indexes and analytics.

## Access control

Verify the right permission, for the right resource, through the right mechanism: a path to the same
state change checking a weaker permission; a request-body field overriding what permissions restrict;
authentication without authorization; one resource with inconsistent checks across paths; bulk,
export and import operations without per-item checks. Split authentication bypass and authorization
logic between hunters in a complex model.

## Resource and file handling

Path traversal (symlinks, encoded sequences, null bytes); SSRF (redirects, DNS rebinding, URL parser
differentials); unsafe deserialization; archive extraction (zip slip); temp files; check-then-use
races on files; memory safety where the language allows it.

## Cryptography and secrets

Weak randomness for tokens, keys or nonces; hardcoded secrets or secrets in logs, errors, URLs or
client responses; broken key derivation, missing HMAC verification, nonce reuse; timing leaks on
secret comparison; primitive misuse (ECB, unauthenticated encryption, static IVs); an error path that
falls back to no crypto.

## Business logic

Where scanners can't look. For each major workflow: skipped, reversed or replayed steps and partial
failure without rollback; check-then-act races with business impact (double spend, double approve,
lost update); negative, zero, overflow, precision and string-number coercion; a check that is the
wrong one for the business rule, or input to one operation reaching an effect another restricts;
stored, configured or component data trusted because "it was validated on the way in"; expiry,
schedule and rate-window boundaries, clock skew and timezones; the security posture when config is
missing, a flag is off, a dependency is down or a migration is mid-way.

## Feature abuse and data leakage

Bugs in the design, not the code: export or backup reaching data above the caller's access
(including deleted, draft or pruned history); import or restore overwriting data or skipping
validation and permissions; search, filter or sort acting as an oracle for hidden records or fields;
enumeration through differing errors, timing, sizes or status codes, or through reset, invite and
registration flows; preview tokens unlocking more than one item, drafts found through search, feeds
or sitemaps, cache headers letting a CDN serve private content; user-set webhook or callback URLs
fetched without internal-network checks, before and after redirects.

## Chained attacks and trust boundaries

Map what a low-privilege user can do and look for combinations (ID disclosure plus IDOR plus no rate
limit; open redirect plus OAuth callback). Component A validates differently from what B needs
(length, truncation, re-validation); plugins reaching core state or storage. Second-order use: a
value safe where stored becomes a JSON path key, file path, template, URL or regex elsewhere. Scopes,
keys and sessions granting more than their name (a `read` scope listing drafts, a session surviving a
role downgrade, an AI tool inheriting the full session). Ordering gaps: use before setup completes,
between soft and hard delete, between revocation and cache expiry. Rollback, restore and undelete
reviving more than intended or bypassing current permissions.

## Wildcard

Find what nobody looked for. Read the strangest, half-finished or bolted-on code; call the API in ways
the client never does; look for hidden endpoints, parameters and headers in route registrations and
middleware; mix features not designed together; read git history for reverted fixes, commented-out
checks and once-committed secrets; plan sabotage with a valid account (corrupted data, poisoned
caches, exhausted resources); find irreversible operations an admin could be tricked into; question
environment assumptions (clock, DNS, local database, case-sensitive filesystem); see what the tests
don't cover. Verify every comment claiming code is safe, and read every line of anything named
`temp`, `hack` or `legacy`.

## Obvious things

Thorough and literal; check every item:

- Hardcoded passwords, keys, tokens (`password`, `secret`, `apikey`, `token`, `Bearer`,
  `-----BEGIN`, default passwords); committed `.env`, `credentials.json`, `*.pem`, `*.key`; a
  `.gitignore` that misses secrets, uploads or local config.
- Security TODO, FIXME, HACK or XXX comments; debug or dev mode reachable in production by variable,
  parameter or header; seed or example credentials that work in production; unprotected `/debug`,
  `/admin`, `/test`, `/status`, `/health`, `/metrics`, `/env`, `/.env` or `/config`.
- `eval()`, `exec()`, `child_process`, `Function()`, `vm.runInContext` or `import()` with dynamic
  input.
- CORS `*`, or credentials allowed with a wildcard origin; cookies missing `HttpOnly`, `Secure` or
  `SameSite`; open redirects through `redirect`, `return`, `next`, `url`, `goto` or `continue`; TLS
  not enforced; production errors returning stack traces, internal paths or SQL.

A flag is not a finding: trace the full path and impact first — whether the cookie holds anything
sensitive or script must read it, whether the field is ever populated with sensitive data — against
the rubric's **Only Report What You Can Exploit**.
