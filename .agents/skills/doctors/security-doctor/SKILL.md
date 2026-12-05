---
name: security-doctor
description: Find and fix the exploitable vulnerabilities in a codebase — injection, broken access control, unsafe file and resource handling, weak cryptography and leaked secrets, business-logic and feature abuse, chained trust gaps, and code built without the guard its siblings carry — each proven with a concrete attack and closed with the smallest fix and a regression test. Use to audit, pen-test or repair a codebase's security, or to fix the findings of a security review. Run only when the user asks for it.
short_description: 'Find and fix the exploitable vulnerabilities in a codebase, each proven by a concrete attack.'
---

# Security Doctor

Every vulnerability names an attacker, what they send and what they get; every fix is the smallest
one that makes that attack fail, with a test proving it. A construction a rule names is proven by
the rule and the source that holds it. Run `doctor-protocol` with this rubric. `security-audit`'s
rubric, attack classes, hunting protocol and validation reference are the method; every audit
reviewer reads them whole. Audit, cross-cutting, final and validation agents run at
`subagent-matrix`'s specialist tier (`advanced` fallback); fix workers keep the default.

## Scope

- Exclude generated and vendored code.
- Reconnaissance once, before fan-out, as [reconnaissance](references/reconnaissance.md) says: the
  application kind and its comparable baseline; per deployable, its trust boundaries,
  authentication and authorization, and every input surface (routes, handlers, jobs, webhooks,
  message consumers, CLI entry points, file and archive readers, outbound requests, configuration
  that reaches behavior). Its architecture summary goes verbatim into every reviewer brief.
- Findings from a supplied security review enter as candidates by id; every candidate passes
  validation against the current tree before it becomes a finding. Candidates a precedent rejects
  stay outside the findings with location and precedent, and are counted.

## Pre-pass

- A secrets scan over the tree and its history.
- Literal searches: secret words and key headers, security to-dos, committed secret files, dynamic
  evaluation (`eval`, `exec`, `child_process`, `pickle`, `yaml.load`), permissive CORS, cookie
  attributes, redirect parameters.
- The package manager's audit of every lockfile.
- Unguarded surfaces: every route, handler, job and consumer with its declared guard, listing those
  missing the guard their siblings carry and every privileged router in a public app's schema.
- Controls with optional settings: every key, secret, allow-list or limit a control reads whose
  settings field is optional, and every branch on the environment's name in application code.
- A hit is a candidate to trace, never a finding. Records keep each hit's file, line and kind with
  the matched value redacted to its first four characters and length; read values in place, never
  write them into run records.

Measures: secret-scan hits in tree and history, hits per literal search, advisories per lockfile,
unguarded surfaces, optional-setting controls, confirmed findings by severity (zero open at the
end).

## Lenses

Each runs the matching checks of `security-audit`'s attack classes, with evidence traced to file and
line.

- **Injection:** untrusted input reaching a query, command, template or parser without binding or an
  allow-list, second-order through storage included; paths crossing subsystems go to the
  cross-cutting reviewer.
- **Access Control:** a weaker check on another path to the same state change; a body field
  overriding a restriction; a bulk operation checking the batch, not each item; an endpoint that
  authenticates without authorizing; records read or written without owner scoping. Compare every
  path to one resource across the repository.
- **Resource And File Handling:** path traversal, archive extraction outside its root, SSRF with
  host or protocol control, unsafe deserialization, check-then-use file races.
- **Cryptography And Secrets:** predictable values where secrecy matters; secrets in source, logs,
  errors, URLs or client bundles; the wrong key, non-constant-time comparison or an accepted
  failure in a signature or MAC check; misused primitives; error paths falling back to no
  protection.
- **Business Logic And Feature Abuse:** workflow steps skipped, replayed or raced; quantity and
  boundary abuse; legitimate features (export, import, search, preview, webhook, notification)
  reaching data above the caller's access; enumeration oracles.
- **Chained Trust:** a component trusting validation another performs differently, a token or scope
  wider than its name, a gap between revocation and enforcement, a rollback restoring too much.
- **Missing Construction:** a route, handler or job without the guard its siblings carry; provider
  guarantees never checked (webhook or token signature, verified flag, expiry); permissive
  fallbacks, optional bypasses, unused modes; a control that skips or weakens itself when its key,
  secret, allow-list or limit is unset — the setting becomes required.
- **Exposed Defaults:** committed secret files and working seed credentials, debug or development
  modes reachable in production, unprotected admin or diagnostic endpoints, permissive CORS with
  credentials, session cookies without protective attributes, unvalidated redirects, errors
  returning internals — each traced to impact before it is a finding.
- **Wildcard** (cross-cutting reviewer): the strangest code, half-finished features, API calls no
  client makes, features mixed without design, what history reverted.
- **Unsafe Construction A Rule Names:** a privileged router in the schema of a publicly reachable
  app (`fastapi.md`), a development or test secret value in application or library code, an
  environment-name branch that relaxes or varies security posture. The remedy is the rule's shape;
  hardening no rule names stays a note.

Each finding records the attack (who sends what, what they get) with the rubric's severity, the
smallest fix, and a regression test that performs the attack. A rule-construction finding cites the
rule and source lines, and its test fails while the construction stands.

## Reviewers And Validation

- Audit reviewers are cut by subsystem and attack class, riskiest first, as the hunting protocol
  says; each may start at most two research agents. The cross-cutting reviewer compares every
  access path to one resource across partitions, validation one component assumes another did, and
  data stored safely by one path and used unsafely by another, and runs Wildcard. The final review
  challenges hardening notes, precedent-rejected candidates, advisories left to the dependency's
  owner, and retained surfaces for attacks dismissed too early.
- Validation: merge candidates sharing a root cause; one fresh read-only refuter per candidate, then
  one fresh read-only verifier, not the author, who checks every factual claim against source;
  apply and report corrections; drop or report the rejected. Exploit validation applies to
  vulnerabilities; rule-named constructions are checked against the rule and source. At most ten
  agents per validation step per round (past ten, one subsystem per agent).
- Hunt in rounds until a completed round yields no new candidate that survives validation; there is
  no round cap. Rejected or duplicate candidates don't extend the loop, and an incomplete round (an
  unread partition, a missing reviewer) is never clean. Later rounds hunt only partitions and
  classes where the last round confirmed a finding, plus any never reached, with fresh reviewers
  given every earlier finding and rejected candidate.

## Boundary

- What may change: the code, tests, configuration, contracts and data migration a fix needs, plus
  its guard; no refactoring, and no dependency upgrade except one closing a confirmed finding.
- Close every confirmed finding in this run with the smallest fix that enforces access the product
  already intends. A change that widens access or changes who may see a record is the user's
  decision, never made silently.
- Every fix carries a regression test (`test-fixture`) that fails without it and passes with it.
- Hardening notes are reported, never changed, except rule-named constructions.
- A package advisory is a candidate: one whose vulnerable code an attacker reaches through this
  application is traced and fixed by upgrading; the rest are listed (package, version, fixing
  release) for the code-slop doctor.
- Guard a recurring shape with a lint rule against the unsafe call, or a structural test that fails
  when a route or handler is registered without its guard.

## Report

Keep it short: a summary line (scope and coverage, baseline comparable, findings fixed, decisions
with answers, hardening notes, pull request); a findings table (id, severity, attack, fix,
decision); hardening notes with why each isn't exploitable; precedent-rejected counts; advisories;
corrected rule-named constructions; guards; what the code does well; coverage gaps, stating that
no run proves code clean — the best single run finds about half — and that another run is
recommended.
