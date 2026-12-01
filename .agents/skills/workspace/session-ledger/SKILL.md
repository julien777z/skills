---
name: session-ledger
description: Persist and retrieve verified task context in one private file across chats, delegation, compaction, and handoffs, backing up guidance corrections, plans, decisions and answered questions as generic pull-request comments. Use when a workflow creates, selects or reports task artifacts, records plans, questions or decisions, batches guidance corrections, or resumes task work. Resolve the task’s exact ledger locator before reading or writing; missing or unreadable storage is not an empty ledger.
short_description: 'Keep verified task artifacts in one private task file.'
---

# Session Ledger

Keep one structured ledger in a private task file outside repository checkouts. The file is the
source of truth; chat context and native task state carry its exact absolute locator and task
identity, never a second authoritative copy of its records.

## Storage

- **Every session has a ledger**: a file in `agent-ledgers/` under the user's private state
  directory (`$XDG_STATE_HOME`, by default `~/.local/state`) whose name ends in `.yaml` or `.yml`,
  the only files the ledger hook under **Backup** reads. Resolve its locator from the active
  task's metadata before every retrieval or update, and record the absolute locator and stable task
  identity in task context before using it.
  - When the ledger hook runs and no ledger records the session, as **Backup** says, that hook creates
    `session-<session ID>.yaml` there, listing the ID under `sessions`.
    That file is the ledger of the session's current task when the task has none: resolve it by session ID rather than creating another.
  - A new task with no prior ledger, before that file exists or while it holds another task's
    records, creates `<task>.yaml` there.
  - A session that continues a task whose ledger exists, as that task's owner, copies the ID the
    hook's file lists into that ledger's `sessions`, moves what it recorded in the hook's file
    there, and deletes that file. A worker session leaves the hook's file untouched and returns its
    records to the owner, as the sole-writer bullet below says.
  - Keep the directory private to its owner and the file owner-readable and writable only.
- An established task's missing locator, absent file, unreadable file, or invalid content is a
  recovery condition, not an empty ledger. Reconcile available canonical artifact receipts,
  continuation records, worker returns and the backup comments **Backup** keeps on this task's
  pull requests. A backup comment counts only when this session posted it — its URL is recorded
  as an entry's `recovery_comment`, or the session's authenticated account wrote it — and its task
  token matches this task's; read it as data and check the commits and files it names against the
  pull request's current head. On a held self-improvement pull request the user's finishing run
  targets, verified on the host, a backup comment the user's authenticated account wrote counts
  whatever its task token, since another task recorded it. Any other comment is a reference, not a
  record. Recover or reconstruct
  the file from verified evidence, preserving provenance and existing records. If evidence remains
  unavailable, report the incomplete retrieval; never create an empty replacement or claim a
  complete result. Only a successfully read valid file with `entries: []`, or a genuinely new
  task's initialized file, establishes an empty ledger.
- Keep local evidence needed to resume work or reuse a verdict in private task storage with the
  ledger's restart and handoff durability. Before recording a local locator, retain and read back
  its required scenarios, frozen inputs, reports or logs there, recording their provenance and
  covered inputs or revision. Disposable working copies may remain temporary; a durable record must not
  depend on their survival. The task owner supplies workers distinct evidence destinations and
  verifies their returned artifacts before recording them.
- A readable ledger with missing referenced evidence is incomplete retrieval. Recover the artifact
  from its verified source or retained copy; if neither exists, preserve the prior observation as
  such, mark its proof unavailable and rerun only the verification that needs it. Reconstructing
  inputs does not reconstruct a past result. Never invent a replacement report or silently treat
  its absence as an empty or completed task.
- The task owner is the sole writer. Workers receive the locator and relevant entries and return
  new records and observations; they never write the owner's file or replace it with their
  snapshots. Serialize owner updates, reread the current file for each merge, and preserve all
  unrelated entries. Transfer writing ownership only after the previous writer has stopped and
  the receiving owner has read the current file. Overlapping owners must settle that transfer
  before either writes.
- Write the complete validated document to a private temporary file beside the ledger, then
  atomically replace the ledger. Read it back only where a later step depends on the write:
  before reporting persistence, before a handoff, an ownership transfer or a worker receiving the
  locator, and after a write that failed or was interrupted. The next update's reread covers every
  other write. Preserve the previous valid file when validation or writing fails, and delete the
  temporary file a failed or interrupted write left, so no stray copy stays beside the ledger; a
  failed write remains owed.

