---
name: tailscale-config
description: Reconcile every affected consumer when changing Tailscale policy, tags, services, routes, OAuth clients, credentials, or their runtime and automation references. Run before the change; the repository where a symptom appears never bounds the consumer inventory, and shared authority is retired only after every affected execution surface is verified. A Tailscale failure met during the task also gets a guidance diagnosis through edit-skill.
short_description: Reconcile Tailscale authority and every affected execution consumer.
---

# Tailscale Config

Change a shared security dependency only with every affected consumer accounted for. Source
configuration, credential identity, deployed environment and automated runner are separate proofs:
agreement in one never establishes another.

## Policy

- Tag environment-specific resources by environment; add a role suffix only when roles in that
  environment need separate authority, and create no tags for unused roles.
- Groups grant people access and own tags. Service and route policy uses environment-scoped resource
  tags, never individual emails or broad cross-environment tags.

## Workflow

1. **Bound it.** Establish the authorized outcome, environments and what may be mutated. Read each
   repository's deployment procedure and configuration owner from its workflows, deployment config
   and README — reading it authorizes inspection, never a rollout.
2. **Inventory consumers.** Find the Git repositories in the user's authorized collection, sibling
   roots, worktrees and earlier task targets (no unrelated crawling), one row per remote. Check each
   one's remote default-branch configuration, not just the repository showing the symptom. Add the
   live deployments, nodes, services and runners the changed authority reaches, including ones with
   no source declaration. Record this manifest before any change. Consumers outside the authorized
   scope stay listed as unresolved; get authority before touching them, and never retire what they
   use. Work in isolated task worktrees.
3. **Trace authority.** Read current tailnet policy and live resource and OAuth metadata. For each
   changed dependency trace producers and consumers, and each consumer operation back to the
   authority supplying it: groups, tag owners, grants or ACLs, service and route permissions, OAuth
   scopes and permitted tags, and the credential each operation actually uses. Check current
   provider documentation; never assume one tag or scope implies another permission.
4. **Map credentials.** Map each OAuth client ID to every consumer and its reference: source settings,
   manifests, deployment specs, effective runtime references, organization, repository and
   environment secrets, workflow bindings. Record names, locations and client IDs — never values,
   and never dump whole environments or secret stores. A secret's name proves a reference, not its
   identity: confirm identity by provider metadata or minimal private access through `proton-pass`.
   An unreadable consumer or unknown identity is unverified, never absent.
5. **Choose the target authority** from each consumer's operations and environment boundary. A shared
   client and per-environment clients are both fine under least privilege; split when sharing would
   give a consumer another environment's authority. Never broaden permissions just to make a failing
   operation pass. Keep service access decisions in tailnet policy, check every route to the backend
   (including around a gateway), and when a shared identity can bypass the boundary give the
   consumer a narrow identity and remove the broad grant — never compensate with a second access
   policy, a service secret or a forwarded proof header. Keep application authentication and
   cross-origin protections. Put any unsettled security choice to the user before applying it.
6. **Cut over** with a sequence that keeps required consumers working, updating every in-scope
   consumer through its existing owner (source, live runtime binding, runner reference) and
   following each target's deployment procedure and approvals. A prepared source change or secret
   update is not a deployed cutover.
7. **Verify both ends** with the identities and environments that will run: the producer operation
   (provisioning, service publication, route approval) and the real consumer path through the
   boundary. Automated jobs are verified with their actual runner identity and secret scope — a
   local credential test, green workflow, active deployment, policy check or a health endpoint that
   bypasses the boundary proves nothing alone. When narrowing, confirm allowed access works and
   excluded identities, routes and operations are denied. Record client ID, target, operation and
   revision or run for each.
8. **Retire last.** Re-read the whole manifest and live references; reconcile stale references, new
   consumers and changed identities, repeating any verification they invalidate. Revoke an old
   client or authority only when every consumer has verified cutover and nothing live or automated
   references it; an unresolved consumer blocks retirement and completion. Read back the
   retirement and recheck the producer and consumer operations.

Discovery yields evidence and obligations, never permission to mutate new environments, broaden
access, merge, deploy or revoke beyond the authorized outcome. Keep the consumer map and credential
metadata in private task notes.

## Failures met

Each Tailscale failure met during the task also goes to `edit-skill` for a guidance diagnosis while
the repair continues; keep the failing execution, identity, operation, effective authority and
missing check in the task notes. Shared guidance generalizes the failure class and never names the
incident's repositories, environments, clients or secrets.

## Report

Verified authority and consumer cutover, delivery links, producer and consumer checks, retirement
state, and each unresolved consumer, unknown identity or pending approval with its next action.
Never report complete from source agreement alone.
