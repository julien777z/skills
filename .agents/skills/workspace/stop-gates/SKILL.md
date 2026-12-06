---
name: stop-gates
description: Pause all of the session's work on its task — implementation, workers, reviews, gates and check runs — until the user resumes it, then restart everything on the corrected state. Use when the user asks to pause or hold, or to resume, the gates, reviews, checks or workers, and before finishing, merging or resuming work an open pause may cover, to ask whether to resume. The pause and the resume start only at the user's request.
short_description: 'Pause the task, its workers, reviews, gates and checks, and resume them on the corrected state.'
---

# Stop Gates

The user saw something to correct before more work builds on it. Pause everything at once, keep what
is needed to restart it, work with the user on the problem, and restart on what the pause corrected.

## Stop

Run only when the user asks for the pause in their own words.

1. Stop your own work on the task at once. Commit and push what is written only where the push's fast
   checks pass; otherwise leave it in place and name its files in the pause note.
2. Tell each worker to push what it has and stop, then end it. Never discard a worker's unpushed
   work: wait for its push, or copy its worktree's changes to the task's working-files folder first.
3. Cancel every running review, acceptance gate, council round, security reviewer, test suite,
   walkthrough and merge gate.
4. Write a pause note in the task notes (`session-ledger`), a `records` entry of kind `pause`: start time, the user's words, the task's
   saved step, and per stopped item its pull request or scope, head, stage, unpushed files, brief and
   next action. A result that arrives after the stop is kept there and not acted on.
5. Report one line per stopped item, then answer what the user raised.

## While paused

- Conversation continues, and so does work the user asks for: investigating, editing, committing and
  pushing a fix with its fast checks. A guidance edit is pushed and installed; its review and merge
  wait.
- Answers trace what led to the problem — the step or agent that decided, the guidance or input it
  acted on, the evidence for each link — before what to change. This lasts only while a pause is
  open.
- The pause holds until the user resumes it. A summary, new message, finished fix, notification or
  schedule never lifts it, and no reply asks whether to resume.
- A scope the user resumed alone (one pull request, or the task's execution) runs normally and is
  listed in the pause note; everything else stays paused. Before any launch, and when work resumes
  after a compaction or handoff, read the notes for an open pause; a launch outside a resumed scope
  waits in the pause note.

## Asking While Paused

Before finishing or merging a pull request or resuming execution, read the task notes. If an open
pause does not list that scope as resumed, ask through the question tool before starting, naming the
work and when the pause started (once per request):

- **Resume all gates** (recommended): run Resume, then the work.
- **Resume gates for this only** (only when the request is one scope): add it to the resumed scopes.
- **Continue with gates paused**: the work runs, paused items stay queued. A merge still runs its own
  merge checks and its report says the gates were paused; a merge whose only authority is a standing
  permission that requires passed gates stays queued.
- **Stop**: nothing runs; asking to resume restarts everything.

## Resume

Run only when the user asks to resume, in words or by choosing Resume all gates.

1. Read the pause note and the conversation since the stop; record any agreement the notes lack.
   With no note, restart what the user's words or the notes show stopped.
2. For each item, work out what changed: new head, guidance, scope, a fixed finding, no longer
   needed. A verdict on a head or guidance that has since changed is stale; never reuse it.
3. Agreed guidance committed but not installed: run `update-skills`. Agreed guidance on no pull
   request: ask whether to open one first (recommend yes) and restart nothing until answered. If the
   user declines, each restarted brief quotes the change and the installed text it amends, from the
   task notes, never from a harness's memory.
4. Tell the user what resumes differently, one line per changed item; omit the list when none change.
5. Mark the pause resumed with the time, then restart in the original order: reviews, gates and
   readers as fresh launches, never resumed sessions; workers fresh on their branches with updated
   briefs; checks on the current head; the task at its saved step through `execute-task`.
