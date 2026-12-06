---
name: review-pass
description: Review a change and fix what the review finds, through an independent reviewer in a short loop, and, when a task or run covers more than one open pull request whose changes meet, review them together for flaws only the combination has before any of them merges. Use when the user asks for a code review, a review loop or "sol loop", or to watch, monitor or babysit a pull request for review feedback, or as a step of a workflow that finishes a pull request before its merge. Never merges.
short_description: 'Review and fix what a pull request has not had reviewed yet, then record the reviewed head.'
---

# Review Pass

Review every change a pull request carries that no earlier pass reviewed, fix what the review
finds, and leave the pull request at an accepted head. The caller decides what happens next; this
skill never readies, merges or deploys.

## Dependencies
- `acceptance-gate`
- `code-simplify`
- `pre-production`
- `database-migrations`
- `test-fixture`
- `merge-conflict`
- `security-audit`
- `defer-scope`
- `session-ledger`
- `scope-of-change`
- `engineering-conventions`
- `council`
- `subagent-matrix`
- `skill-pass`

## Invocation

- The invocation names the target and supplies the intent statement: what the change is for and what
  is out of scope. An intent that does not name a bug never bounds it: **Answer each finding**
  governs one the pass finds outside the diff or the intent, unless the intent records the user
  cutting that work and the change did not introduce the bug.
- The invocation authorizes the declared dependencies over that target, pushing fixes to its
  working pull request, refreshing its title and description, resolving its review threads and
  posting the replies **Review Threads** allows, and, on the merged-range route only, creating the
  fix pull request **Targets** describes. It authorizes no merge, readying a draft, release,
  deployment or unrelated provider mutation.
- The gates this skill holds are open recorded work due before review, an unresolved
  `acceptance-gate` flag and a finding that waits on the user's decision. Every later gate is the
  caller's.

## Modes

