---
name: progress
description: Show the current task's progress as a dashboard built from the task notes and git — plans and step status, percent complete, time remaining, questions waiting on the user and answers given, the task's pull requests, what is left to merge and deploy them, and how the changes work. Use whenever the user asks for progress, status, a dashboard, what is left or what is waiting on them, at any point in a task.
short_description: 'Show the task’s progress as a dashboard.'
---

# Progress

A read-only view. Build it from the task notes (`session-ledger`), git and the hosts — never from
what the chat remembers — and deliver the same dashboard on every request, so the user keeps one
page.

## Steps

1. **Read the notes.** If the task put a question or showed a plan the notes lack, record it first
   from verified evidence (approved only where the user's own words approved it). Figures cover the
   whole task since its first plan, finished plans included: a plan another names, or finished work
   the task's record shows (such as done items on the harness task list), is recorded before
   counting. A plan that continues another replaces only the steps it names; earlier done steps stay
   counted. Never show a step the notes don't hold.
2. **Read the pull requests** with `list-prs` in every state, then each one's state, head checks and
   review state from its host.
3. **Architecture page**, once the task has a pull request that isn't closed unmerged: read the
   diffs and write its sections. Keep the sections and the heads they came from in the notes, and
   reuse them while the covered pull requests and their heads are unchanged.
4. **Build the spec** as [the spec](references/spec.md) says, `updated_at` now, and render it with
   `use-dashboard` as session work, to the ongoing-work channel when authorized work remains or the
   normal reply otherwise. Keep the page's path and link in the notes.
5. **Report** the link and one line — percent complete, time remaining, questions waiting — each the
   figure the page shows. If this interrupted unfinished authorized work, go straight back to the
   task's saved next action.

## Figures

- A step's work is its estimate; a skipped step has none. Percent complete is done steps' work over
  all work, across every plan not withdrawn.
- Time remaining is the agent's unfinished work, written `~` because it is an estimate; nothing the
  user owes adds to it.
- A duration is measured only when the notes hold both its start and finish; anything else is an
  estimate and reads as one. Show only what the notes and hosts verify.
- "Ready" on a pull request means checks pass (over the checks the change answers for, including
  default-branch failures with their disposition and leaving out local-only ones as
  `scope-of-change` classifies them), no conflict, no open thread and nothing it waits on left.
- Config changes name a secret, never its value.
- Deploy and post-deploy checks are listed for the user; the agent performs none of them
  (`merge-gate`).
