# Security Rubric

Criteria only; it is read on its own by writers, reviewers and the acceptance gate.

## Only Report What You Can Exploit

A finding names a concrete attack: who the attacker is, what they send, what they get. "Could
theoretically" or "potentially" marks where the research stopped — finish it or drop the finding.

A missing second layer, where a remaining layer stops the attack on every path, is a hardening note
naming that layer, never a finding and never given a severity. A layer that covers only some paths
leaves a finding on the rest.

Understand the trust model first: designed behavior, such as a fully trusted admin doing admin
things, is not a bug. A checklist deviation is not a finding, and an architecture choice such as
rate limiting at the edge is valid.

## Precedents

A finding resting on one of these is rejected unless its trace shows the precedent's own condition
broken.

- **Trusted inputs.** Environment variables, CLI flags and deployment configuration are set by
  operators. This covers who sets a value, never what runs when nobody does: a control that skips or
  weakens itself when its value is unset is still a finding.
- **An agent's own access to a credential.** Seeing a credential in a prompt, private configuration,
  tool input or output, or execution history is authorized access, not exposure, and never by itself
  warrants revocation — in a review or any other task. A credential is exposed only on evidence that
  it reached an unauthorized recipient, a public surface or a compromised destination. Keep
  secret-safe handling and don't surface values needlessly.
- **No reachable attacker.** A product without released users removes attackers only where project
  guidance says the deployment is unreachable.
- **Identifiers.** A random UUID needs no further enumeration guard.
- **Framework escaping.** React, Angular and auto-escaping templates cover cross-site scripting
  unless something bypasses them: `dangerouslySetInnerHTML`, `bypassSecurityTrustHtml`, a raw or
  `safe` filter, escaping turned off.
- **Client code.** Missing authorization or validation in client-only code is not a finding; if the
  server lacks it, the finding is on the server.
- **Logging.** Logging URLs or non-sensitive data is not a finding. Logging a secret or credential
  is, and so is personal data in a record that reports no failure. A failure's message, traceback
  and warning or error values are never a finding for the personal data they hold; a secret in them
  still is.
- **Outbound requests.** Server-side request forgery needs control of the host or protocol; control
  of the path alone is not a finding.
- **Model prompts.** User content in a model prompt is not a finding alone; what the model's output
  may then do is.
- **Patterns.** Untrusted input in a regular expression, and ReDoS, are not findings.
- **Out of scope.** Test-only code (except a live secret committed there), documentation, outdated
  or vulnerable third-party dependencies, and memory safety in memory-safe languages.
- **Scripts and workflows.** Shell command injection and CI workflow injection need a concrete path
  by which untrusted input reaches them.

## Severity

Likelihood and impact together. If the concrete damage can't be described, it is lower than it
looks.

- **CRITICAL** — unauthenticated remote code execution, full database dump, admin takeover without
  credentials.
- **HIGH** — authenticated remote code execution, injection with exfiltration, stored cross-site
  scripting that fires for every user, authentication bypass, or complete defeat of an explicit
  permission or role boundary for an action with real consequences.
- **MEDIUM** — a targeted exploit needing specific conditions, a forged state change, disclosure of
  secrets or credentials, or a business-logic bypass with real but limited reach (needs
  authentication, confined to the attacker's data, or uncommon conditions).
- **LOW** — disclosure of non-secret data, denial of service needing sustained effort.

For a logic finding, HIGH versus MEDIUM turns on whether it defeats an explicit security boundary.
Defense-in-depth gaps are never rated HIGH or CRITICAL; don't pad a report with LOWs, and say what
the codebase does well.

## What A Surviving Finding Has Been Put Through

Each test applied by someone trying to kill the finding:

1. **Exploitation** — every step of the trace does what it claims, and the exact triggering input
   can be built.
2. **Impact** — what the attacker actually gets; learning field names or causing an error is LOW at
   best.
3. **Baseline** — identify what the application is and its comparables, never a hardcoded list. A
   comparable exploited through the same pattern strengthens the finding; one unexploited for
   decades must be understood before reporting.
4. **Mitigation** — whether middleware, a database constraint or a framework default already stops
   it.
5. **Parser and runtime behavior** — verified against the spec or a real run, never intuition; the
   most convincing false positives start with "the parser will interpret this as".

Kill false positives hard without killing real findings. "Nothing found" is a valid result after
pushing hard. Don't stop at "it uses parameterized queries": check every raw query, dynamic
identifier, search path and builder bypass, and hunt business logic, state machines, chained attacks
and implicit trust, which scanners miss.

## Find The Smallest Fix Before Proposing One

A trace that ends at a sink tempts a fix written for the sink. Ask in order:

1. **An existing guarantee the code doesn't read** — a provider's verification flag, signature,
   expiry or scope; a platform constraint; a library check hand-rolled here. Look here first; it is
   the most missed.
2. **Delete the surface** — the route, fallback, optional field or unused mode that creates the
   exposure.
3. **A product decision** — requiring an invitation, dropping an affordance. Not the auditor's to
   take: report it beside the shipped code fix, priced honestly, never replacing it.
4. **Only then new enforcement** — a guard, policy object, claim check or schema change.

Never offer or recommend an option a standing rule forbids, such as gating an operation on a second
permission. Report a materially simpler alternative (fewer new symbols, no new abstraction, no
migration, no new failure mode) even when you don't recommend it, with each option's real cost.
State the conditions the exploit rests on in the finding and keep them in every retelling — "the
provider must permit X" usually names both the honest severity and the smallest fix.

## Building It Safely

- **Use the guard that exists.** Authentication, authorization, validation and escaping go through
  the repository's existing middleware, dependency, policy, schema or framework default, never a
  parallel hand-written check. A route, handler or job added without the guard its siblings carry is
  a defect of the change that adds it, fixed there; in existing code it is a finding only when its
  trace reaches an attack.
- **Assert what a provider vouches for** — a token's signature, expiry, audience and scope; a
  webhook's signature; a payment's or identity's verified state — and refuse what it doesn't,
  rather than trusting the payload's own claims.
- **Keep data and code apart.** Bind every value through parameterized queries or the builder;
  allow-list every identifier, path segment, command, URL host and deserialized type built from
  input. No `eval`, shell string or unsafe deserializer fed from outside input.
- **Enforce caller policy at the boundary.** Trace caller authentication, operation permission and
  resource authorization on every path, delegated work included. Declare distinct caller
  restrictions in shared policy, enforced commonly (middleware, decorator) before the handler runs.
  For each read and write, authorize the caller against the owner the store holds and scope the
  query to that owner. Ownership and scope come from the store or the verified identity, never from
  a value the caller supplies, even when every caller agrees; prove it with a counterexample —
  a missing or unrelated scope cannot read or change the data. Internal calls use the authority
  already established for them.
- **Keep secrets where they belong.** No secret, token or credential in source, fixtures, logs,
  error messages or client bundles; take each from the repository's configuration owner.
- **Add no surface the request doesn't need** — no debug route, permissive fallback, wildcard
  origin, optional bypass or unused mode.
- **A control's own setting is required.** A key, secret, allow-list or limit a control reads is
  required configuration, so a deployment without it fails to start; only a default giving full
  protection may stand in. A control that weakens itself when unset is the optional bypass above.