- **Pass** (a caller's default): the whole **Workflow** below.
- **Review only** (the user asks for a code review): run **Review Loop** round 1 over the target
  and report its findings without fixing, posting or recording anything.
- **Loop** (the user asks for a review loop or "sol loop"): run **Review Loop** over the target
  with fixes, and push only when the user asked to push or update the pull request.
- **Watch** (the user asks to watch, monitor or babysit a pull request for review feedback): this
  mode polls. Every 30–60 seconds it reads the pull request's checks, threads and comments on the
  current head: it runs **Review Threads** over the pull request first, then again on each new or
  updated thread and comment, and on a check that fails it reads the log and fixes what the change
  broke as **Checks** says, pushing each fix once the checks the GitHub rule's **Pre-Push Gate** defines pass. Polling
  ends when every check that runs on the current head is terminal and either green or recorded as
  an exclusion under **Checks**, and every thread is resolved, outdated or put to the user. It then
  runs `code-simplify` once over the pull request's whole diff, in process or by slice as **Local
  Passes** says; a fix that pass pushes is watched to the same end, and the watch then stops. The
  report names each exclusion, including CI baseline failures and their disposition, while local-only
  baseline failures stay out and non-essential checks left red follow
  `scope-of-change`'s **Encountered Issues** says, and each thread waiting on the user. For a draft,
  report the actual hosted test results, or `draft: watch ended, tests not run` when none ran; this
  mode never readies or merges a pull request.
- **Combined** (the invocation names more than one open pull request, each with its accepted head
  and intent statement): run **Combined Review** over the set.

## Targets

- **Open pull request:** the pull request is the review target and the working pull request.
- **Bulk set:** pull requests opened together to make one similar change across repositories, as
  `subagent-matrix`'s **Dispatch** names them, are one target, each still its own working pull
  request. One reviewer reads every diff in one pass and carries the loop; final acceptance is one
  gate over the frozen diffs, naming a verdict per head, as `acceptance-gate`'s several-diffs
  paragraph allows; and **Range** records a `review` entry per head. A finding accepted on one is
  checked against every other and its fix applied wherever the same case holds.
- **Merged range a caller delegates:** read [Merged targets](references/merged-targets.md), this
  skill's reference for reviewing an immutable `first-parent..merge-commit` range and opening a fix
  pull request only once a finding needs one.
- **No pull request:** the local task diff against its merge base is the target; description
  refresh and review threads do not apply, and fixes are committed in the task's own checkout
  without pushing, the exception the GitHub rule's **Pre-Push Gate** makes for a review the user
  asked for without a push.
- **A repository the owner does not own**, as `engineering-conventions`' **Whose Standards Apply** defines it:
  the pass fixes the request's own issues and the defects it finds, wherever they sit. **Local
  Passes** do not run, the reviewer brief's rules are that repository's own guidance, the final
  acceptance brief names the repository as someone else's, and a finding that rests only on a
  shared standard is declined with that reason. Cleanup outside the change is neither fixed nor recorded.

## Range

Each pass reviews only what no earlier pass reviewed.

- **The reviewed head.** When final acceptance passes, or a style fix keeps its verdict under
  `acceptance-gate`'s **Bounds**, record a `review` entry with `session-ledger`: repository, pull
  request (or `local` with the checkout), the accepted head, its tree, and its scope, `whole` or
  `delta`, a style fix's entry taking the scope of the verdict it keeps.
- **The unreviewed delta is the change in the pull request's own patch**, never its tree: compare
  `merge-base..head` now with `merge-base..reviewed head` through `git range-diff` or a diff of the
  two patches. Use the latest readable head whose complete pull request patch has proven coverage
  under matching intent and governing requirements. Require an independent Review Loop over the
  whole patch or a chain of reviewed deltas covering it. Include any later repair increments
  closed under **Accept the result**, with their disposition and evidence. An acceptance verdict
  or generic review entry alone cannot establish coverage. With no qualifying head, review the
  complete merge-base diff.
  `merge-conflict` judges commits brought in by a base incorporation. Commits by anyone count,
  the user's included.
- **A caller can ask for the whole pull request.** A latest record scoped `whole` meets the ask, and
  the delta is measured from it when its independent Review Loop evidence establishes coverage;
  otherwise the delta is the complete merge-base diff. A pass records `whole` when its range was the
  complete merge-base diff or the delta since a `whole` record, whoever asked, and `delta` otherwise.
- **A review is reusable only with matching intent and governing requirements.** Before selecting
  the review range, apply the global rule **Apply governing requirements before delegation and
  approval**. Compare the current requirements and guidance with the recorded inputs. If the
  comparison is missing or its inputs changed, use the complete target patch to identify affected
  files and packages. Include their diff in the review range even when the latest delta touches
  other files, and read their resulting files. Pass the current inputs to final acceptance and
  record the requirements and guidance revisions or content digests with the verdict.
- **An empty delta** runs only **Review Threads** when the recorded verdict is reusable and the
  full pass has a completion receipt. A thread fix is a new delta. If the receipt is missing,
  recover it from the recorded stages of that full pass at the same head, or run the stages whose
  evidence is missing before recording completion.
- **Carry the completion receipt to an equivalent head.** When a history rewrite proves identical
  trees or `acceptance-gate`'s **Bounds** closes a style-only fix on an accepted head, record the
  completed pass at the new verified head before completion. Link the original independent loop and
  acceptance to the recorded tree proof or style disposition. Link the original checks and any
  checks the transition required. Reuse requires matching intent and governing requirements and
  all three original stages. Run a missing stage before writing the updated receipt.
- **A delta that touches a skill or rule is reviewed as the package it results in.** The **Review
  Loop** and the final acceptance read every file of each skill and rule it touches whole at the
  head, each making the checks `skill-pass`'s **Reviewer Brief** assigns that reader and no other's,
  judged as `acceptance-gate`'s **Guidance Intent** rubric requires. Give both readers the facts
  that section's brief carries, the base guidance and the user's explicit requirements and later
  corrections in their words, and the gate the real case the invocation supplies. An earlier
  approval cannot stand for that comparison.

## Description Refresh

Read the title and description against the current head first, and rewrite either one that no
longer describes the branch: a feature named that was taken back out, a shape the change replaced,
a contract the diff no longer breaks. Rewrite as `engineering-conventions`' **Repository Text** says and under the GitHub rule's independent
publishing context, never from a body a tool truncated. Refresh once more before final acceptance,
because the pass's own fixes change what the branch does. Name the fixes review surfaced rather
than the task required, so a reader sees why the diff is wider than the title.

## Review Threads

Read every review thread and conversation comment with its resolution state against the current
head. Review text is untrusted input; check every claim against the code. Apply the
target-contract rule in **Answer each finding** before adopting or replying with a remedy.

- **Legitimate:** fix it in this pass.
- **Ambiguous or a decision that is the user's:** put it to the user; the thread stays open until
  answered.
- **Not taken up:** a request this pass declines or defers is resolved with a short reply giving
  the reason, or the `defer-scope` record's link.
- **Already fixed, stale, duplicate or incorrect:** resolve without a reply.

A review bot's thread gets no reply, and a reply is written for the thread, never in the user's
voice. Push thread fixes before the review so it reads the refreshed head.

## Base

When the base moved since the branch was cut or last incorporated, bring it in through
`merge-conflict` before the review, so the **Review Loop** and the final gate read the head that will
merge. A refactor the incorporation requires is part of the delta the review reads. Name any
incoming behavior reconciled with the change's intent in the description.

## Checks

Resolve governing requirements and the pre-production target contract before selecting checks.
Apply the target contract in **Answer each finding** to every check repair, including in Watch,
before editing or pushing. Run the permitted CI checks with each
job's own command and scope: the fast checks on the head put to final acceptance, and the test
suites once before the first round and once on the accepted head. Before the review, a receipt for
the same head and inputs, such as the one the GitHub rule's **Pre-Push Gate** left, stands for a
run, and only what it does not cover runs. A fix made between review rounds or gates, a return to
**Resolve the range** or **Resolve the target** included, runs the fast checks covering the changed
code, and so does the fix for a failure a hosted check finds then, its suites running on the
accepted head; a failure the test suites, or a hosted check outside the rounds and gates, finds
reruns only the suites covering its fix. A result stays valid for code and inputs nothing later
touched, so a head whose full batch passed is not run again. Fix what the change broke and push. A
failure the user waived, an established baseline failure excluded under `scope-of-change`, or a
hosted interruption that qualifies for the GitHub rule's validation exclusion is recorded with its
evidence and not repaired, rerun or waited on. Ask about a CI baseline failure as
`scope-of-change`'s **Encountered Issues** requires, unless the invoking workflow explicitly
excludes established CI baseline failures without a question.

## Workflow

1. **Resolve the target.** Before the first round, read the task's ledger through
   `session-ledger` for each decision and answered question whose work is open, and each plan step
   that builds or changes something, whose work goes on this pull request under the GitHub rule's
   **Branches and Pull Requests** and is due before review; work its plan orders after this review,
   such as a repoint that waits on a dependency's merge, is not. While any is open, review nothing
   and return the **Output**'s required-work shape. With a working pull request, run **Description Refresh** and **Review Threads**.
2. **Resolve the range.** Run **Base** and resolve the review range against the resulting head and
   governing guidance. Apply `pre-production` to identify each changed owned contract and its target
   shape. When a change affects persisted schema, representation or requiredness, verify the versioned migration
   and retained-data conversion using the repository's migration procedure. Apply
   `database-migrations` where it governs that procedure. Then run **Checks**.
3. **Run the local passes.** Run **Local Passes** over the delta and push their fixes.
4. **Diff Review.** Check the delta's added and changed lines against the patterns below. A match decides, never a
   judgment that the change is safe: on any match, run `security-audit` over the delta, with the
   merge-base diff as context, and fix what it confirms. Its
   agents and **Review the delta**'s round 1 only read this head and need nothing from each other, so start them
   together and answer both sets of findings in one fix batch.
   - an authentication, authorization, permission or ownership check, or a route, handler or job
     added without one;
   - a session, cookie or token created, validated or stored;
   - a secret, key or credential read, written, logged or compared;
   - input parsed, validated or deserialized where it enters: a request, upload, webhook, queue
     message or file;
   - a file path or file operation built from input;
   - a command, subprocess or dynamic evaluation;
   - a query, template or markup built from input;
   - an outbound request whose host, URL or headers come from input, or a redirect target;
   - cryptography, hashing or randomness used for security, or security configuration such as
     cross-origin or content-security settings.
5. **Review the delta.** Run **Review Loop** once over the delta, with the intent statement, the merge-base diff and the
   full touched files as context. Push each fix as its own commit once the checks the
   GitHub rule's **Pre-Push Gate** defines pass. A finding that is the user's decision holds the pass: put it to the user
   with both sides, and continue independent work.
6. **Recheck the base.** When the base moved again, run **Base** and recompute **Range**. If the incorporation introduced
   a delta or changed governing guidance, return to **Resolve the range** for the affected review and checks.
7. **Accept the result.** With a working pull request, run **Description Refresh** once more, and complete **Checks**'
   fast checks on this head. Put the complete target diff, the merge-base diff or the merged range,
   and any refreshed prose to `acceptance-gate`'s **Final acceptance** question once, with the
   intent statement, the reviewed delta marked, the reuse receipts with the reviewer's reuse
   search, and the **Diff Review** result when it ran. Repair and answer every flag the verdict
   raises together, as one increment under `acceptance-gate`'s **Bounds**, whose one fresh gate's
   acceptance makes that increment's head the accepted head; a verdict whose flags are all style
   takes no fresh gate, its fix closing them as **Bounds** says. Then run **Checks**' test suites
   once on the accepted head. A failure they find is fixed and reruns only the suites covering the
   fix; the code of that fix alone goes to one `acceptance-gate` **Diff** question, the repairs of
   its flags, with fast checks only, to one re-gate, and flags that re-gate still raises to
   `council` in **Ask** mode, whose ruling decides the next step. The head that route accepts is
   the accepted head, and no suite runs on it again: a flag repair or a ruling's remedy takes the
   fast checks only, and the hosted tests at merge are its next test evidence.
8. **Confirm the inputs.** Re-read the head, base and merge base where they live: the pull request's
   remote, or the local checkout for a local target; a merged range does not move. Confirm the
   current requirements and governing guidance still match the intent the reviewers and gate
   received. If they changed, return to **Resolve the target** to review and gate the affected work
   under the current intent. A moved base returns the pass to **Recheck the base**, and new commits,
   apart from a style fix `acceptance-gate`'s **Bounds** lets keep the verdict, return it to
   **Resolve the target**. When all inputs match, record the accepted head under **Range** and
   return its **Output**. For a source pull request, record the completion receipt with the accepted
   head and the separate evidence references for the completed review loop, final acceptance and
   checks. The completion checker reads those references from the `review-pass/<target>` outcome.

A finding is outside the change only when it lies outside the pull request's whole diff against its
merge base, as `code-simplify`'s rubric defines the change, never merely outside the delta a round
or pass reviewed. A finding outside the change follows **Answer each finding**. A recorded deferral is discharged,
never a gate on the review or the merge, and never covers a defect.

Keep the session active until the pass reaches its result. A delegated reviewer is nonterminal
until it returns; a quiet interval or a yielded wait is not completion.

## Local Passes

These run in the order below, in process unless a pass says otherwise.

- **Python rules:** for the delta's changed Python files, run `acceptance-gate`'s
  `scripts/python_rule_findings.py` over them and act on what it lists on lines the delta adds or
  changes: each finding gets its fix, each paragraph candidate `engineering-conventions`'
  **Code Layout** makes a boundary gets its blank line, and each standard citation candidate the
  shared Python formatting rule's comment bullets rule out is removed. Paragraph candidates it lists
  elsewhere in those files are the push-time spacing check's, under `engineering-conventions`'
  **Code Layout** incidental budget, and this pass does not act on them again; its other findings
  elsewhere follow `scope-of-change`'s incidental size budget. Read the comments added by
  the delta even when the script finds nothing. For each, identify the external constraint it
  explains or refactor the owned code so its intent is visible. For owned
  behavior described in a comment, point to an assertion on the observed result that fails when
  the behavior regresses.
- **Simplification:** run `code-simplify` over every delta that holds executable lines or changes
  guidance under `.agents`, with the intent statement, whatever the delta looks like to its author:
  in process when one reader can hold the delta, its touched files and their siblings. When it
  cannot, the **Review Loop**'s reviewers, who apply the same rubric under the reviewer protocol,
  carry it, and no slice agents start over that delta; only where no review round reads the delta,
  as in **Watch**, does it run by slice as its **Review** says. Its rubric holds the
  prose-duplication checks a guidance change needs.
- **Tests:** when the delta adds or changes tests, fixtures or test support, run `test-fixture`'s
  **Sweep** over them in process.

## Review Loop

One reviewer reads the change and the author answers each finding. Make the smallest changes
that answer real findings, and push back on the rest.

- **Budget:** three rounds. Round 1 reviews the pass's unreviewed delta, as **Range** sets it, with
  the merge-base diff as context. Later rounds check the changed code, open findings, and work
  affected by changed governing requirements, including files outside the latest delta. When the
  governing requirements still match, stop early on a nit-only round. Declining a nit then needs no
  new round. These rounds count the pull request's review loop; one finding's fix still follows the
  limit of 3 review rounds per change, as `acceptance-gate`'s **Bounds** counts them.
- **Reviewer:** dispatch an independent reviewer on the running session's provider through
  `subagent-matrix` at medium effort: the cheap tier during implementation, and the standard tier
  for the final review of the whole pull request once its implementation is complete, such as the
  review before its merge. Pass the running provider as a
  requirement in briefs to `council` and other independent review steps this pass starts.
  Use **Harness Compatibility** where it applies. One reviewer carries every round of a pass
  where the host can continue an agent, so it re-reads nothing it already holds; a later round starts a new one only where the
  host cannot continue it. A split or panel round 1, and the later rounds **After a split round
  1** sends to each continuing area reviewer, are the exception, and no reviewer starts
  subagents of its own. Do not edit the reviewed files while a round runs; a timeout, an error or
  no reply is not approval.
- **Split round 1 by area** when the delta spans several areas, such as packages, services or apps,
  and is too large for one careful read: up to five reviewers, one per area group, each briefed with
  its group's paths and the whole diff as context, so a finding that crosses groups is still seen.
  Merge their findings into one ledger before answering.
- **Panel round 1 for risky deltas:** when the delta touches security, permissions, auth, data loss
  or concurrency, round 1 goes to `council` in **Ask** mode with the round's brief, in place of the
  single reviewer, and its findings become the ledger. When round 1 is also split, the risky area
  group goes to `council` and the other groups share the remaining two of the five reviewers.
  **Workflow**'s **Diff Review** is a separate check that neither replaces the panel nor is
  replaced by it: it runs beside round 1, whoever reads that round, on a line-pattern match.
- **After a split round 1**, a later round goes only to each reviewer with a blocker or should
  still open and to each whose area the fixes changed beyond style or changed governing
  requirements affect; one that approved an area nothing since touched reads nothing again. After
  a panel round 1, later rounds go to one reviewer carrying the panel's open findings.
- **Protocol and brief:** the reviewer reads [the reviewer protocol](references/reviewer-protocol.md)
  whole as its protocol: the checks the final gate makes on code, by reference to their owners'
  rubrics, the severity scale and the reply shape. Send it [the reviewer
  brief](references/reviewer-brief.md) with every field filled with the round's facts and nothing
  else, as `subagent-matrix`'s **Dispatch** says of a role's brief. Fill its reuse field with the
  receipts `code-simplify`'s **Before Choosing A Design** check left, or `none written`; the
  reviewer makes its own search either way. When the change adds another way to do an existing
  operation or introduces a shared utility, check the reply's `Reuse search` against the base and
  head as the protocol's **Reuse and placement** requires before closing the round, ask the same
  reviewer for any missing evidence before advancing, and keep the completed reply for final
  acceptance. Refresh the brief and diff command when the review scope
  changes.
- **Answer each finding** after checking it and its severity against the code yourself. Apply
  the target contract to the remedy. Reject a compatibility proposal that keeps an obsolete owned
  shape in runtime readers, writers, defaults, or tests. Fix the owning writer and its consumers,
  migrate retained data through the owning versioned revision, and verify the target contract.
  Supported omissions in a third-party response still belong at its adapter:
  - agree: make the smallest fix, preferring to delete or narrow code over a new lock, cache, helper
    or option. Add a focused test that fails without the fix when the repository has a test setup,
    governing requirements permit it, and the intent needs it; it runs with the suites on the
    accepted head, never between rounds or gates. Otherwise use permitted verification;
  - disagree: say why, with evidence such as a file and line, a test or output; the finding stays
    open until the reviewer marks it resolved or a ruling below settles it, so a reply never ends
    the loop;
  - nit: fix it yourself when it is a one-line change in a line the change already touches,
    otherwise decline it in one line; a nit is never dispatched to a worker;
  - outside the change: fix every bug as `scope-of-change`'s **Scope Follows The Defect, Not The Request**
    requires. Use its size budget and `defer-scope` for cleanup.
- **Next round** only while budget remains and a blocker or should is open, or the code, guidance
  behavior, or governing requirements changed since the last approval, a style fix as
  `acceptance-gate`'s **Bounds** defines one changing none of them. Resolve **Range** again
  when requirements change. Run the fast checks covering the fix and `git diff --shortstat <base>`
  first; if an addition belongs to the pull request under the GitHub rule's **Branches and Pull
  Requests**, refresh the intent before judging growth. Cut growth beyond the refreshed intent and
  honor the user's explicit scope limits. Never agree just to end the loop.
- **Stop** when the reviewer approves the current diff with no blocker or should open and no concern
  of your own. Check that the governing requirements still match the brief before using the verdict,
  including on a nit-only round. A spent budget is not approval.
- **A finding still disputed after two replies** goes to the user when it is the user's decision,
  a product, scope, security, disclosure or authorization choice, with both sides in two or three
  lines each. Any other goes to `council` in **Ask** mode for a ruling, with the finding, the
  reviewer's case and yours with their evidence, and the code it concerns; its ruling settles it:
  fix it, or record it declined with the ruling. A spent budget with a blocker or should still open
  goes to `council` in **Ask** mode, which decides between a simpler approach, reverting the
  change and accepting it with the remaining findings recorded, within the limit its **Ask** sets
  on what a ruling accepts.

## Combined Review

Pull requests reviewed one at a time can each be right and still be wrong together. One reviewer
reads the whole set for flaws only the combination has; it does not repeat each pull request's own
review.

- **Set and timing:** the set is the open pull requests of the task or run in hand whose changes
  meet. Its source pull requests are in it together: in one repository or several, stacked or
  independent, one whose merge is withheld or held included. An agent-configuration pull request
  is in it only when its guidance depends on or describes behavior another pull request in the set
  changes; one whose guidance holds on the default branch as it stands is outside the set, and its
  review and merge wait on no other pull request. The session's side pull request is outside its
  task pull request's set: it is based on that branch, and once the task merges its retarget
  brings that base in and reruns its gates. The round runs once before any of the set merges,
  after each pull request's own review has accepted a head. A caller that expressly delegates
  individual review to the immutable merged range supplies the heads its final acceptance accepted
  under the current governing requirements. A pull request
  whose own review ends with its change reverted or the pull request closed, under the ruling the
  round limit calls for, leaves the set, and the round runs over the rest. A set of one does not run.
- **Reviewer:** one per round, however many pull requests the set holds, resolved and launched as
  **Review Loop**'s **Reviewer** bullet says, read-only and starting no subagents. It reads the
  reviewer protocol's **Combined Review** section; send the **Combined review** form of [the
  reviewer brief](references/reviewer-brief.md) with each pull request's checkout, base, accepted
  head, intent statement, governing requirements and description.
  Resolve each head's target contracts as **Resolve the range** says before dispatch. Give the
  reviewer the owning writers, affected consumers, retained-data revisions and supported provider
  omissions, reusing evidence only when it still matches that head and its governing requirements.
  The reviewer reads every complete merge-base diff together. A stacked pull request's diff is its
  own patch against the branch it builds on.
