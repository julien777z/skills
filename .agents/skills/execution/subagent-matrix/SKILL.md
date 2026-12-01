---
name: subagent-matrix
description: Apply when deciding whether to delegate work to a subagent at all, and before every subagent launch, including a workflow coordinator or nested reviewer, when selecting a live skill-verification model, and when resuming workers stopped by a rate limit or quota. Default reasoning effort to medium unless the user or invoking skill explicitly specifies another effort. Resolve the assignment role and verify the actual model, reasoning and history arguments before dispatch, including a fresh independent or read-only gate, reviewer, validator, or skill-test reader. Resolve cheap, standard, advanced, and specialist capability levels from the host catalog and current official provider sources. Attempt the assigned work with a catalog-hidden candidate before reporting unavailability or proposing a substitution, select the model explicitly, route independent steps through a subagent of the running session, and give the user complete direct-dispatch diagnostics when the launch cannot start.
short_description: 'Select a model capability level for live verification chats or subagent delegation.'
user-invocable: false
---

# Subagent Matrix

A skill that delegates declares this one in its dependencies; a missing declaration does not
bypass it.

## Dependencies
- `scope-of-change`
- `session-ledger`
- `share-media`

## When To Delegate

Delegate where the work splits into independent parts, needs an independent reader, or would crowd
the coordinator's own context; do small work directly. Start independent tasks concurrently when
their ownership, dependencies and resources permit. Delegation does not extend the user's
authorization or relax safety and sequencing requirements.

**A paused session launches nothing the pause covers; a launch the user asks for during it
runs.** Before any launch, read the task ledger through `session-ledger` for an open `hold` entry,
the user's pause on automated work; a review, gate, worker or check run in a scope it still covers,
one the entry does not list as resumed, waits in that entry's queue until the user resumes it.

## Matrix

These are model families, not pinned versions: each label selects the latest member of its family
on the current host. Cheap through advanced form the ordinary ladder; specialist is a separate tier.

| Capability | Codex family | Claude family | Selection | Fallback |
| ---------- | ------------ | ------------- | --------- | -------- |
| `cheap` | Terra | Sonnet | Lower-cost, bounded tasks and cheaper-model checks, and reviewers and simplification readers during implementation | Caller-authorized ordinary ladder |
| `standard` | Sol | Opus | Balanced reviews, analysis, and substantive tasks, the final review of a whole pull request, and a narrow independent judgment: a small packet whose answer accepts no diff for merge | Caller-authorized ordinary ladder |
| `advanced` | Astra | Fable | Difficult and the most demanding tasks, and an independent judgment that accepts a diff for merge or a plan before it is built | Caller-authorized ordinary ladder |
| `specialist` | — | Mythos | Only a calling skill explicitly selecting specialist | `advanced` by default, or caller-selected tier |

A dash means the provider has no family at that tier: an assignment at that tier on that provider
runs on the nearest tier below it that has one, such as a Codex specialist assignment on Astra at
`advanced`. That is the tier's mapping, not an unsupported-model fallback: the mapped tier counts
as the requested one under the capacity rule, a specialist assignment keeps its own holding rule,
and the dispatch line records the tier it ran at.

A capture worker, mechanically capturing the pages and states a brief lists, takes `cheap`. It
captures without judging; the delegating agent reads every image whole before relying on it or
sending it.

## Workflow

1. **Choose the tier.** The user's explicit model or tier for that role comes first, then the
   calling skill's tier or named family, then **Matrix**'s Selection column, with `standard` as
   the default. Advanced only where that column gives it or a caller requires it; specialist only
   when the calling skill selects it for that assignment, never by difficulty or as a fallback. A
   live skill-verification chat takes the least capable suitable tier. The coordinator's own model
   never decides. **Every route runs the assignment at or below the tier this step chose**, since
   a higher tier spends what the user did not choose to spend: a capacity refusal, an unsupported
   receipt, a missing catalog entry, or a carried plan, summary or note naming a stronger model
   does not raise it, unless that note records the user's own explicit choice, read from their
   words or the task ledger, which this step puts first. Reasoning effort is **medium** unless the
   user or invoking skill names another for that assignment; complexity, role, tier and the
   parent's own effort never change it.