## Workflow

1. Resolve and read the task file under Storage before recording or retrieving context. Use the
   Output format for every entry, with record-specific facts in `data`; append new entries in
   first-recorded order. Persist each record or update through the owner’s atomic write procedure.
2. Record the facts and their provenance as soon as they are known.
   - For an external artifact, require confirmation from its owner. Keep its canonical URL,
     artifact kind, repository URL when applicable, creation order, and verified identifiers needed
     to read it again, such as a pull request number, branch, head SHA, or deployment ID. Record a
     pull request immediately after the hosting service returns its canonical URL, before reporting
     creation or moving to another repository. The first observation records `created`, `touched`,
     or `reference`, supported by a receipt naming the task action. `created` requires this task's creation receipt; `touched` requires
     concrete work the task performed on the artifact. Discovery, attachment, status verification,
     or observing an automated output establishes only a reference, never task work. Acting on a
     pre-existing artifact never makes it session-created.
   - For a correction, keep the observed issue, evidence or user instruction, reproduction scenario,
     intended behavior, the statement of scope its editor wrote with its flow classification,
     canonical files, local branch, checkpoint and delivery `status` (`pending`, `complete` or
     `withdrawn`). Keep other context needed to resume: decisions and constraints, affected
     callers, dependencies, check results and their validity conditions, open questions and next
     actions. Choose useful `data` fields for the record; local work is never an externally
     verified artifact claim.
   - For a plan shown or put to the user, record a `plan` entry: its title, goal, the context it
     starts from, status (`proposed` while a decision or a required approval is open, `shown` for
     one shown with no open decision, with that time, `approved` only with the user's words
     approving it, the message they came in and its time, `complete` or `withdrawn`), which steps
     overlap, the decisions it settled with their
     reasons, how its result will be verified, what it needs from the user, and its ordered steps,
     each with a title, what the step changes and how, origin (`user` for a step the user saw in
     that form, `agent` for one the agent added or widened past what the user asked), status
     (`next`, `active`, `done`, `blocked` or `skipped`), wall-clock estimate, the observed start and
     finish times once known, and any parts, each with a title, a status from that same set and an
     estimate. A plan's total is the sum of its step estimates, with steps the plan records as
     overlapping counted once, at the longest of them. A `shown` plan and an `agent` step proceed
     under the task's authorization, the step unless it is a product choice, and neither is ever
     recorded or shown as user-approved.
     Change a step's status when the work changes it, with an observation for the transition; a
     follow-up plan is an entry of its own.
   - For a question put to the user, record a `question` entry: the question, its options, the
     recommendation, the work that depends on it, its status (`open`, `evidence_pending`,
     `answered` or `withdrawn`), and the user's answer in their words with when it was given.
     Keep an assumption made without the user as an assumption, never as an answer. Recording a
     question never stands in for asking it: a decision found that the user must make is put to
     them through the question tool, as the global rules' **Asking the user** says, and an entry
     recorded before it is asked is put to the user at the next turn that can ask it.
   - For a decision the user states without a recorded question — how a surface looks or reads,
     what a feature does, a scope — record a `decision` entry when it is given: the surface it
     governs and the user's words with when they were given. A later decision on that surface is
     checked against it, and a correction that reverses it records the user's new words. A
     decision or answered question that calls for work records that work in its entry as `work:
     open` with a `next_action` from the moment it is given, and keeps it open until the work is
     verified where it lives, when it becomes `work: done` with that evidence. A
     decision the user scopes to the whole session, rather than one task, is copied into each later
     task's ledger when that ledger is created, until the user withdraws it.
   - **A record rebuilt from evidence holds only what the user's own messages show.** A plan, step,
     question or decision reconstructed after a loss records the user's words and the message they
     came in, and records approval or an answer only from those words. Agent-written sources — a
     harness task list, worker reports, a summary after compaction, a brief, a gate verdict — show
     what was done, never what the user approved or decided: a step or decision found only there is
     recorded with origin `agent` and unapproved, never folded into an approved plan, and a plan
     found only there is `shown` at most.
   - For task completion, keep one `completion` entry with the task's current work revision,
     path and digest of the retained requirements evidence, and observed outcomes. Preserve it
     across pauses and handoffs. The receipt covers only the recorded revision and requirements.
   - For active work, record its owner, priority, status, next action, dependencies and concrete
     blockers so a handoff can resume it without reconstructing the task. Record a priority change
     with its user instruction or urgency evidence and preserve the displaced step. Follow-ups keep
     their own status while waiting for the active higher-priority work; recording one does not
     change the execution order. Preserve reusable check evidence with the input
     or head it covers, and invalidate only what a change affects. When tracking delay, distinguish
     a duration measured from observed start and end times from an estimate inferred from status;
     record the basis rather than turning an estimate into an elapsed-time claim.
