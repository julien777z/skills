---
name: subagent-matrix
description: Apply when deciding whether to delegate and before every subagent launch, reviewers and gates included. Covers the capability tier and model, reasoning effort per tier, the worker brief and reporting a launch that cannot start.
short_description: 'Decide whether to delegate, pick the tier and model, and brief the worker.'
user-invocable: false
---

# Subagent Matrix

## When to delegate

Do the work yourself by default. Delegate independent scopes that can run in parallel, or where
independence matters (a reviewer judging work it didn't write). Delegation never extends the
user's authorization or relaxes safety requirements.

- One owner per coherent scope: coupled steps (one reads another's schema, calls its interface or
  extends its code) go to one worker in order. Parallel workers never share files or resources; a
  rename or move that sweeps the codebase is pushed first and the workers it touches start from it.
- At most five execution workers at once (reviewers and gates aside), sized by load, not per
  item. A follow-up after a worker finished goes to a fresh worker.
- An independent step (gate, finding validator, skill-test reader) gets a fresh subagent per
  question. A gate re-reads the repairs of its own flags, and a review loop may keep its reviewer.

## Tiers

Families, resolved at launch.

| Tier | Codex | Claude | Effort | Use for |
| --- | --- | --- | --- | --- |
| `cheap` | Terra | Sonnet | high | Bounded tasks, captures, reviewers during implementation |
| `standard` | Sol | Opus | medium | Default; final pull-request review, acceptance gates |
| `advanced` | Astra | Fable | medium | Only when the calling skill selects it |
| `specialist` | — | Mythos | medium | Only when the calling skill selects it; else `advanced` |

1. **Tier:** the user's choice, then the calling skill's, then the table; never your own model.
   Nothing raises an assignment above its tier.
2. **Effort:** the tier's, unless the user or invoking skill says otherwise.
3. **Model ID:** from the host's selector or catalog (T3 Code: `orchestrator_capabilities`, then
   `delegate_task` when the native tool lacks the family), else the provider's official catalog.
   Never hard-code or guess IDs.
4. **Launch the real assignment**; only the host's unsupported receipt means unavailable, and it
   allows only a fallback the calling skill declares. No probes. Never change repository or global
   settings to make a launch work. A capacity refusal moves to the same tier on the other provider
   unless one is required, never lower or in-process; a worker it stopped is resumed in its thread.
5. **Dispatch**, unless an open pause covers it (`stop-gates`), through the session's agent tool with explicit model and effort and no inherited
   history (Codex: `fork_turns: "none"`); otherwise its review or gate doesn't count.

## Watch what you start

Anything you start that can run past the turn (a background subagent, delegate, command or
headless run) gets check-ins on the host's scheduler (Claude: `CronCreate`): about 1 and 5 minutes
after launch, then every 30 minutes until it finishes, over any harness default against polling.
A check reads the latest activity (log growth, last actions, output) and judges whether the work
is on track, not only alive; stop and fix work that is stuck, looping or off track. One recurring
check covers everything running; delete it once nothing runs.

## Worker brief

Resolve the requirements governing the worker's files before dispatch. A role a skill defines
(reviewer, gate) gets that skill's path to read whole plus the assignment's facts, never a
paraphrase. Implementation and fix workers get:

```text
Goal: <outcome, the user's words, decisions, what is out of scope>
Files: <paths to change>
Repo / worktree / branch / head: <values; the worker pushes to that branch; for a consumer of a
contract another pull request changes, also the producer head to regenerate at>
Requirements: <governing rules and guidance, with paths, the producer's rules included>
Worker rules: <the paragraph below, word for word>
Checks: <fast checks before each push; suites to run once at the end, or none>
Findings (fix only): <each finding verbatim with its remedy>
```

The worker reuses an existing owner before writing new code; never drops a check, behavior or test
the base carries to apply a remedy the finding doesn't name; regenerates a changed contract at the
named producer head and follows the producer's rules through that contract, never a copy; hands up
out-of-scope work and any subagent step it can't launch; confirms its checks run against its own
worktree's code; runs checks, reads the result, then pushes in a separate command; waits on
background jobs it needs; stops what it started; ends with nothing unpushed; and reports branch,
head, files and check results.

Verify that head and those results at the source before using them. Only the top-level agent
runs an assignment in process, when no launch works; that result lacks independence and never
accepts the change it judges.

## Launch failure

```markdown
## Subagent launch fallback
- **Assignment:** <step>
- **Dispatch:** `<model>` / `<effort>` / `<history>`; arguments `<names, safe values>`
- **Host receipt:** <verbatim, or none and why>
- **Classification:** <not exposed | no model ID | unsupported | denied | capacity | failed>
- **Fallback:** <held | handed up | in-process, without independence>
```

A worker's self-reported model is a label, not evidence.
