---
name: edit-skill
description: Add or change anything under `.agents` — a skill, rule, agent definition, hook, setting or project guidance — including when the user points out a mistake in how an agent worked or questions where guidance lives, and when you notice a gap in guidance yourself. Fixes the underlying guidance at the breadth the user meant, writes it short, and delivers it through test-skill.
short_description: 'Write or fix agent guidance, short and in the one place it belongs.'
---

# Edit Skill

Guidance exists to change what an agent does. Every word costs attention on every run that loads
it, and an over-specified rule makes capable models worse, not better. Write the least text that
reliably produces the behavior. Read [writing guidance](references/writing.md) before editing.

## When it runs

- The user asks for a guidance change, or points out how an agent worked ("why did you…", "don't do
  that again"): fix the work in front of you and the guidance that allowed the miss, in the same turn.
- You notice a gap yourself (a skill that should have fired and didn't, a step you keep doing that
  no skill describes, a rule that let a defect through). Fix it only if a capable agent would
  predictably repeat the miss without the change; one-off slips, and anything the model does well
  unprompted, get no text.
- A request to encode a new process (a workflow, tool or route) waits until that process has worked
  on real work; write the guidance from what actually ran, never from a failed attempt or a
  workaround. Every other correction is written now. A product or code issue raised with the
  request is part of the task and is fixed in it too.
- Edit shared guidance only in a writable checkout of the skills repository, never through an
  installed link: the installer rewrites installed copies.

## Workflow

1. **Check the premise.** Confirm the user's reading of what happened against the conversation and
   the code. If the existing guidance already says the right thing and the agent simply missed it,
   find out why (wrong trigger, buried, contradicted) and fix that — never add a second copy. If nothing was missed, say so and stop. Read every fact the change rests on at its source.
2. **Name the class.** State the outcome the user rejected and the invariant that prevents it. Write
   the rule for that class — no narrower (the next instance must be covered) and no broader (the
   nearest unrelated case behaves as before). A change past what the user asked for is a policy
   change: ask through the question tool and write only what they approve.
3. **Find the one owner.** Put the requirement in the skill that runs when it applies. A rule file
   only for a language, framework, tool or host no skill runs for; `global.md` only for what must
   bind before any skill loads. Search by subject, not by the request's words. Read what the owner
   and every file that loads with it already say on the point.
4. **Edit by replacing.** Change the existing sentence rather than appending a clause; delete what
   the change makes redundant. A correction should leave the file no longer than it was where
   possible. Remove any copy of the rule living elsewhere.
5. **Stay inside the complexity budget.** Adding to a flow — a mandatory step, a subagent launch, a
   review round or gate, a record or receipt to keep, a new skill, or a reference that makes one
   skill depend on another — should remove something of the same kind. When it can't, you decide
   whether it is worth its cost on every future run — only for a predictable miss no lighter fix
   prevents — and record why in the Growth line. Prefer, in order: fixing a trigger or description, rewording what
   exists, a deterministic script or validator check, and only then new text.
6. **Show a scope statement** in your reply (format below). It is shown, not asked.
7. **Test and deliver** with `test-skill`, which validates, tests a new behavior, and runs
   `review-pass`.

## Delivery

- A correction the user asked for goes on the task's pull request when it describes that change,
  otherwise on its own `.agents` pull request from the default branch.
- A gap you found yourself goes on the session's side pull request, labeled `self-improvement` and
  held until the user runs `finish-pr` on it (`github.md`).
- Merge holds and permissions follow `github.md`.
- A recorded correction governs the rest of this session immediately, before it merges.
- After a guidance pull request merges and Agent Sync runs, run `update-skills`.

## Creating skills

- A new skill is the last resort: every skill's name and description load on every turn. First fold
  the subject into an existing skill, or broaden one.
- A new doctor follows `doctor-protocol`'s **New Doctors**: a rubric only, with no procedure of its own.
- Layout, frontmatter and descriptions: see the writing guidance's **Shape**.

## Output

```markdown
**Scope:** <the class of failure, in one line>
- Changes: <file — what now holds>
- Leaves alone: <the nearest case outside the class>
- Growth: <net words; steps, agents, records or references added and what each replaced>
- Waiting on you: <a policy change or hold, or nothing>
```
