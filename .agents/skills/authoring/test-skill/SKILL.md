---
name: test-skill
description: The one way to test a change to agent guidance under `.agents` — validate it, exercise new behavior on realistic scenarios when the change adds a process or step, then review it with review-pass. Use for every guidance edit before it is reported done or merged.
short_description: 'Validate, scenario-test and review a guidance change.'
---

# Test Skill

A guidance change is done when it is valid, it makes agents do what it says, and an independent
reviewer accepts it. Keep the test proportional: most edits need only steps 1 and 3.

## 1. Validate (always)

From the repository root, run `python3 .agents/skills/authoring/test-skill/scripts/validate_sources.py check`.
It runs the sync tool the Agent Sync workflow pins in a scratch copy, and checks that every named
skill and cited section exists and that no file exceeds its word budget (`scripts/budgets.json`).
Fix everything it reports. `validate_sources.py readers <skill>` lists who names a skill — run it
before renaming or removing one, and update every reader.

## 2. Scenario test (only when the edit adds a new process or step)

A rewording, tightening or move of an existing rule skips this; the review in step 3 judges it.

1. One fresh subagent that did not write the edit writes the scenarios: the smallest set covering
   the changed behavior, one per failure class, each a realistic task with pass criteria fixed
   before any run. A miss observed on real work becomes a scenario built from that case.
2. Run each scenario with a fresh reader that sees only the edited guidance and the task. Run the
   original text as a control only when you will claim an improvement and have no observed miss
   under the original text. Actions that change state run in a disposable clone or worktree.
3. The scenario writer grades each run against its fixed criteria from what the reader actually did
   and produced, not what it said.

The round is advisory: one sample per scenario is evidence, not a verdict. A miss becomes a
correction for the next edit, not a rerun; it never blocks the merge.

## 3. Review

Run `review-pass` on the guidance diff, with the user's words that asked for the change and the
scope statement as the intent. The reviewer checks the change against `edit-skill`'s writing guidance:
it does what the scope says, at the right breadth, in the one owning place, without duplicating
another file, and without leaving a reader able to repeat the miss.

## Output

```markdown
**Guidance test:** <change>
- Validator: <pass | problems fixed>
- Scenarios: <n run — pass/miss per scenario | skipped: no new process>
- Review: <accepted at head | open findings>
```