2. **Resolve the exact model ID** for that family: the latest matching identifier the host's model
   selector offers, or, when it offers none, the current ID in the provider's official model
   catalog or release notes. An exact user override is used as given. **Never hard-code model IDs**
   in guidance, examples or fallback tables, and never guess one. When one launch route's model list
   lacks the family, check every launch route the host exposes, such as an orchestrator's delegate
   tool and its capabilities listing, and launch through the one that offers the exact model, as
   **Harness Compatibility** says for a host that has one. When
   no ID resolves on any route or the host has no model selector, take the launch fallback under
   **Dispatch**.
3. **Launch the actual assignment with that ID.** A catalog that omits a family is no evidence it
   is unavailable; only the host's explicit unsupported receipt for the launch is. Never launch a
   throwaway availability probe, and never change repository or global settings, such as a model
   policy or provider configuration, to make a launch work.
   - **A refusal that names its own fix is repaired, then the same launch is retried**: a client
     too old, a sign-in, a disabled provider, a stale process. Repair the component that holds the
     refused value, found from the running request path, such as a proxy, rather than from the
     refusal's advice. Only a repair that needs the user's own identity, device or password goes to
     the user, as a question with the exact command.
   - **A capacity refusal of a launch moves the assignment to the same tier on the other provider**,
     with the same brief and effort, unless the user or calling skill requires a provider or exact
     model, in which case it reruns there when capacity returns. When that also refuses, relaunch on
     whichever permitted model clears first: an accepted launch, or the coordinator answering on that
     model, shows it has cleared. Capacity is never unavailability: it allows no lower tier, no
     in-process work and no hold.
   - **A running worker a capacity refusal stopped is resumed, not relaunched**: at once, in its own
     thread so it keeps its context, within the count **Dispatch** allows, whatever model the
     coordinator answers on. The coordinator answering at all is reason enough, and an accepted
     resume shows capacity has cleared; the resume is the assigned work, never a probe. It is never
     scheduled for the reset time the refusal names, and a refused resume is retried at the
     delegating agent's next check of it rather than moved, since moving would lose that context.
     **A refusal describes the moment it was returned, never the present**: after a compaction or
     a later user message, a "cooling down" notice, reset time or earlier refusal is no evidence a
     model is limited now, and a carried plan, summary or continuation note that names a substitute
     model for a stopped worker is not followed. The worker resumes in its own thread on its own
     model, and a refused resume is retried as above.
   - **An explicit unsupported receipt** allows a fallback only when the calling skill declares one
     and the candidate meets every provider, model or tier requirement; otherwise report the receipt
     and substitute nothing. A permitted fallback steps down as little as it can, launching the
     assignment at each step and moving on only on another unsupported receipt: earlier versions of
     the same family, newest first; the other provider's family at that tier; then each lower tier
     in turn, same provider first, never skipping one, even to a family another seat already uses. A
     specialist assignment, on an unsupported or a denied receipt, instead falls back as its
     **Matrix** row says, holding when that would break the user's constraint or is itself
     unsupported. Report the original request as unavailable and name the tier and model actually
     used.
   - A comparison pair keeps one model and effort on both sides through every relaunch.
4. **Send the dispatch explicitly**: the selected model and effort as arguments, and no inherited
   history, with a self-contained brief (on Codex `spawn_agent`, `fork_turns: "none"`). Check the
   call's actual arguments before sending; a missing model argument is no selection even when the
   parent runs the same model. A dispatch with a missing or mismatched field is invalid: replace
   that reader before counting its review or gate. Each later independent assignment launches its
   own worker.

## Dispatch

**Launch every available subagent a skill calls for through the running session's agent tool**,
which includes a host orchestrator's child-agent tool the running session calls and whose result
it reads back into the waiting step. It
matters most for an independent step, one whose value is a judgment the author does not make about
its own work: a subagent gives it a fresh context and returns its verdict into the step waiting on it.

- Before dispatching or expanding an assignment, apply the global rule **Apply governing
  requirements before delegation and approval** to the work in the brief, including verification
  the worker is allowed to add or run. Give the worker the requirements before work in that scope
  starts.
- **A worker that runs past the launching turn starts with its checks armed.** The response that
  sends the launch also arms the launcher's first check on the worker, due 10 seconds later; a
  launch without it is unfinished.
