---
name: linear
description: Create, find, and update Linear issues through the available Linear integration with dynamic team, workflow, project, and label discovery. Use when another repository workflow records or resolves work in Linear, or when the user asks to manage Linear issues.
short_description: 'Create, find and update Linear issues with discovered teams, states, projects and labels.'
---

# Linear

Never assume a workspace, team, project, state name or label set; discover them.

## Preflight

- Confirm with read operations that the integration is present, authenticated and authorized, and
  list the teams, states, projects and labels the operation needs. If it is absent, unreachable or
  lacks access before any write, return `unavailable` so the caller uses its fallback.
- **Team:** the caller's, else the team of a confidently matched issue for the same repository and
  concern, else the only accessible one; otherwise ask. Never guess from a repository name.
- **State:** the caller's choice or a category (started, completed, canceled), never a hard-coded
  name. Several states in the category, or none matching: ask and don't write.
- **Project:** only when required or set by a matched issue — the caller's, else the matched
  issue's, else the one project that clearly owns the work. Required but unresolved: ask and don't
  write. Optional and unclear: leave it empty.
- A missing or ambiguous required team or label is a configuration question for the user, not
  unavailability: never create a label, take a near match or fall back.

## Find before creating

- Search before every create, across active, completed, canceled and archived issues.
- Repository plus record key is strong identity. A pull-request reference only finds candidates (one
  pull request can track several records): a match also needs the same key, or the same source,
  surface and root cause. Title similarity alone is never a duplicate. Report ambiguous candidates
  instead of creating.
- Reuse a confident match and add missing context. Never reactivate a completed or canceled issue
  without a disposition that justifies it.

## Writing

- Labels: read the labels and their descriptions and apply the existing ones that fit, respecting
  group exclusivity. Never create a label unapproved or swap a near label for a required one; omit
  an optional label with no confident match.
- Title actionable; description holds the problem, evidence, affected surface, resolution criteria,
  and blocker or proposed correction. End with this block, field names exact:

```markdown
## Agent tracking

- Source: <invoking-skill | direct-linear>
- Repository: <owner>/<repository> | none
- Record key: <stable-key>
- Origin PR: <#number | none>
- Resolution PR: <#number | pending | none>
```

- Repository comes from pull-request metadata or an unambiguous hosted remote, never a directory
  name; ask when forks or several remotes make it unclear. `none` only for work tied to no
  repository. The caller supplies the key; for a direct request, agree on one before creating.
- Origin PR is where the work was found, Resolution PR the one completing it. `pending` only while
  one is expected and unopened — replace it as soon as it opens.
- Add a factual progress or disposition comment before changing state. Use a completed state only
  when the caller says its completion condition is met.
- Once a write succeeds, Linear owns the record: retry or report a failed update, never create a
  second record elsewhere. A create with an unknown outcome may have succeeded: reconcile with
  bounded searches by repository and key before retrying; if still uncertain, report it blocked and
  create nothing.

## Cancel or delete

- **Cancel** real work that is declined or deprioritized, with its reason and what would reopen it.
- **Delete** a record that never described work: a mistake, duplicate or wrong finding. A canceled
  mistake falsely claims someone weighed and declined it.
- Work done, or made irrelevant by a landed change, moves to a completed state with evidence.
- With no delete operation, say the record should be deleted and why and ask the user to remove it;
  never cancel instead, never call it deleted, report its real state. Never claim to archive an issue
  by hand.

## Report

Every issue read, created, reused or updated, with identifier, URL, labels and state applied, and
any ambiguity, unavailable operation or pending metadata update.
