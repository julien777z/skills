---
name: council
description: Put a question, review or disputed finding to three independent models, or review work with them in rounds until they agree. Use when the user says "council", asks what several models think, or a step needs several models' independent read.
short_description: 'Ask three strong models what they think, or review with them in rounds until they agree.'
---

# Council

## Modes

- **Ask:** one round, no edits, for a question or a brief an invocation hands over (a review, or a
  ruling on a disputed finding). Return the answers under **Output**; the asker decides.
- **Loop:** the user asks the council to review work. Run **Rounds**, fixing between them.

## Rulings

- The members' majority rules unless the asker sets another threshold. Among several options the
  one most members pick wins; a full split takes the asker's first-listed option.
- A ruling never accepts a confirmed defect, an exploitable vulnerability or a failing required check.
- A product, scope, security, disclosure or authorization choice is the user's; the council only
  advises on it.

## Members

- Use the members the user names, else the calling skill's requirement, else Sol, Opus and Fable
  at their latest host versions. Launch each through `subagent-matrix` at its tier's effort, in parallel
  (T3 Code: one `delegate_task` each, `role: "review"`).
- An unavailable default seat steps down to `standard`; a missing named or required member is
  reported, never substituted. With two members, say so; with fewer, report the panel incomplete
  and give no ruling.
- **Brief:** the invocation's brief as it stands, or the question, intent, material and check
  results; plus a line to read **Member Protocol** at this skill's installed path and the rubric
  that owns the member's role, if any.
- In **Loop**, later rounds go to the same members with only the answers and what changed; replace
  a member that ended with a fresh one given the full brief and findings so far, and say so.

## Member Protocol

You are one of several independent reviewers. Read-only: edit, commit, push and comment on nothing,
and start no subagents. Answer from your own reading, never another member's answer.

- **A review:** findings with file and line, rated `blocker` (intended case wrong), `should` (real
  bug, unsafe input, workaround) or `nit`, and a score out of 10.
- **A ruling:** `fix` or `drop`, with the reason.
- **A question:** your answer with its evidence.

## Rounds

Before round 1, fix what open pull-request comments raise (posting nothing unasked) and known
issues, and run the relevant checks.

1. Send the brief; summarize findings and disagreements.
2. Make the changes you agree with; answer every finding as fixed or declined with evidence. A
   defect outside the request is still fixed where `scope-of-change` places it.
3. Send the next round with the answers and the diff since the last round.
4. Stop when all are satisfied or after three rounds; settle what's open by **Rulings**.

## Output

**Ask:**

```markdown
**Council:** <question>

| Member | Answer |
| --- | --- |
| <model> | <answer or ruling, with reason> |

- **Agree on:** <points, or none>
- **Split on:** <point: who holds which side, or none>
- **Findings:** <id [severity] file:line claim — members raising it>
```

**Loop** edits this into the pull request description (never a comment), or the final reply when
there is none. Write `no score` where a member gave none; never invent one.

```markdown
## Council review

| Member | Round 1 | Round <n> |
| --- | --- | --- |
| <model> | <score>/10 | <score>/10 |
```
