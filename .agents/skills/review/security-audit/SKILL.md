---
name: security-audit
description: Read before writing or changing code that crosses a trust boundary — input handling, authentication, authorization, sessions, secrets, cryptography, deserialization, file paths, subprocesses, outbound requests, templates — and for a security review of a branch, pull request or pending changes. Its rubric owns what counts as an exploitable finding, the precedents that rule false positives out, when a credential an agent has seen counts as exposed, how such code is built safely, and the smallest fix.
short_description: 'Security guidance for writing code and reviewing a change for exploitable vulnerabilities.'
---

# Security Audit

Find the exploitable vulnerabilities with real impact that a change adds or makes reachable, and
write trust-boundary code that adds none. [The rubric](references/rubric.md) is the judgment: what
counts as a finding, its severity, the precedents that reject one, how the code is built and the
smallest fix. Read it whole before writing or reviewing such code.

## While Writing Code

Before writing or changing code that crosses a trust boundary, apply the rubric's **Building It
Safely** to every line you write. A finding in those lines is the change's own defect: fix it in the
change, never leave it for a later decision.

## Reviewing a change

The scope is always a change — the one the caller names, or the merge-base diff against the remote
default branch plus untracked files the branch adds. A whole-codebase audit with no change in
question belongs to `security-doctor`.

1. Read every changed line with what it reaches: the entry points into it, the authentication and
   authorization on that path, and the sinks its data reaches.
2. Pick the [attack classes](references/attack-classes.md) those paths can carry and hunt by the
   [hunting protocol](references/hunting.md). A pre-existing finding met on the path is still a
   finding.
3. Try to kill each finding with the rubric's five tests and the [refuter's
   protocol](references/validation.md). Report only survivors.

A diff one reader can hold is reviewed in process. A larger one is split by trust boundary or
subsystem into at most four read-only hunters (`subagent-matrix`, specialist tier, `advanced`
fallback), riskiest slice first; merge findings that share a root cause, then give each one fresh
refuter. A run that cannot launch agents says no independent refuter checked its findings. Before
reporting, check every cited file, line and scope of each finding against the source yourself and
drop any whose trace fails.

The review edits nothing and commits no findings file. A finding outside the running task's own
lines goes back to the caller, who places it with `scope-of-change`.

## Output

```markdown
**Security audit:** <scope> — <n> finding(s), <in process | h hunters, r refuters>
- **Findings:** <F1 [severity] file:line — attack; impact; conditions; smallest fix, with any
  materially simpler alternative and its cost> or none
- **Hardening notes:** <H1 — the layer that stops it on every path> or none
- **Rejected by a precedent:** <count per precedent> or none
- **Read:** <the lines and paths traced. A clean result says no exploitable finding was seen in
  what was read, never that the code is safe.>
```

Keep the ids for every later mention. Detail past five items goes in a file under
`.agent_sources/` at the worktree root, sent with the result.
