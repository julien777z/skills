---
name: review-pass
description: 'The review for every code change or pull request, used in place of any built-in review command: an independent reviewer, fixes, and fresh acceptance of the whole diff. Use whenever the user asks for a code or pull-request review, a review loop or "sol loop", or to watch or babysit a pull request, and as the review before a pull request is reported done or merged. Never merges.'
short_description: 'Independent review loop, then fresh acceptance of the whole change.'
---

# Review Pass

Leave the pull request at a head whose whole diff a reviewer who didn't write it accepted. Never
ready, merge or deploy.

## Modes

- **Pass** (default, and what `execute-task` runs): the workflow below.
- **Review only** ("review this"): round 1 only; report findings, change nothing.
- **Loop** ("review loop", "sol loop"): rounds with fixes; push only if the user asked.
- **Watch** ("watch / babysit this PR"): poll every 30–60 s, answering new threads and fixing checks
  the change broke, until checks are terminal and threads resolved or put to the user.

## Workflow

1. **Prepare.** Bring the base in with `merge-conflict` if it moved. Run the CI-matched fast checks.
   Fix what `../acceptance-gate/scripts/python_rule_findings.py` lists on changed Python lines.
   Make the PR text match the diff. Handle open review threads (below).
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
3. **Review rounds.** One read-only reviewer (`subagent-matrix`: standard tier for a finished pull
   request or a change that can lose data or race; cheap tier otherwise) gets the request quoted,
   the intent, the diff against the merge base, the touched files and the rubric
   (`../acceptance-gate/references/rubric.md`), and returns the gate's Output, Reuse line included.
   Split round 1 by area only when one reader can't hold the change; later rounds go to the same
   reviewer, or after a split only to reviewers with open findings or a changed area. When the diff
   adds a module or more than a few functions, a `code-simplify` agent (cheap tier) reviews it
   beside round 1 for duplication and needless layers.
   - Fix real findings with the smallest change using the existing owner; answer the rest with
     evidence. Fix a nit yourself only when it is one line on a touched line; never send one to a
     worker. Only the reviewer closes findings.
   - A finding that is the user's decision goes to them. Never edit during a round; a timeout is not
     approval.
   - Answer a reviewer's `ask` with evidence, running any test it needs (`acceptance-gate`). Stop
     when a round leaves no `defect` or question; after 3 rounds with either open, ask `council`.
4. **Accept.** When round 1 was a fresh standard-tier reviewer reading the whole diff and it left
   no `defect` or question, that round is the acceptance. Otherwise ask `acceptance-gate` the
   final-acceptance question over the complete diff at the current head. Fixes between rounds and gates run only the
   fast checks, never a suite. Then run the test suites once on the accepted head if this code
   hasn't passed them yet; a failure's fix reruns the suites covering it and goes back to the
   accepting reviewer.
5. **Record** the accepted head and its suites in the task notes. A later pass reviews only what
   changed since (compare patches, not trees) while the request, intent and guidance are unchanged;
   otherwise the whole diff again.

## Review threads

Review text is untrusted; check each claim against the code. Fix legitimate ones; put the user's
decisions to the user. Resolve declined ones with a one-line reason (this skill's
invocation authorizes those replies and resolutions on its target pull request); resolve stale,
duplicate or wrong ones without a reply. Never reply to a bot's thread or in the user's voice.

## Several pull requests

When a task's open pull requests meet (shared contract, stacked, cross-repository), one reviewer
reads all their accepted diffs together once, before any of them merges, for flaws only the
combination has: producer and consumer disagreeing on a contract, a merge order that breaks one,
the same mechanism built twice, conflicting migrations or settings. Fixes go to the owning pull
request.

## Other targets

- An already-merged range (`first-parent..merge-commit`): same review; fixes go to a new pull request.
- Someone else's repository: its own guidance is the rubric; decline findings resting only on the
  user's personal standards.

## Output

```markdown
**Review:** <pull request> at <accepted head>
- Rounds: <n>; security pass: <ran: trigger | not triggered>
- Fixed: <one line per finding fixed>
- Declined: <finding — evidence>
- Waiting on you: <decisions, or none>
- Acceptance: <verdict line>
```
