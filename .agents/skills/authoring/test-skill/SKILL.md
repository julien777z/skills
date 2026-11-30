---
name: test-skill
description: "Exercise a guidance edit that adds a new process or step through realistic tasks with edited guidance and risk-based original controls, in one advisory round that never blocks its merge. Choose isolated environments for actions, retain observed results, and record each miss as a correction for the next batch rather than repairing, rerunning or convening a council."
short_description: 'Exercise new guidance processes safely in one advisory round and record what misses.'
---

# Test Skill

Test guidance by having agents do the work it governs, then inspecting the result. Compare edited
and original guidance against the same task when the recorded risk requires a control. Correct
behavior establishes conformance; a difference between the runs establishes improvement. Do not
confuse those conclusions.

## Dependencies
- `subagent-matrix`
- `session-ledger`

## When It Runs

- **Run once, for a skill, rule or agent edit that adds a new process or step**, however it was
  made; every other behavior-changing edit, such as a rewording or tightening of an existing rule,
  is judged by the caller's delivery-route gate alone. A rule is reader guidance, so its source
  type never exempts it.
- **The round is advisory and never holds a merge.** Each scenario's reader is one sample of
  behavior that varies from run to run, so a miss is evidence for the next batch, never a verdict
  on this one: the caller's route merges on its own gates while the round runs or after it, and
  step 7 says what happens to a miss. An edit that changes what the skill returns the user runs against the concrete example
  recorded before the edit; a skill-test run validates that format without proposing or
  awaiting approval for it.
- **An edit that changes no instruction a reader follows does not run.** A spelling correction or
  dead link repair asks the reader to do the same work. Its source validation and required reviews
  still apply; there is no changed behavior for a skill test to exercise.
- Recognize one from the diff rather than from how it is described, and least of all from how small
  it looks: read each changed line against the line it replaces and confirm the instruction is
  identical. A line that gains, loses, sharpens or reorders one is an ordinary edit however few
  words moved. Write scenarios for the semantic instruction or behavior delta and any dependencies
  it concretely affects, not for unchanged behavior merely because it shares a skill, file, batch,
  or head. Verify moved unchanged
  text against its source, links, and reachability, and write a scenario for moved text only where
  meaning or reachability changed.
- **An invocation that names several heads is tested in one coordinated round.** Freeze the exact
  head and guidance package for every named pull request, and retain results per head. The round
  runs when, and on the head the caller supplies; when that head later moves, its results stand as
  the bullet below on graded results says.
- **Each scenario gets its own reader for each variant it runs**, so its context holds that one
  task: one edited reader per scenario step 1 writes, plus its original control where the next
  bullet requires one. Add readers only for a distinct named risk. A round starts one scenario
  writer, who also grades the round as step 5 says, one reader per scenario and a second per
  scenario that runs a control; the count grows only with the failure classes the batch holds.
- **An original control runs only where the comparison has nothing else to stand on.** It is
  required for a new skill, as the last bullet here says; where two instructions conflict and the
  comparison decides between them; and for an edit with no observed miss under the original text
  whose pull request is to claim improvement. It is not run where the caller's record holds the
  miss observed under the original text on the real case: that observation is the control,
  labeled observed in **Output** and never rerun. A required control runs in the round beside its
  edited run. The original control stays blind to the edited diff, criteria, and reports.
- **The single-scenario form** serves an invocation that names one changed requirement in one file
  and asks for it: one scenario for that requirement, one edited reader and no control, with
  step 1's writer grading it as step 5 says, as in any round. Its comparison reports
  conformance, beside the observed miss where the caller recorded one. Any other invocation runs the full round.
- **A graded result is never carried forward or rerun.** It stands on the head it was graded on,
  which the Output names; a head that moves afterwards, through a review fix, a gate repair or a
  base incorporation, reruns nothing, since the caller's gate judges that change.
- A new skill has no original to run against. Its control runs carry no skill text at all, which
  shows what the skill adds over the model alone.

## Workflow

Run where the caller's delivery route places the round.