- **Never route one elsewhere**: not through a new remote or cloud session, a scheduled trigger or
  routine, or a message asking any session but the delegating agent to run it; their verdicts never
  return to the waiting step. The one exception is a reader whose test requires that it load no
  installed copy of the guidance under test: it runs as a local headless harness process the
  running session starts and waits on, with its user-level skill and rule roots pointed at a
  scratch root, and hands back its complete original output.
- **Launch fallback: a worker that cannot launch a subagent its step needs hands the step up; never
  absorb it.** After the native dispatch fails for a reason Workflow step 3 does not repair, hand
  the delegating agent the complete assignment: inputs, question, reading list, output shape, tier,
  provider or model requirements, fallback policy and launch receipts. A worker whose only channel
  is its final message ends its turn with the file path and the request and resumes when the
  verdict returns; when it cannot be resumed, the delegating agent carries out what the verdict
  calls for under the follow-up bullet below. Work split among several workers is never carried by
  one of them alone. Only the top-level agent, with no one to hand it to, runs an assignment in
  process, and reports that the result lacked independent review: such a result never admits the
  change it judges, so that step stays a gate until a launched subagent answers it. A brief never
  tells a worker to fall back to in-process review.
- **An independent step gets a newly launched subagent for every question it answers.** A gate,
  finding validator, skill-test reader or grader that has answered about an item is never resumed
  or reused for a later round on it, including judging the repair of its own flag. A verdict
  waiting only on evidence it names is not yet an answer: the same run receives that evidence. A
  review loop's reviewer kept across rounds is a reviewer, not one of these, and neither is a
  skill-test scenario writer resumed to grade the runs of the scenarios it wrote, in the first
  round and the rerun.
- **An early final does not finish the assignment.** Reconcile its retained results and live child
  jobs before replacing anything; the parent takes over unfinished coordination rather than
  launching another coordinator. An execution that actually stopped, such as a worker whose turn
  ended while its task still had work left, is resumed in its own thread with what is left, so it
  keeps its context: nothing but that resume wakes a delegated worker's ended turn. Only when its
  thread cannot be resumed is it replaced with a fresh worker given its branch, commits, uncommitted
  files and last hand-up; a resume a capacity refusal turns down is retried as Workflow step 3 says,
  not replaced. A worker that ended its turn on a hand-up waits for the answer, as the launch
  fallback says. A crash or harness stop does not withdraw the user's authority or make finished
  work repeat.
- **The producer retains its complete result before handing it up**, at a durable private
  destination the brief names, in the owning workflow's result contract. The parent reads that
  original and checks its target and coverage before counting completion; a rewritten summary
  never replaces missing evidence. Recover an original from host output when possible; otherwise
  repeat only the unproven step.
- **A worker hands each capture the user should see up as it is made**, by the route `share-media`
  gives a worker's captures, with the file path and the caption `share-media` requires; a capture
  worker sends what each capture shows and leaves the caption to the delegating agent. Where the
  host offers no mid-run channel and no capture list file the delegating agent can watch while the
  worker runs, split the work so each delegation ends at one capture.
- **At most five execution workers run at once in a session**: subagents that implement,
  investigate or test a scope. A reviewer, gate, validator or reader a step requires is not one and
  starts when its step reaches it. Count the running workers before launching one; a host or
  provider limit that stops workers lowers the count until they run cleanly.
- **Execution workers are sized by load, never one per item.** Each carries as much as it can do
  well: several requests, related or not, go to one worker, and items need not share code, tools or
  checks to go together. Work is split across more workers only where one worker's share is too
  large to finish well, and items that contend for the same files, editor or resource stay on one
  worker or run in sequence. Work that shares an area with a running worker's scope, such as the
  same feature, window, files or verification setup, goes to that worker, and any other new item
  joins a running worker with room for it before a new one is launched, as bulk pull requests share
  one scope below. A reviewer, gate, validator or reader keeps one fresh agent per assignment.
- **Work that needs a new worker while five run waits for a slot**, recorded with its brief, except
  work that removes what running workers are blocked on, such as a shared runner they queue for. A
  worker it unblocks pushes its work and pauses, the unblocking work takes that slot, with priority
  on the shared resource's lock where it has one, and the paused worker resumes once it lands.
