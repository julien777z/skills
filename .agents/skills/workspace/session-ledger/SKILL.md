---
name: session-ledger
description: Keep one private notes file per task (plan and step status, the user's decisions and answers, pull requests and accepted heads, next action) so work survives compaction and handoff. Use when recording any of these and when resuming a task.
short_description: 'Keep private task notes that survive compaction and handoff.'
---

# Session Ledger

The notes file, not a chat summary, is the source of truth for task state.

## Storage

- One file per task, outside any checkout: `$XDG_STATE_HOME/agent-ledgers/<task-id>.yaml`
  (default `~/.local/state`). Directory mode 0700, file 0600. The task id, the file's stem, is a
  slug chosen when the file is created, unique in that directory.
- A hand-off carries only the task id. A receiver resolves it to that path under its own state
  directory; on another machine the file first arrives there through an authorized private channel.
  Absolute paths go only in private channels, never on the host.
- The task owner is the only writer; workers return records to it. On hand-off the receiver becomes
  owner once it confirms it holds the complete file; until then the sender keeps its copy, then
  stops writing. Write a temporary file beside the notes and rename it over them, so an interrupted
  write never corrupts the previous copy.
- A missing or unreadable file for an established task is lost state, never an empty task: rebuild
  it from verified evidence (git, the host's pull requests, the user's messages) and say what
  couldn't be recovered.
- Never commit the file; never record credentials, tokens, request bodies or other secrets. Never
  publish its contents. Delete it once the task ends and nobody resumes it.

## What it holds

```yaml
task: "<one line>"
plans:
  - title: "<what the plan delivers>"
    goal: "<one line>"
    status: proposed | shown | approved | complete | withdrawn
    shown: "<time>"
    approved_by: "<the user's words and when, only if they approved it>"
    steps:
      - title: "<what the step changes>"
        origin: user | agent
        status: next | active | done | blocked | skipped
        estimate: "<wall-clock>"
        started: "<time>"
        finished: "<time>"
questions:
  - question: "<text>"
    options: ["<option>"]
    status: open | answered | withdrawn
    answer: "<the user's words and when>"
decisions:
  - surface: "<what it governs>"
    origin: user | agent
    words: "<the user's words and when; only a user decision>"
    reason: "<the agent's reason; only an agent call>"
    disposition: fixed | retained | deferred | declined   # a doctor finding only
    work: open | done
pull_requests:
  - url: "<canonical URL>"
    relation: created | touched | reference
    accepted_head: "<sha>"
records:
  - kind: "<what the record is, such as dashboard, pause, lock or architecture>"
    summary: "<one line>"
    data: {}   # the fields the skill that writes this kind names
next_action: "<one line>"
```

## Rules

- Record facts as they happen: a pull request once the host returns its URL, an answer when
  given, a step's status when it changes.
- `created` needs this task's creation receipt and `touched` needs work this task did on it; finding
  or watching a pull request makes it only a `reference`. Before acting on a recorded pull request,
  check its current state on the host; leave out references and closed or merged ones unless asked.
- A plan the user drops, or one a later plan replaces, is `withdrawn`, never deleted.
- A skill that keeps its own state in the notes writes it as a `records` entry of its own `kind`,
  updating that entry rather than adding a second for the same subject.
- Only the user's own words make a plan `approved` or a question `answered`. A shown plan and steps
  you added proceed under the task's authorization but are never recorded as approved. When
  rebuilding, summaries, worker reports and task lists show what was done, never what the user
  approved.
- Recording a question never replaces asking it through the question tool.
- A decision that calls for work stays `work: open` until that work is verified where it lives.
- A pull request the user names is the target. Never infer one from a branch name or memory; when
  several remain plausible, ask.