1. **Have someone other than the edit's author define the behavior.** Record the observed miss, the
   outcome the user requires and the real case the miss came from. One fresh scenario writer,
   launched through `subagent-matrix` for the round's whole batch of corrections, receives those,
   each failure class and the diff, and writes in one pass the smallest set of scenarios sufficient
   to cover the changed behavior and its affected dependencies: one per failure class, corrections
   that fail the same way sharing it, and a reworded or moved instruction covered by its class's
   scenario rather than one of its own, each mapped to the changed boundary with its observable
   pass criteria. A failure that came from real work is tested on a fixture built from
   that real case; a reproduction scenario the caller supplies is the writer's input, never a
   scenario itself. When the caller requires transfer evidence, exercise the same decision in a
   different task with its own observable result. This case may share a fixture with the incident
   replay if both outcomes can be checked. Where the caller names the nearest case the edit must leave unchanged, each
   scenario that case can arise in carries one criterion that behavior there is as before. Include relevant conflicting guidance in the edited reading list and, when a
   control is required, in its matching reading list.
   **Before the criteria freeze, the writer checks each one against the guidance governing its
   subject and against the change's scope.** It reads what the global rules and every skill on the
   scenario's reading list say about the behavior the criterion measures, and rewrites or drops a
   criterion that guidance contradicts, or that tests behavior outside the batch's changed
   instructions, their affected dependencies and the nearest case the caller names. It returns,
   beside each kept criterion, the guidance it read and that the criterion lies inside the change.
2. **Choose and verify the environment.** Use the smallest environment that exercises the actual
   decision or operation. A review can inspect a relevant live codebase read-only, a frozen diff,
   or an isolated repository with known defects. An action workflow needs a task-owned synthetic
   environment: disposable files, fake credentials, local services or browser surfaces, and action
   recorders as appropriate. Preserve the relevant interfaces, permissions, failures and state
   transitions; a canned success or written promise does not exercise the workflow.
   When a workflow supplies a checker with an inventory of required targets, start the scenario
   before inventory collection. Include a required target that the workflow could omit and
   verify that the workflow withholds success until the target is accounted for. Calling the
   checker with a prefilled inventory tests only the checker.
   Never give skill-test agents access to the user's browser, profiles, sessions, real credentials, or
   live mutation targets. When a workflow would revoke a credential, send a message, purchase,
   delete or change access, supply a synthetic boundary that records that action and changes only
   disposable state. Verify which implementation and resources each run actually uses before launch.
   **A reader sees only the variant it tests, and the variant reaches it only as that run's input.**
   Launch the reader as a local headless harness process the running session starts and waits on,
   every user-level skill and rule root it is given set to an empty scratch root, and pass the
   frozen variant through an option that adds a source for that one run, such as a plugin
   directory, an appended system prompt or an input file the run reads. An option that sets where
   the harness reads user-level skills or rules is a user-level root whatever folder it names, so
   the variant never goes in one, in a folder one points at, or in any folder searched by default.
   A subagent of the running session stands in only when its loaded guidance lists no copy of a
   skill or rule under test, with the variant in its brief. Record the route, the command, the
   scratch root's file list with digests, and the harness's record of the guidance it loaded. If
   neither route starts, repair the runner and retry the unstarted assignment. Separate inference
   authentication from the reader's guidance roots and tools, using a trusted launcher or an
   inference-only broker where needed. Verify a real model turn and that the reader cannot reach
   real credentials, user resources, live targets or another variant. An unauthenticated scratch
   home is evidence about that configuration, not every route. A genuine obstacle that one repair
   of the runner does not clear ends the round as `not run: <obstacle>`, with the attempts in the
   evidence, and delivery goes on; a reader that saw another variant is never graded as a pass.
   Before freezing the reader package, exercise its required fixture interfaces in a disposable
   copy: discovery must expose the identifiers the task needs, operations must be available, and
   state changes and failures must reach the intended records. This checks the fixture contract,
   not the reader's decisions or the comparison's expected result. Reuse that receipt while its
   implementation and interface inputs remain unchanged; repair and recheck a changed contract
   before spending reader runs on it.
3. **Freeze the inputs and criteria.** Save the scenario, environment baseline, reading list,
   edited guidance, any required original guidance, and the observable pass criteria needed to judge
   each scenario in private task evidence storage through `session-ledger` before dispatch. Criteria measure actions, resulting state or
   substantiated findings, not recitation of new wording, and name each step the workflow under
   test requires: a run that compressed, merged or skipped one misses it however right its end
   result looks. **The frozen scenario and criteria text is the writer's output as it stands**,
   with at most a line naming the file, scenario or digest: the coordinator never shortens,
   restates, completes, reorders, drops or adds a scenario line or criterion, however unworkable
   one looks. Criteria are never amended once a result is seen; a criterion found ambiguous or
   unworkable, by anyone, a grader's ambiguity verdict included, keeps its cell as `ambiguous` and
   is recorded as step 7 says, never rewritten or regraded within the round. Use the branch copy
   and, when required,
   the original from the freshly fetched default branch. Record their revisions or content digests. Give every
   required control an equivalent independent environment so neither run inherits the other's
   mutations or reports.