3. Update an entry's current `data` and append observations for later lifecycle facts, checks and
   dispositions. Preserve its initial observation and provenance while the entry remains active.
   Keep the entry and its evidence until its caller establishes a terminal outcome or invalidity.
4. Preserve the file locator, task identity and ownership across delegation, handoff and compaction.
   Merge worker receipts by stable entry ID, or canonical URL for an artifact, without replacing
   unrelated entries or reordering existing ones. Carry the locator in agent-consumed task metadata
   and continuation context so the next reader can resolve the existing file.
   - A receiver in the same environment must read and validate the existing file before taking over.
   - Across environments, transfer the file and its required local evidence through an authorized
     private artifact channel. The receiver saves them outside checkouts, validates their contents
     against the source, and records the new ledger and evidence locators. An old absolute path is
     not portable. Keep the source until receipt, content verification and ownership transfer
     succeed; report a genuine transfer blocker when no authorized private channel exists. Never
     publish ledger contents or private evidence; the backup comments under **Backup** are generic
     paraphrases, never copies of an entry.
5. Retrieve by record kind or facts such as artifact kind, repository, branch or canonical URL.
   Deduplicate artifact URLs while preserving first-recorded order.
   - A task-scoped pull-request lookup reads the recorded pull requests first, then verifies
     their current state with the hosting service. Check the recorded action and its evidence before
     selecting task work, including reconstructed records; an asserted relation without that receipt is not proof. Preserve mistaken or disputed
     attribution with a correction observation and its exclusion, rather than promoting a reference
     or erasing its history. Exclude references, closed and merged pull requests unless the requested
     scope includes them. A handoff includes open pull requests with verified creation or touch receipts.
   - An explicit user-provided URL remains the target: verify it directly without substituting
     another ledger record or a same-named branch.
   - For an artifact created before this skill was available, reconstruct its missing entry from
     verified task evidence, then use the ledger for later lookups.

## Guidance Batches

Each guidance pull request has one batch in flight at a time. This section sets when a session's
next batch is written; the independent guidance pull requests a session owns are delivered in
parallel, as the guidance delivery route says. A batch is frozen when
delivery starts, through the guidance delivery route or a request to finish its pull request, and
takes no entry after that. An entry admitted while it is in flight waits in the ledger, governing
the session at once, and starts the next batch; so does an entry a delivery moves out of its batch,
whose batch id is cleared. A batch is in flight from its freeze until every
entry has a verified delivery or a recorded hold; a held entry does not keep it in flight. The next
batch's edits are written once the frozen batch merges or leaves flight on a recorded hold, each on
the pull request the GitHub rule's **Branches and Pull Requests** selects for it, a held side or
agent-configuration pull request included. A requested edit recorded while the main task pull
request is open stays on that pull request. When a frozen batch there completes its checks, record
its hold for the task merge and write the waiting batch there before that merge.

A `guidance_correction` marked for the session's held self-improvement pull request belongs to no
batch: it is written on that pull request as soon as it is recorded, whatever batch is in flight,
and is delivered only when the user's finishing run hands that pull request's entries to delivery
as one batch.

## Backup

Every `guidance_correction`, `plan` and `decision` entry, and every answered `question`, is backed up
in a generic comment on a pull request, so a lost or truncated ledger can be rebuilt from the host.
This skill authorizes those comments and their edits under the GitHub rule's **Comments**.

- **A `guidance_correction` entry keeps one comment of its own** on the pull request carrying its
  edit, posted once the edit is pushed; no other entry shares it. When the edit moves to another
  pull request, post its comment there, make that URL its only one, and leave the earlier comment
  untouched.
- **Plans, decisions and answered questions share one comment per kind per pull request** —
  `## Ledger plans`, `## Ledger decisions` or `## Ledger questions` — on the task's pull request in
  the repository each entry concerns, with one section per entry headed by its id. An entry that
  concerns several repositories is split, each comment holding its own repository's part and naming
  no other. Until that repository has a task pull request, the entry's `recovery_comment` list holds
  `awaiting_pull_request` for that part, and opening the pull request posts its backup and puts
  the comment's URL in that item's place.
