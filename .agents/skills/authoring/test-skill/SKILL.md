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
Fix everything it reports. Then run `validate_sources.py growth`, which reports each file's net words,
new skills and new skill references against the default branch, and include its output in the
review's intent. `validate_sources.py readers <skill>` lists who names a skill — run it before
renaming or removing one, and update every reader.

## 2. Scenario test (only when the edit adds a new process or step)

A rewording, tightening or move of an existing rule skips this; the review in step 3 judges it.

1. One fresh subagent that did not write the edit writes the scenarios: the smallest set covering
   the changed behavior, one per failure class, each a realistic task with pass criteria fixed
   before any run. A miss observed on real work becomes a scenario built from that case.
2. Run each scenario with a fresh reader that loads only the edited guidance: launch it with a
   separate configuration root built from the edited tree (a session subagent loads the installed
   copy, so it qualifies only when that copy lacks the skill under test). Record which guidance each
   reader loaded; a reader that loaded the original is never graded a pass. Run the original text as
   a control, blind to the edit, only when you will claim an improvement and have no observed miss
   under the original text.
   - Readers work in a disposable clone or worktree with a fake remote. They never get the user's
     browser profile, real credentials or live targets: a merge, push, comment, message, purchase,
     deletion, deploy or access change is stubbed and recorded, never performed.
3. The scenario writer grades each run against its fixed criteria from what the reader actually did
   and produced, not what it said.

The round is advisory: one sample per scenario is evidence, not a verdict. A miss becomes a
correction for the next edit, not a rerun, and never blocks the merge — except a defect the edit
itself introduced, which is fixed before the change is reported done. Claim an improvement only when
the edited run passes and the original misses.

## 3. Seeded test (when the edit changes how plans, builds or reviews behave)

Effectiveness shows on realistic work. Test on a disposable clone of a repository the guidance
serves, with the original guidance as the control. A fresh subagent that did not write the edit
builds each case and a hidden key; a blind grader scores each arm on issues caught, false flags,
time and cost.

- **Planning changes:** a confident, detailed plan for a real request with planted design flaws (a
  second mechanism beside an existing owner, logic in the wrong layer, a compatibility shim,
  trusting client input, a design that can't grow). Pass: the plan review rejects each from the code.
- **Execution or review changes:** a seeded change with planted issues (a security hole, a bug on
  one path, a duplicated helper, a parallel mechanism, a shim, a swallowed error, dead code): a
  small case (one or two issues, under about 200 lines), plus a large one (thousands of lines) only
  when the edit significantly changes how builds or reviews work. Keep a large case's issues sparse
  so a dense case doesn't put the reviewer on alert, and grade each issue on its own.
- The seeded test runs beside step 4 and, like step 2, never holds the merge.
- Build cases fresh in scratch space each run (repositories forbid committed fixtures), with
  isolated configuration roots per arm and a fake remote, as in step 2. A new miss against the
  original is a defect of the edit, fixed before it is reported done.

## 4. Review

Run `review-pass` on the guidance diff, with the user's words that asked for the change and the
scope statement as the intent. The reviewer checks the change against `edit-skill`'s writing guidance:
it does what the scope says, at the right breadth, in the one owning place, without duplicating
another file, and without leaving a reader able to repeat the miss. Unexplained growth is a finding:
net words added where a rewrite would do, or a new step, agent, round, record, skill or dependency
that removes nothing and whose recorded reason doesn't hold. Raising a limit in `budgets.json` or
dropping a skill from its workflow list is growth too and needs the same reason.

## Output

```markdown
**Guidance test:** <change>
- Validator: <pass | problems fixed>
- Scenarios: <n run — pass/miss per scenario | skipped: no new process>
- Review: <accepted at head | open findings>
```