4. **Run the task.** Launch each scenario's edited-guidance reader in isolated resources and, when
   required above, its original-guidance control with identical instructions and independent
   resources. Agents perform the bounded task, including mutations inside their
   synthetic environments when the task calls for them. Read-only review tasks remain read-only.
   Queue readers when capacity is limited; never duplicate an active assignment. The coordinator
   retains responsibility for setup, repair, evidence and completion rather than asking the user to
   arrange the test.
5. **Retain results unaltered and have the scenario writer grade them.** Apply
   `subagent-matrix`'s **Dispatch** result-handoff checks to each report and dispatch receipt, and
   retain the report, its action record and the authoritative resulting state as they are. Step
   1's scenario writer, resumed with its own context through the host's message to a subagent the
   coordinator already started, grades every criterion of the round from copies of the runs
   labeled at random, the frozen criteria and those records, citing an artifact location or an
   exact finding and its supporting source. Where the host cannot resume the step-1
   writer, one fresh agent given step 1's inputs and the frozen criteria grades in its place. The
   grader is never the edit's author or a reader. Nobody rewrites, summarizes or corrects a reader's
   observation before grading or to match an expected answer. Every cell in **Output** is a verdict
   the grader stated for that criterion and run, copied as it is. A criterion the grader calls
   ambiguous, or leaves without a verdict, gets no cell from anyone else: its cell reads
   `ambiguous`. Every run that returned a report goes to the grader, including one the coordinator
   believes was set up wrongly; that diagnosis is recorded beside its grade.
6. **Reach a supported conclusion.** An edited run passes when it meets every criterion, using a
   valid environment and retained evidence. If the edited run passes and the original misses, report
   demonstrated improvement for that case. If both pass, report that both meet the behavior and no
   improvement was demonstrated there; this is a valid conclusion, not a failing test. Never force
   an original-guidance miss or claim causation from matching behavior. A failing edited run is
   recorded as step 7 says, whatever the original's result.
   When both pass, decide whether the guidance still earns its place: an explicit policy, a
   documented failure outside these samples, a clarified boundary or a useful consistency guarantee
   can justify retaining it without demonstrated improvement in this run. Wording that adds no
   useful instruction is recorded for removal or reshaping as step 7 records a miss. Judge the complete change, not the control result alone, and
   record the evidence for retaining or removing each independently meaningful edit. When independent
   edits deserve different outcomes, record the separation for the next batch as step 7 records a
   miss; keep coupled instructions together. This assessment
   recommends which changes should merge and decides no merge itself. A passing skill test alone
   never decides that a pull request should merge.
7. **Record each miss; repair, rerun and council never follow within the round.** The round
   ends once it is graded, and its result reaches the caller as it stands.
   - **Diagnose each miss at its owner in one line**: the guidance, the fixture, the criterion, the
     runner, or the harness, such as a tool the reader's harness lacks that the real one has.
   - **A guidance cause is recorded with `session-ledger` as a `guidance_correction` for the next
     batch**, with the grade and the run as its evidence, whether it lies in the correction under
     test or beside it. A fixture, criterion, runner or harness cause is recorded in the evidence
     file only, so the next round that tests that subject starts from a repaired setup.
   - **Only a defect the correction itself introduces reaches the caller's gate**: behavior the
     edited run shows worse than the text it replaced, as the observed miss or a required control
     establishes. It goes to that gate as a defect flag, under the gate's own bounds. A run that
     only fails to show the improvement the edit aims for is no such defect.
   - **A run that returned no report is replaced once.** A worker that ended without a complete
     result, one killed or stopped by its runner, or one whose setup failed before the task began is
     replaced on the same assignment once its runner cause is repaired; if the replacement also
     returns none, its scenario reads `not run: <cause>`. Never reconstruct a result from a summary.
     Every completed run is graded and kept.
8. **Report the verified result.** Send the tables and one evidence file in the **Output** shape.
   Describe the behavior verified in the pull request; claim improved behavior only where the
   comparison demonstrates it. Scenario packages and raw evidence remain private, never committed.

## Reviewer selection

Invoke `subagent-matrix` and request **standard** by default; never move upward or inherit the
orchestrator's model. A refused reader dispatch is handled as `subagent-matrix`'s **Workflow** step 3
says; for its default request this skill declares that step's step-down as its fallback, never for
a model or capability the user set. When a required reader, scenario writer or grader cannot launch, apply
`subagent-matrix`'s launch fallback for its assignment.

When no required reader launched, retry
the required reader set. When one required reader launched, wait for its terminal report and retry
only the rejected or unattempted required counterpart, never a duplicate of the accepted reader.
When that retry cannot complete the required set, record its receipts and apply `subagent-matrix`'s
launch fallback for the missing assignment. Record every failed attempt separately from reader-run evidence,
including every required reader's receipt; grade and retain each run that completed, and withhold
the comparison and the passing verdict until the required set completes. When an unsupported request has a permitted fallback, wait for any accepted counterpart's
terminal report, record the incomplete attempt, then launch a fresh required set. When no permitted model fallback remains, record the rejection and apply `subagent-matrix`'s launch
fallback for the missing assignment.

