---
name: acceptance-gate
description: Independent read-only verdict from a fresh reviewer — the final acceptance of a pull request's whole diff before it is reported done or merged, and the triage of an issue, finding or proposed deferral (fix, close, defer or do). Use from review-pass for final acceptance, from defer-scope before recording a deferral, or when a question needs an outsider's verdict.
short_description: 'A fresh reviewer accepts or flags a whole change, or triages an item.'
---

# Acceptance Gate

A fresh subagent that did not write the change answers one question and returns a verdict. It
judges by [the rubric](references/rubric.md).

## Running it

1. Run `scripts/python_rule_findings.py <files>` on the changed Python files first and fix what it
   lists, so the gate reads clean code.
2. Launch the `acceptance-gate` agent (or a read-only subagent at the standard tier per
   `subagent-matrix`) with: the question, the user's request quoted, the intent, and the complete
   diff against the merge base pasted or written to a file — never just a commit range. Include the
   touched files and project guidance paths.
3. Don't edit the files while it runs. A timeout or error is not acceptance.

## Questions

- **Final acceptance:** may this whole pull request merge? Asked once after review is clean.
- **Diff:** should this design stand? For a new foundation (schema, contract, core interface) later
  work builds on, a change of course from the plan, or a fix made after acceptance.
- **Triage / admission:** fix, close, defer or do (admission = may this deferral be recorded).
- **Proposal:** should this plan be built?
- **Base incorporation:** did the merge of the base keep the better of each colliding answer?

## After the verdict

- Repair every `defect` flag, then send the repair diff (and any "already settled" or "out of scope"
  answers with their evidence) back to the same gate, which re-reads the changed lines against its
  flags. Only a gate's acceptance closes a flag — never the author. Start a fresh gate only when the
  repair reworked the change rather than fixing the flagged lines.
- A `style` flag closes with its fix plus the author's re-read and fast checks; no new gate.
- A `defect` flag on a state that no real writer path reaches is answered with that evidence, never
  repaired.
- An `ask` verdict is the gate poking a hole it cannot settle by reading: answer each question to the
  same gate with evidence, never assertion. When the answer needs an experiment (a test, a seeded or
  scenario run, a measurement, a trace through the code), run it first and send what it showed. The
  gate then accepts, flags or asks again; each exchange counts as a round.
- After 3 failed rounds on the same change, put it to `council` (Ask mode) and follow the ruling. A
  ruling never accepts a confirmed defect, exploitable vulnerability or failing required check.
- Record the accepted head SHA in the task notes; a later merge re-gates only if the patch changed.

## Output

```markdown
Gate: <question> — <item>
Verdict: accept | flag | ask | fix | close | defer | do
- <per question: what the change could break, why reading can't settle it, the evidence that would>
- <per flag: [defect|style], quoted line, what's wrong, the rule or intent it breaks, the remedy>
- <per acceptance: why each notable addition is sound>
Greps: <five-grep hits, or "no hit">
Guards: <each added guard with the writers it read, or "none added">
Holes: <each altered, cut or replaced behavior: what now covers it — settled by <evidence> | ask>
Reuse: <each function, helper, validator, component or type added: terms searched across the repository and its shared packages, and the owner found or "none">
Product choices: <each with the user's words that settle it, or "none">
Workarounds: <each, or "none">
```