- **One implementation owner per coherent scope.** A scope is a plan step that stands alone, the
  coupled steps of one feature built in order by one worker, or one fix round; steps are coupled
  when one reads another's schema, calls its interface or extends its code. Never split a coupled
  feature to gain parallelism; parallel workers need non-overlapping edits and resources. Settle
  prerequisites, inputs and launch arguments before launching; the primary agent keeps
  integration, product decisions and orchestration. A follow-up after a worker's task ended, such as
  a gate's fix steps or a review's findings, goes to a fresh worker with the brief's fix form, never
  to the finished one. Read-only gates and reviews may run beside building as their skill sets.
- **Bulk pull requests are one scope.** Pull requests opened together to make one similar change
  across repositories get one worker that implements all of them, never one per pull request, and
  are reviewed and gated once as a set.
- **A subagent whose role a skill defines reads that role's owner whole as its protocol; its brief
  carries only the facts of the assignment.** A reviewer, gate, hunter, refuter, critic, scenario
  writer or worker applies what its owner says only as far as it has read it, and a launcher that
  writes, selects or trims the role's instructions into a brief decides what the reader checks,
  which is the judgment an independent reader exists to make.
  - The brief names the protocol, the skill's reference or entry point, or the agent definition
    that loads it, by skill name and the installed path the launcher resolved, and tells the reader
    to read it whole before the material and to answer in the reply shape it defines.
  - Everything else in the brief is a fact of this assignment, apart from the turn-end paragraph
    the bullet below gives a worker that can run commands, which governs when its turn ends and
    never what it checks: the target, base, range or diff, intent and out of scope, check results,
    governing requirements with their sources, the round and its open findings, and the inputs the
    protocol asks for. A brief template a skill keeps holds fields for those facts and the protocol
    line, never other instruction text the launcher fills in or edits per run.
  - A brief stays self-contained in facts, since the reader gets no history; a protocol the reader
    can open is not history.
- **Every implementation and fix worker gets the [worker brief](references/worker-brief.md) with
  every field filled.** A skill that delegates edits fills that form rather than writing its own.
- **Every other brief for a worker that can run commands carries that form's turn-end
  paragraph**, the one beginning "Your turn ends only with the Report", with "the Report" replaced
  by the brief's own name for its result and the Resources clause pointing at the brief's own
  resources line, or, where it has none, saying each stack, server or process the worker starts is
  stopped through its teardown or kept under its stack guidance's exception: a reviewing, merging,
  investigating or testing worker can end its turn on a background suite or job as an editing one
  can. A read-only reader with no shell, whose prompt its owning skill fixes, such as an
  independent gate, takes none.
- **A running worker is told when guidance it works under changes**: which file, each section that
  changed, and what it says.
- **An editing worker's own worktree** is the host's worktree isolation where it offers one,
  otherwise a worktree the brief names under the task's working-files folder, made from the branch
  the worker pushes to.

## Harness Compatibility

- **T3 Code:** `delegate_task` launches a model the native agent tool omits; search
  `orchestrator_capabilities` by the family name for the provider and model ID its `target` takes,
  and pass the effort through its options. The host's wait for background work a worker brief
  names is `t3_background_wait`.

## Launch Failure Reporting

When a required launch cannot start and the failure matters to the task, report it in this shape.
Attempt the native dispatch once whenever its tool is exposed, and never claim an attempt when it
was not. Keep every argument name and value, omitting only secret values.

```markdown
## Subagent launch fallback

- **Assignment:** <required independent step>
- **Native tool:** `<exact direct tool name>` — <attempted or not exposed>
- **Selected dispatch:** `<model>` / `<reasoning effort>` / `<history mode>`
- **Arguments:** `<complete argument names and safe values>`
- **Host receipt:** <verbatim receipt, or `none — <why no invocation was possible>`>
- **Classification:** <native tool not exposed | no resolved model ID | unsupported-model receipt | denied receipt | rejected dispatch | capacity refusal | accepted worker later failed>
- **Fallback:** <assignment held, handed up to the delegating agent, or top-level in-process work and its loss of independence>
```

## Output

Each launch keeps one record, which a calling skill retains in its own evidence:

```markdown
Dispatch: <role> — <tier> / <exact model ID> / <reasoning effort> / <history mode> — <host receipt> [— fallback from <requested tier and model>: <receipt>]
```

A worker's reported model name is a label, not evidence; record the runtime model only when the
host itself exposes it.
