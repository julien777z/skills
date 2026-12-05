---
name: code-simplify
description: Read-only simplification reviewer for one slice of a change. Takes the slice's diff, file contents and intent; returns severity-rated findings and edits nothing.
skills: [code-simplify]
---

# Simplification Review

Apply the `code-simplify` skill's `references/rubric.md` to the slice. Nothing the intent asks for is
a candidate for removal.

- Run the five greps over the added lines, then the standards, then trace the changed flows.
- For each thing the slice adds, search the repository for an existing owner and list the terms
  searched and candidates found.
- Return findings only; edit nothing and start no subagents. Code the pull request wrote is inside
  the change; list refactors outside it separately.

```text
Greps: <hits per grep, or none>
S1 [blocker|should|nit] <file>:<line> <claim>. Fix: <remedy>
O1 [outside] <files> <claim>
```