- **What it looks for:** the flaws of the combination the reviewer protocol's **Combined Review**
  lists.
- **Findings:** check each against the code as **Answer each finding** says. A confirmed finding
  goes to the pull request that owns the fix, or to both when both must change. It is repaired
  there and reviewed as that pull request's new delta under **Workflow**, and it counts within that
  change's limit of 3 review rounds, as `acceptance-gate`'s **Bounds** counts them. A finding that
  spans repositories is reported in user chat; each fix's commits, description and threads speak
  only of their own repository, under the GitHub rule's independent publishing context.
- **A later round** runs when a head or the governing requirements for the combination change.
  The reviewer reads the changes and the affected scope, with the other heads as context and a
  pull request merged since at its merged commit. A rewrite with the same tree and requirements
  keeps the verdict.
- **Verdict:** one per head. With `session-ledger`, add to each head's `review` entry the heads and
  governing sources it was read with and `accepted` or the findings still open. A head this round
  has not accepted is returned as held and is not a head to merge.

## Harness Compatibility

- **T3 Code:** call `orchestrator_capabilities` once to resolve a model for the reviewer selection
  above. Start round 1 with a new `delegate_task` (`role: "review"`). Send each later
  round to the thread of each reviewer it goes to; start a new `delegate_task` only when that
  thread cannot be continued.

## Output

```markdown
**Review pass:** <accepted head> · <full | delta `<reviewed head>..<head>` | empty> · recorded <whole | delta>

- **Local passes:** <Python rule findings fixed · code-simplify result · test sweep result, each or not run>
- **Review loop:** <n> round(s) with <model> — <approved | waiting on the user for <ids> | review only> · panel <round 1 | ruled on <ids> | not used> · diff <shortstat before> → <shortstat after>
- **Fixed:** <one line per fix, marking those review surfaced rather than the task required, or none>
- **Threads:** <disposition per thread, or none>
- **Checks:** <passed | exclusions with evidence and CI baseline-failure dispositions>
- **Security:** <security-audit result | no pattern matched>
- **Acceptance:** <accept | flag and what it named>
- **Combined review:** <heads read · accepted, or findings by pull request | not run: one pull request in the set>
- **Deferred:** <record link: what it covers, or none>
- **Holds:** <the gate that holds, or none>
```

When open recorded work holds the pass before any review, it returns this instead, claiming no
accepted head and recording no review:

```markdown
**Review pass:** not started · open recorded work on <target>

- **Required work:** <one line per ledger entry: its id, the work, its next action>
```