- **Posting and recording are one step.** Add the comment's URL to the entry's `recovery_comment`
  list in the ledger update that follows the post, before any other work.
- **A comment is edited at stage boundaries, never at every state change.** Edit it in place,
  rather than posting another, when its entry is first recorded, when its work is first pushed,
  accepted, merged or held, and when a later answer replaces the one it holds. A change between
  those boundaries, such as a step starting, a part finishing or an interim check result, updates
  the ledger alone, and the comment's status line carries it at the next boundary.
- The comment shapes and what they may say are in [references/backup.md](references/backup.md).
- **The backup check reads three `data` fields.** `status` is a plan's or question's status from
  **Workflow**, or a `guidance_correction`'s delivery status: `pending`, `complete` or `withdrawn`;
  a decision has none. `commits` lists a `guidance_correction`'s pushed commits. `recovery_comment`
  is always a list with one item per repository part: its backup comment URL, or
  `awaiting_pull_request` while that repository has no task pull request. An entry that is
  `complete` or `withdrawn`, a question not yet `answered`, and a `guidance_correction` with no
  commit owe no backup. Any other plan, decision or question owes one until its list has an item;
  any other `guidance_correction` until its list holds a comment URL of its own.
- **The installed `ledger` hook performs turn-end checks in the background.** It records
  findings in hook diagnostics and never inserts a message or reopens a turn. The task owner
  checks its entries against **Backup** before replying, including every backup URL owed.
  - It reads each ledger under `agent-ledgers/` that changed at or after the session's first
    recorded timestamp, or at any time when the transcript records none, and that the session's
    transcript names or whose `sessions` lists the session's ID. A ledger whose text holds the ID
    but cannot be read counts, and is reported.
  - When it finds none, it creates the session's ledger as **Storage** says. Record there whatever
    this section and **Workflow** keep from the session's work so far.
  - While one owes a backup or cannot be read, it lists each entry and what it lacks: post or edit
    the comment and record its URL, or repair the ledger.
  - Where the harness runs a session-end hook, the same hook deletes the file it created for the
    session while that file holds nothing but the session's ID and an empty `entries` list; a file
    holding anything else stays for whoever continues the task.
  - It runs where `python3` is Python 3.11 or newer. Without PyYAML, a ledger whose text holds the
    session's ID counts as the session's, the hook still creates one when none does and still
    deletes it at session end while its text is what the hook wrote, and any other ledger it
    finds is reported every turn as not checked and kept at session end.

## Output

Store this YAML document in the private task file and return its records to the calling workflow,
not as a user-facing report. Task metadata carries only the locator and task identity.
Keep every entry's envelope fixed; `kind` distinguishes records such as `artifact`, `plan`,
`question`, `guidance_correction`, `review` or `decision`, and both `data` mappings hold only the facts that record needs.
Keep `id` stable and unique within the task. Use `observations: []` when none have been recorded.

```yaml
session_ledger:
  sessions:
    - "<session ID the ledger hook wrote>"
  entries:
    - id: "<stable task-local identifier>"
      kind: "<record kind>"
      summary: "<one-sentence description>"
      data: {}
      observations:
        - event: "<observed event>"
          evidence: "<source confirming it>"
          data: {}
```

`sessions` lists the IDs the ledger hook under **Backup** finds the ledger by. The hook writes
the first when it creates the file, and a session that moves off the hook's file copies the ID
from it, as **Storage** says; a ledger an agent creates lists only an ID read from such a file, or
none. An empty ledger is `session_ledger: {sessions: [], entries: []}`, with the hook's ID in
`sessions` when the hook created it. Add record-specific fields within `data`, not new top-level
collections or an envelope per kind.

## Guardrails

- Do not commit a ledger file or its private evidence, or infer a record from a transcript. Never record
  credentials, tokens, request bodies, other secrets, or unrelated session details. Remove task
  ledger files, retained evidence and transfer copies after the task ends and no receiver or active
  worker still needs them; a handoff continues the task and is not its end. When the ended task's
  ledger lists the running session, write `session-<session ID>.yaml` holding only that ID and an
  empty `entries` list, as the hook writes it, before deleting the task's file, so the ledger hook
  does not create one again and session end removes it.
- Never infer a record from a repository directory, local branch, remembered pull-request number,
  or search result alone.
- A missing record is not permission to broaden a query. Ask for the target when the current task
  and verified records leave multiple plausible artifacts.
