---
name: where-time-went
description: "Show where the current session's working time and scope went as a dashboard: the main agent, subagents, loops and their rounds, and what happened inside each as expandable trees; charts of time by workflow, activity, role and model; the scope of what the changes touched and the agents read, against what was asked; and the agent's own observations on waste and whether the time was justified; beside what is running now and what is still to do. Run only when the user asks for it."
short_description: 'Show where session working time went, as a dashboard.'
---

# Where Time Went

Show where this session's agents spent working time, what they touched and read, and what came of
it, from the session's own evidence, so the reader can judge waste. Read-only apart from the
dashboard: never launch, message, stop or resume agents, change records or repair work.

Cover the whole session through invocation, nested agents included, unless the user names a task or
time range; read only this session and its descendants. A compacted summary never narrows the range:
recover earlier records or mark the gap.

## Working time

- Clock time an agent was working: thinking, writing, running a tool, or waiting on its own command,
  test or child. Idle time waiting on the user (a pending question, a turn left open, a worker
  waiting for its next assignment) never counts; work done while a question is pending does.
- Busy intervals: in time order, the span between two records is busy, except from a turn's last
  message to the next user or coordinator message and a span whose only activity is a pending user
  request. A tool call is busy from call to result.
- A single agent's figure is its busy time; a group's (workflow, round, phase, session) is the union
  of its members' intervals. Only the Activity charts by activity and role sum across agents, as agent
  time.
- A worker with several assignments is one entry per assignment; a continuation after a restart or
  summary joins the assignment it continues. The main agent's own work excludes time waiting on a
  foreground child.
- A running agent counts through invocation and shows Active, never failed. A missing start or end
  is left out, never counted as zero.

## Gathering

- Read the transcript, task and agent records, tool events and descendants: timestamps, real
  parentage, briefs, hand-offs, skill runs, rounds and terminal states.
- Group loops and rounds by recorded provenance (a review loop's rounds, a gate's passes, a council,
  a worker's assignments), naming each repeat's cause and outcome where recorded. Label inferred
  grouping as inferred; never build a loop from an idle gap or number rounds by launch order alone.
  Show every group, not just the latest.
- Call a top-level workflow Rework, Detour or Avoidable only where evidence supports it.
- Read the plans in the task notes (`session-ledger`), leaving out withdrawn and complete ones;
  skipped steps are left out and steps of a plan still awaiting a decision carry the `note` Proposed.
  Unstarted work sits under the workflow that ran its plan's earlier steps (else an entry named for
  the plan), with its estimate in `meta` as `~` — never as its time, never in working time or the
  longest workflow. An unreadable notes file is a named gap, never an empty plan.

## States

Every entry is Active, Blocked, Up next or Done (a group's from its members). An entry's dot, its
`tone`, follows `use-dashboard`'s design rules; table cells name the state in words. Its `note`
shows a reviewer verdict asking for a look (Changes, Flag) or Rework, Detour or Avoidable, each
toning the entry `warning`; what a blocked entry waits on; Done in `good` for finished work with
nothing standing out (the user keeps it). Never show a "necessary" assessment.

## Dashboard

`use-dashboard` spec, delivered as session work so later runs update the same page. `title` `Where
Time Went Dashboard`, `heading.title` the session's work, `heading.subtitle` what it shows. Name
agents by role or task, never ID; an agent's `meta` follows its time with its model, named as
`use-dashboard` names models. No raw transcript, credential or secret.

- **Overview**: metrics — working time; agents (workers and reviewers as detail); longest workflow
  (its name as detail); Now and next ("<n> active", detail "<n> up next · ~<total>"). A table of
  top-level workflows (Workflow, State, Time; `filters` State while it holds more than one value),
  each row opening a write-up (what it did, outcome, largest stages); a chart of time by workflow
  (Rework, Detour, Avoidable in `warning`), items opening the same write-up. Then
  **Observations**, an outline of the agent's own conclusions with the figures behind them: wasted
  or repeated effort, work longer than its result needed, work outside the request, rework traced
  to the step that caused it, review versus building, runs lost to rate limits or weaker models,
  and a plain verdict on whether the time was justified. Each waste names the guidance change that
  would prevent it, or the guidance that does and when it took effect. Trace every cause: "ignored
  guidance" first checks when that guidance took effect. Each names the page that shows it.
- **Now and next**: the Active and Up next columns of `progress`'s board "Work", built the same way,
  plus each running agent no step holds.
- **Activity**: time by kind of activity — thinking and writing, running tests, other commands, Git
  and hosting, lint and type checks, reading, editing — and time by role (agent count as detail),
  both agent time summed over agents, titled as such with no `total`, main-agent waits on children
  left out, each command counted by the program it runs; runs per gate, review or council (bars);
  agents per model. Each item opens what it sums (an activity's split by role and top agents — for
  tests also whole-suite versus targeted runs, before and after any guidance change on when tests
  run, and the longest commands; a role's launches; a model's launches).
- **Scope**: per pull request, the concerns its commits carry, each with file and line counts and
  its origin — the request, a standing user requirement, guidance the agents applied, or nothing
  asked — and its count of files no requested work touched. A commit belongs to the concern its
  files serve (formatting of requested files is that work). A chart per pull request of files per
  concern, titled with the pull request's title (a section title cannot link), the last two origins
  `warning`; and a table with Concern, Source ("Request", "Standing requirement", "Guidance", "Not
  asked"), Files and Unrequested files as bare numbers, `filters` Source where it varies and Files
  as a `range`; each opens its commits. Then files read per agent (median, largest and who), and
  reads by repository and area.
- **Loops**: one tree — workflow, its rounds or groups, then agents or assignments, each broken down
  as below, `meta` its time (an estimate for work up next). Workflows and agents carry `facets`
  State and, for an agent, Role and Model, each declared in `filters` where it varies.
- **Timeline**: a timeline with one lane per top-level workflow (repeats labeled by target, model as
  tag when one agent ran it), bars toned by state, pauses over an hour as gaps labeled with their
  length (overlaps merged; past the renderer's limit keep the longest). Then a tree of phases in
  order, each with its time as `meta` and the agents that worked in it, shown as on Loops.

**What happened** under any timed entry: its stages in order, named by what they achieved (a step
built, a merge resolved, a test traced), each with its commands grouped by kind of work and count,
and the agents, gates and rounds it started, broken down the same way. The children account for the
whole time; any remainder is a child saying what it was. A list of the longest activities is not a
breakdown.

After delivery, reply with the working time, the largest workflow and the verdict in a few lines.
