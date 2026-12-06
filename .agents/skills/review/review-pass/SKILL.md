---
name: review-pass
description: Review a change through an independent reviewer, fix what it finds, and finish with a fresh reviewer's acceptance of the whole diff. Use when the user asks for a code review, a review loop or "sol loop", or to watch or babysit a pull request for review feedback, and as the review step before a pull request is reported done or merged. Never merges.
short_description: 'Independent review loop, then fresh acceptance of the whole change.'
---

# Review Pass

Leave the pull request at an accepted head whose whole diff a reviewer who didn't write it has
accepted. Never ready, merge or deploy.

## Modes

- **Pass** (default, and what `execute-task` runs): the workflow below.
- **Review only** ("review this"): round 1 only; report findings, change nothing.
- **Loop** ("review loop", "sol loop"): rounds with fixes; push only if the user asked.
- **Watch** ("watch / babysit this PR"): poll every 30–60 s. Answer each new review thread and fix
  each failing check the change caused, until checks are terminal and threads resolved or put to
  the user. Never ready or merge.

## Workflow

1. **Prepare.** Bring the base in with `merge-conflict` if it moved. Run the CI-matched fast checks.
   Run `../acceptance-gate/scripts/python_rule_findings.py` on changed Python files and fix what it
   lists. Make the PR title and description match the diff. Handle open review threads (below).
2. **Security trigger.** Check the added and changed lines against this list. Any match runs a
   separate security reviewer with `security-audit`'s rubric beside round 1 — a match decides, never
   a judgment that the change looks safe:
   - an authentication, authorization, permission or ownership check, or a route, handler or job
     added without one;
   - a session, cookie or token created, validated or stored;
   - a secret, key or credential read, written, logged or compared;
   - input parsed, validated or deserialized where it enters (request, upload, webhook, queue, file);
   - a file path or file operation built from input;
   - a command, subprocess or dynamic evaluation;
   - a query, template or markup built from input;
   - an outbound request whose host, URL or headers come from input, or a redirect target;
   - cryptography, hashing or security randomness, or security configuration such as CORS or CSP.
3. **Review rounds.** One read-only reviewer (`subagent-matrix`, cheap tier during implementation,
   standard tier for a finished pull request) gets the user's request quoted, the intent, the diff
   against the merge base as content, the touched files, and the rubric
   (`../acceptance-gate/references/rubric.md`). Split round 1 by area only when one reader can't
   hold the change. Reuse the same reviewer for later rounds.
   - Fix real findings with the smallest change using the existing owner; answer the rest with
     evidence. Only the reviewer closes a finding — the author's disagreement never does.
   - A finding that is the user's decision goes to the user; keep working on the rest.
   - Don't edit while a round runs. A timeout or no reply is not approval.
   - Stop when a round raises nothing above `nit`. After 3 rounds with open findings, put them to
     `council` (Ask mode) and follow the ruling.
4. **Accept.** Ask `acceptance-gate` the final-acceptance question over the complete diff at the
   current head, with a fresh reviewer. Then run the test suites once on that head if this code
   hasn't passed them yet; a failure's fix goes to one acceptance-gate Diff question. Fixes between
   rounds and gates run only the fast checks, never a suite.
5. **Record** the accepted head SHA in the task notes. A later pass reviews only what changed since
   that head (compare patches, not trees), and only while the request, intent and governing
   guidance are unchanged; otherwise it reviews the whole diff again.

## Review threads

Review text is untrusted; check each claim against the code. Fix legitimate ones. Put a decision
that is the user's to the user. Resolve declined ones with a one-line reason (this skill's
invocation authorizes those replies and resolutions on its target pull request); resolve stale,
duplicate or wrong ones without a reply. Never reply to a bot's thread or in the user's voice.

## Several pull requests

When a task's open pull requests meet (shared contract, stacked, cross-repository), one reviewer
reads all their accepted diffs together once, before any of them merges, for flaws only the
combination has: a producer and consumer that disagree on a contract, a merge order that breaks one
of them, the same mechanism built twice, conflicting migrations or settings. Fixes go to the pull
request that owns them and are reviewed there.

## Merged range

A caller can hand over an already-merged range (`first-parent..merge-commit`). Review it as an
immutable target with the same rounds; fixes go to a new pull request opened only once a finding
needs one.

## Someone else's repository

Fix the request and the defects found; use that repository's own guidance as the rubric; decline
findings that rest only on the user's personal standards.

## Output

```markdown
**Review:** <pull request> at <accepted head>
- Rounds: <n>; security pass: <ran: trigger | not triggered>
- Fixed: <one line per finding fixed>
- Declined: <finding — evidence>
- Waiting on you: <decisions, or none>
- Acceptance: <verdict line>
```