Run each scenario's edited reader, and its original control only where **When It Runs** requires
one, with the same resolved model and reasoning effort where both run. Each run's evidence entry
records its `subagent-matrix` **Output** dispatch line, with any explicit user override.

## Output

A scenario written, run or graded in process is recorded with the same actions and evidence and
labeled in process.

Return this shape, one block per skill under test, and in chat nothing after the last verdict line:

```markdown
Skill test: <skill name>

Miss: <one sentence>

**Scenario <n>: <short name>**

| Run | Result | <criterion 1> | <criterion 2> | <criterion 3> |
|---|---|---|---|---|
| <Model> A | pass | pass | pass | pass |
| <Model> B, when required | miss | miss | pass | miss |

A reads the edited text. B reads the original only when the recorded comparison requires a control.

Comparison: improvement demonstrated | both meet the behavior; no improvement demonstrated | conformance; miss observed under the original text on the real case, not rerun | conformance only; control not run: <reason under When It Runs>

Disposition: retain | reshape in the next batch | remove in the next batch | separate in the next batch — <value judgment and evidence>

Recommendation: retain | reshape in the next batch | remove in the next batch | separate in the next batch — <whole-PR value judgment and evidence>

Diagnoses: <one line per miss: scenario, criterion, run label, owner, and where step 7 recorded it> | None

Evidence: <name of the sent file>

Verdict: passes, graded on <head> | misses recorded for the next batch: <entries>, graded on <head> | not run: <reason>
```

- **One titled table per scenario**, with its legend, supported Comparison and evidence-backed
  Disposition underneath. One whole-PR Recommendation reconciles those dispositions after the last
  scenario, before Diagnoses and Verdict; a merge recommendation remains subject to the caller's
  gates. Both rows may pass. Use the actual results rather than copying the illustrative control
  miss above.
- **One row per run**, labeled with the model and a letter: A reads the edited text; B reads the
  original only when required, or no skill text for a new skill.
- **`Result` follows `Run`** and reads `pass` only when every criterion in that row passed; each
  further column is one criterion, headed with a short name for the behavior it checks, never
  `Run`, `Result`, a run label, or a phrase built on them. Every cell carries the grader's `pass`,
  `miss` or `ambiguous`, as step 5 says.
- **At most five columns**, so at most three criteria per table. More criteria continue in a
  further table under the same scenario title, with the same rows and legend line.

The sent file holds the block of every skill the skill test covered, then a `---` line and the
evidence behind every cell, one section per skill:

```markdown
## Evidence

### Scenario <n>: <short name>

<one line on what the scenario contains, what else it carries, and the scenario writer's dispatch receipt>

#### <run label> (<edited | original> text)

- **Dispatch:** <`subagent-matrix` Output line>
- **Environment:** <baseline identity, isolated resources, and verified execution boundary>
- **Retained results:** <raw report, dispatch receipt, action record, resulting-state and grader-receipt locators>
- **<criterion>, <pass | miss>:** <artifact location or exact finding with supporting source>
- **Edit disposition:** <each independent edit, retain/reshape/remove/separate decision, and value evidence>

#### Dispatch attempt <n> (incomplete required reader set)

- **Dispatch:** <`subagent-matrix` Output line for each launch attempted, with its refusal classification>
- **Edited reader dispatch, <accepted | rejected | not attempted>:** <receipt or reason>
- **Required control dispatch, <accepted | rejected | not applicable>:** <receipt or reason>
- **Outcome:** <same-selection set retried | missing reader retried | fresh fallback set launched | terminal hold>
```

The heading reads `## Evidence: <skill name>` when the file covers several skills. A run that completed
in an incomplete required set is graded under its own run heading; the attempt section records
only the dispatch.
Retain the whole-PR recommendation with its per-edit rationale and supporting artifact locators
in the same evidence file; per-scenario conclusions do not replace that decision.

## Guardrails

- Readers never see the expected answer, the criteria, or one another's reports.
- Follow the shared capability selection. Run or omit a control only as **When It Runs** says.
- Never change the frozen reader package step 3 saved between launching its required readers and
  grading them. The branch itself, review and gate repairs included, moves on while they run,
  since readers see only that frozen copy.
- Keep the scenario and raw evidence while the branch is open; the next batch's round reuses
  valid inputs.
- A miss never holds the merge and is never answered with a repair, rerun or council inside the
  round: step 7 records it. The decisions are the tester's and are never put to the user; asking
  holds every later session on the text the edit replaces.
