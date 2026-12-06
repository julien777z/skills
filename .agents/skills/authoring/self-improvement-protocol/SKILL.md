---
name: self-improvement-protocol
description: How an agent improves its own work, process and guidance from evidence — the interfaces it delivers, wasted or repeated effort, and the guidance that let a miss through — and, when the user asks to harden or test the skills, how it measures them on seeded real-repository cases and fixes what they miss. Read at task milestones, before holding or deferring work, once at the end of a task, and when asked to harden or test skills.
short_description: 'Find and fix flaws in the agent''s own work, process and guidance.'
---

# Self-Improvement Protocol

The agent's own work, process and guidance are as open to improvement as the product. The
product's code is the task's work, not this; an audit of a product repository is a doctor's.

## What to look for

- **What it delivers** (a report, dashboard, page): information the reader came for missing or
  hidden behind a click; one fact shown twice or two ways; a figure or cause the evidence doesn't
  support; rows that don't line up; controls that do nothing useful. Judge pages rendered, in the
  browser `use-browser` selects, at phone width too, against what the owning skill says the reader
  came for.
- **How it worked**, from transcripts and timings, never memory: effort nobody asked for; review or
  loop rounds that found nothing or found the same thing again; subagents that cost more than they
  found; redone work traced to the decision that caused it; waits a different route avoided; a pull
  request or piece of work left with no step or decision to finish it; a user repeating a request
  because something still holds it.
- **The guidance behind either**: a rule that let a miss through, a trigger that didn't fire, one
  rule in several places, a step done that no skill describes.

Trace a cause to its evidence before stating it.

## When

- At each milestone, look the run since the last one over once.
- Before holding, deferring or parking work, or answering a repeated request, judge the decision.
- Once at the end of a task: one pass, no iteration, sending no worker back to rework delivered work.

## What to fix

- A flaw the user raises is always fixed. A flaw you find is fixed when it broke the user's request,
  cost real work, or will predictably recur; otherwise drop it and record nothing.
- Fix it in the work in hand and in the guidance, at the owner every case shares, through
  `edit-skill`, in the same turn. Self-found guidance fixes go on the session's `self-improvement`
  pull request, held for the user (`github.md`).

## Harden

When the user asks to harden or test how well the skills work — the planning, review, security or
simplification flows — run `test-skill`'s seeded benchmark (its `references/seeded-benchmark.md`) on the
named flows, then for each planted issue a flow missed:

1. Trace the miss to the skill or rubric that should have caught it, and why it didn't (not loaded,
   not routed, crowded out, missing criterion).
2. Fix the cause through `edit-skill`, preferring a trigger, a required output line or a script over
   new prose; the complexity budget still applies.
3. Rerun only the missed cases. Stop after two hardening rounds and report what still misses.

## Output

```markdown
**Self-improvement:** <scope>
- <skill or work>: <what the reader sees or the agent now does differently>
- Benchmark: <caught / planted per flow, false flags, cost and time, before → after> (Harden only)
```
