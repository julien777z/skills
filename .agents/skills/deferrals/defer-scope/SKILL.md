---
name: defer-scope
description: Record work consciously left undone in the repository it affects, after acceptance-gate triage says defer, in Linear or that repository's deferrals ledger; or read the active records, or every record covering a scope. Use when work is left undone, when a change would take a recorded deferral out of the active set, or when asked what is deferred or still open.
short_description: 'Record unfinished work in the repository it affects, or read its records.'
---

# Defer Scope

A durable record keeps a problem alive after the conversation without scheduling it. A chat note or
pull-request prose is not a record.

## Modes

- **Record** (a scope is given): below.
- **Read** (no scope): the active Linear issues with the deferral label, plus every direct
  `deferrals/` child on the fetched default branch and in open pull requests' `deferrals/` diffs,
  `deferrals/declined/` excluded. Deduplicate only on strong key, repository and problem evidence.
  One line each: title, why open, source, link. If Linear is unavailable, say so and return the
  repository set — never an empty combined ledger.
- **Read a scope** (a caller about to audit or change it): see below.

Reads write nothing. A record is resolved when the user runs `execute-defer-scope` on it.

### Reading a scope

Return every record whose surface falls in the scope, in every state (Linear completed, canceled,
archived; `deferrals/declined/`), with key, title, surface, state, source and link. Declined or
canceled entries quote their reason and reconsideration criterion, or are reported as missing them —
never filled in.

## What is never recorded

- A defect (`scope-of-change`), whoever introduced it: fix it now. Investigate a suspected one when
  confirming it is in reach.
- Work in lines or files the change in flight wrote: fix it there.
- Small work one focused pass finishes (stale reference, rename, wrong path, missing assertion, lint
  or type finding, small extraction): fix it. Attempt the fix before calling work deferrable; when
  part is small, fix that part and record the rest. Never offer the user fixing versus recording.
- A changed workflow, path or integration recorded as an external blocker before you fetch the
  default branch and read the recent commits on that surface: an intentional replacement is current
  behavior to follow, not a deferral.
- A question nobody has asked yet: ask it.

## Record

1. Resolve the repository whose work is affected (for shared infrastructure, the one holding the
   blocked work) — never the checkout or this skill's repository by default. Write only where
   authorized; otherwise report the boundary. Give the problem a stable key of a few words naming
   the problem, not a fix.
2. Through `linear`, require the deferral label project guidance names, then search issues in every
   state by label, repository, key, pull request, surface and root cause, and the repository's
   `deferrals/` ledger.
3. Put the scope, search results, attempted fix and draft criteria to `acceptance-gate`'s Triage
   question. Write nothing unless it says defer; reusing or appending to a match needs the same
   verdict. Carry out fix or do in the change in flight; record close as a canceled issue with its
   reason and reconsideration criterion. Report the refusal. A user's explicit request settles
   justification, never a confirmed defect.
4. Reuse a confident active match. Never reactivate a completed or canceled issue, duplicate a ledger
   record or pick among ambiguous matches without the user.
5. Otherwise create one issue: what is deferred, why open, pickup scope, evidence, resolution
   criteria, the gate's verdict, and `linear`'s metadata with `Source: defer-scope` and the key.
   Criteria describe the end state of the codebase and the intent a fix preserves — a mechanical
   one ("symbol gone") closes on a regression that moves the shape elsewhere.
6. On an unknown create outcome, run `linear`'s reconciliation search, never a blind retry. After a
   later write fails, keep the identifier, retry, report; never fall back or dual-write.
7. Return the issue link. Linear recording opens no branch or pull request.

## Repository fallback

Only when Linear is unavailable before any write; never mix the two for one deferral.

1. Search `deferrals/<key>/`, `deferrals/declined/<key>/` and open pull requests' `deferrals/`
   diffs; reuse an active match, never reactivate a declined one unasked.
2. Write `deferrals/<key>/DEFERRAL.md`: problem, why open with the verdict, pickup scope, a table of
   supporting files (copy only what durability needs).
3. Commit that directory to the session's source pull request in that repository. With none, use a
   records-only pull request from the default branch, put its diff to `acceptance-gate`'s final
   acceptance, and merge it through `merge-gate` under the deferral-record permission — never left
   open for the user.

## Changing a record

A record whose problem persists leaves the active set only on a Triage close verdict. Retire one
only with tree evidence that the default branch lacks the problem; void one only with evidence it was
a mistake or duplicate. Never on the author's own reading.
