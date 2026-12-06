---
name: acceptance-gate
description: Independent read-only verdict on a pull request's complete diff before merge, run once per pull request; also for a triage or deferral decision, a list of borderline incidental items, and base incorporation; per plan step only for a finished step that later steps build on. Never run per fix, apart from one fresh gate over the repairs of, and answers to, a verdict's defect flags; a style fix closes with the author's re-read and checks, and evidence a gate asked for goes back to the same run.
short_description: 'Have an independent reviewer decide whether a proposed change fits the task and the repository.'
---

# Acceptance Gate

Put a decision the author cannot judge about its own work to a subagent that reads the product's
state and the change's intent, applies the repository's rubric, and answers one question. It runs
once over a pull request's complete diff, before its merge, and otherwise only for the questions
below that a caller cannot settle alone. A plan step or worker task is gated only when later steps
build on it; every other step, and every fix to a review finding, gets its author's own checks,
while a gate's flag closes only as **Bounds** says. `references/rubric.md` holds what it judges by;
this file holds how it is run.

## Dependencies
- `subagent-matrix`
- `list-prs`
- `code-simplify`
- `security-audit`
- `pre-production`
- `scope-of-change`
- `engineering-conventions`
- `test-fixture`
- `run-site`
- `council`
- `skill-pass`
- `test-skill`
- `session-ledger`

## The Intent Statement

The caller produces the statement once per change, updates it when accepted requirements or the
user's scope change, and passes it to every gate. The gate judges within the scope the user set,
as the statement records it: work the user cut is reported as out of scope, never flagged as work
the change owes; a defect the change itself introduces is never outside it. A
caller without one supplies the requirements and history so the gate can derive it. A removed shape
is a finding throughout the change, including corrections and base reconciliation. Pure additions
and bug fixes still have requirements for the gate to evaluate. Where no change is in flight, say so
and judge the item on product state and the rubric.

When work changes an owned boundary, the statement quotes the applicable target-contract instruction,
names the one canonical representation, and identifies every retained or candidate representation of
that boundary. The gate requires that evidence before it can accept the change. Always flag support
for an obsolete owned contract, including a second consumer layout, branch, probe, fallback, or
compatibility helper. Apply this across runtime code, configuration, tooling, CI, data handling,
documentation, and instructions. Require the change to remove obsolete paths, update owned
consumers, migrate retained data, and handle cutover sequencing in the release procedure wherever
those steps apply.

Independently verify any claimed outside consumer or version constraint under `pre-production`'s
**Product State**, even when the brief treats it as settled. Flag an opt-in or compatibility path
whose only purpose is to preserve the old contract for assumed consumers or earlier releases.

The owned-boundary receipt distinguishes the actor or execution owner from its destination and
names the permitted resources and prohibited placements, disclosures or writes. Trace the actual
selectors, configuration and lifecycle to the resolved identities and scopes, with evidence that
they match the accepted contract and one counterexample the implementation must reject. For a
runtime connection, follow each affected process's actual client construction, endpoint and
transport through startup to the observed connection; a credential or another component's listener
establishes capability, not that process's route. A name,
alias, package move, permission grant or test fixture repeating the implementation's assumption
does not prove ownership or isolation. Missing evidence holds a clean verdict; it does not turn
the implementation into the specification.

Apply `pre-production`'s **Target Contract** to the resolved values themselves. Flag fabricated
ownership or scope even when callers agree, tests pass, or an older path already used it.
Trace affected reads and writes to the boundary that enforces their scope. At each distinct
boundary, verify that the eligible scope can act and that missing required scope and unrelated
scope cannot access or change the scoped data. Cite the evidence in the verdict.

For every changed or newly resolved dependency, provider, generated contract, shared package, or
other boundary owner, complete the dependency-authority receipt in `references/rubric.md` before a
clean verdict. First reconcile a mismatch between the declared and loaded source: a workflow, cache,
checkout, or resolver that loads another branch is a dependency-routing defect, not evidence that a
consumer must migrate.

An unmerged pull request, proposed branch, or future release is candidate evidence only. It cannot
establish a target contract, satisfy a required repair on another target, or be assumed to merge
unless the user explicitly makes it a dependency.

Once the resolved sources agree, compare consumer migration with changing the owner before accepting
either. Broadening an owner, adapter, generic bound, schema, or validation solely so an owned
consumer's previous input still passes is compatibility even when it adds no branch or fallback.
Flag it unless the evidence establishes that broader input belongs to the owner's independent
target contract. Matching runtime behavior does not establish that a consumer satisfies a type,
API, or generated-contract constraint. The remedy corrects dependency selection or, when the
resolved target contract is current, updates every owned consumer and removes its obsolete
representation.

`references/rubric.md` states what the statement names and how its inputs are reconciled. Read product
state from the target repository's project guidance; never import another repository's assumptions.

## The Gate Subagent

Before dispatch, the caller reconciles the ongoing task through `list-prs` or reuses its still-current
verified result. The affected-repository map includes the current heads and relevant code of
applicable task pull requests, not only default-branch or local checkout comparisons. The gate
checks analogous implementations and the evidence for retained differences; missing applicable
pull-request context is a flag to obtain that context, not permission to assume consistency.

The gate is read-only and distinct from the author. If its reader cannot launch, apply
`subagent-matrix`'s launch fallback. Invoke `subagent-matrix` at the capability level
**Questions** gives the gate's question. Dispatch the gate with that exact model, and retain its `subagent-matrix` **Output** dispatch
line in the gate record. Its reader freshness follows `subagent-matrix`'s **Dispatch**. Its
prompt carries five things and nothing else; what it reads from the tree itself, the paragraphs
after them say:

1. the intent statement, quoting the user's request in their words and carrying every decision the
   task has recorded that the item's subject touches, with the user's words, so earlier settled
   behavior is not judged as new and scope is judged against what the user asked. Include
   explicit requirements and later corrections for any skill or rule the diff touches;
2. the originating diff, with its deletions first; for a Proposal before implementation when no
   change is in flight, explicitly declare that no implementation diff exists and name the current
   source snapshot instead; every Diff, Final acceptance and Base incorporation still requires its
   actual immutable diff;
3. the item under judgment — an issue or finding, a proposal, a diff, an incoming base diff, or a
   record; a diff that adds or changes tests carries the cost evidence from its verification run
   under `test-fixture`'s existing-reporting procedure, including any unmeasured attribution, and
   every diff carries the warnings and deprecation messages its verification runs printed, or an
   explicit empty result. A diff that adds code carries the reuse receipts `code-simplify`'s
   **Before Choosing A Design** check left and the results of a search made with a shell at the
   judged head: for each addition, the terms searched and the candidates found, with a source
   excerpt for each candidate and callee the gate needs to verify its effect. A gate that follows
   a review loop carries that loop's reviewer's search; any other carries the caller's own. A
   citation without its source content, or an addition with no search result, is missing
   evidence. For a skill or rule change, include the frozen base and resulting
   package contents and the real case it governs, when supplied;
4. the affected-repository map required by `code-simplify`'s **Trace Changed Flows**. For each
   changed file group, resolve its project guidance, scoped repository rules and installed shared
   rules by path. Include the governing user and repository requirements for the complete change.
   Supply the complete text and scope of each source inline or in a named file. In a
   repository the owner does not own, as `engineering-conventions`' **Whose Standards Apply** defines it, the
   brief says so: the gate judges the change against the request, its defects and that repository's
   own guidance and conventions, and a shared rule's standard is no flag there.
   **The pre-gate check runs before every gate.** When the Python rules apply, the caller runs
   `scripts/python_rule_findings.py` with the project's Python interpreter on the in-scope Python
   files before dispatch, fixes each finding, each paragraph candidate `engineering-conventions`' **Code
   Layout** makes a boundary, and each standard citation candidate the shared Python formatting
   rule's comment bullets rule out, in the lines the change writes or edits, then runs it again. Supply the
   file list and every finding that run prints, including an explicit empty result. The reader
   verifies each reported shape against the source and rule;
5. exactly one question from the list below.

**The gate judges with its dependencies' criteria.** Apply `scope-of-change` to the scope decision,
`test-fixture` to test costs and existing reporting evidence, and `run-site`'s **Scenarios** to
changes that add or alter product states. Apply `security-audit`'s review in process, as an
invocation that cannot launch agents, with no delegated agents; take its exploitable findings into
the verdict. Where the item carries that skill's result for the same range, read the result
against the diff in place of that pass.

**The gate has no shell, so every diff and every piece of history reaches it as content, never as a
reference.** The caller pastes the originating diff and a diff item into the prompt, or writes each
to a file the prompt names, with deletions intact; a commit range, a branch name, or a `git` command
leaves the gate judging a working tree that other edits may have moved, or nothing at all. A triage
or admission whose ground is that the work sits outside the change or past the size budget carries
the pull request's complete file list against its merge base, each file marked added, modified or
renamed, and the diff of the files the item concerns. A prompt never asks the gate to run Git or to
settle a question only history answers; the caller supplies that history.

**A diff review judges the code as it stands, not only the lines that changed.** Read every module
the diff adds, moves or rewrites whole; moved and renamed code is judged as if it were new. A diff
that changes a skill or rule is judged as the package it results in: every file of each skill and
rule it touches is read whole at the head, for the checks `skill-pass`'s **Reviewer Brief**
assigns the acceptance gate and no other reader's. Where the item
carries a real case the guidance governs, the gate walks the resulting text through it and flags
the step a reader would take wrongly. Apply the rubric's **Guidance Intent** check. Record
the evidence for a clean result under `Also read`. Before
the design comparison, answer the plain question: would an experienced reviewer reading the change —
its code, configuration and prose, and the verification output supplied — call any of it slop, or
say it does not make sense? Each reason they would give is a flag with its remedy, whether or not a
narrower rule below names it: layers that each add one tweak, wrappers that only forward or fix a
value, one-symbol fragments, a file for a slice of a concern another module owns, one thing
implemented twice, comments narrating code, confusing or near-duplicate names, dead or speculative
code, hand-written configuration or styling where an owner exists, a setting left in the form its
library warns against, a shortcut a comment or report admits, a result its reader would question.
The list illustrates the question and never bounds it. A rubric exemption that would excuse such a
shape is named in the flag. A remedy that sends the author to an existing piece judges that piece the same way first: a wrapper or
a duplicate is not an owner. An increment fixing an earlier flag is judged as the **Diff** question
says for repairs, its own lines read the same way, never only against that flag.

Before the design comparison, apply the global rule **Apply governing requirements before
delegation and approval**. Verify that the supplied sources cover the affected scope of the
question and cite the controlling requirement and decisive file or behavior for each violation. Check preambles, imports, declarations and executable bodies in the
scope above. For Python, check the opening statement and each data-holding declaration's bases
and decorators against the language rules before judging its placement. Flag each violation by
line and rule even when a narrower check passes. Formatting, type and CI checks prove only the
rules they enforce.

**Then make the design comparison.** Inventory the responsibilities and decisions the diff moves,
duplicates, specializes, removes or introduces, reading both sides independently of the caller's
rationale. Follow each prior selected or computed answer to every resulting use, counting independent
selections, copies and repeated work even inside one file; a canonical file is not proof of canonical
decision ownership. Apply the rubric's **Independent Judgment** comparison to those owners and
consumers, including for prose and configuration. Complete the comparisons despite earlier flags,
and name the exact missing input and investigation for any remaining choice. Return the comparisons
and deciding evidence in the existing verdict fields; a checklist or stage inventory alone is
incomplete.

**Make the simpler candidate concrete.** For each thing the diff adds, check its reuse receipt
against the supplied search results and candidate sources, and read the tree with the gate's own
tools for an analogous implementation those results miss; the results say where to start, never
where to stop. Flag a duplicate of an existing owner, new code where an owner needed one more
condition or parameter, and a parameter, option or branch for a condition nothing uses, each at
the severity `code-simplify`'s rubric gives it. Where the change wrote that check's three fields,
verify each against the sources. Name the searches and candidates read in `Also read`. For other
suspect shapes, apply the rubric's removal test. Missing validation evidence
is a separate flag, never a reason to leave the design judgment unfinished.
When shared code singles out a named provider, mode, or reported case, trace the condition to its
existing decision owner. Flag a special case unless the underlying contract requires it and the
branch is owned where that contract is defined. Passing the reported example is not evidence that
the branch belongs in shared code.
For added files, check and cite the placement evidence under the rubric's **Reuse And Removal**.
For callables the diff adds or changes to return fixed values, apply **No forwarding layers**.

**Trace changed state-like values during the design comparison.** Apply the rubric's **State
Meaning** criteria to their writers, transformations and consumers, including values whose names did
not change. Include the authority, lifetime and purpose evidence in `Also read`, and semantic
collisions in the flag bullets; missing evidence prevents a clean verdict.

**Then run the five greps** the `code-simplify` rubric's **Five Greps** defines over the diff's
added lines, and list every hit as a flag ahead of all others, with the remedy that section names.
Each hit is a `defect` flag here, whatever severity that pass gives it, because its remedy moves a
value, a handler or a declaration rather than only the form of lines. A verdict with none says
`no hit for any of the five greps` in those words.

**Then it lists every guard, refusal, validation, or branch the diff adds with the writers of the
value it tests and of what its path reads next**, by path and function, and flags each one the
rubric's diff test flags. For an owned boundary, it also names every representation each path reads
or writes and flags a second representation, including one hidden behind a helper. Trace the
actual producers and consumers from the supplied code. In `Writers read`, name the inputs each
consumer accepts and how it excludes each obsolete representation. Flag missing paths or evidence.
Distinct meanings carried by the canonical representation still receive the ordinary guard checks.
A verdict with no added guard says `no guard added` in those words.

**Then it lists every product choice the diff makes**, as `scope-of-change`'s **Product Choices** defines one — a change to
what a feature does or shows, a remedy whose visible effect is large, such as a layout, control or
flow changing across many pages, a change carried past the surface the user named — each with the
user's words in the intent statement that settle it. Small presentation decisions on the surface in
hand are not listed; neither is a game's design, which the global rules' game-design bullet makes
the agent's decision and never a question for the user, a new control or room included; nor is local
test tooling or the records it seeds, which `run-site`'s **Local Stacks And Development Data** leaves to the
agent. A product choice with no such words is a flag whose remedy is putting the choice to the
user before the code stands, whatever the change calls itself, a fix included. An earlier
acceptance, a plan record without the user's words, or a brief calling the choice decided is not
those words. A verdict with none says `no product choice added` in those words.

**Then it lists every workaround the diff makes**: a remedy that makes the reported symptom go away
while its cause stays, such as hiding or folding away what no longer fits instead of giving it
room, moving a failing path behind a control, a flag, a fallback or a retry, catching and ignoring
an error, special-casing the one reported value, or loosening a check until it passes. Each is a
flag whose remedy is fixing the cause, whatever the change calls itself and however small. A
workaround stands only if the user explicitly requested it in the intent statement and it complies
with the target contract. Always flag obsolete owned compatibility, even when a user requests it.
For a repair, inspect the governing code or schema even if the diff leaves it untouched. State
what caused the problem and where the repaired design now enforces the intended behavior. Check
the affected paths identified under `scope-of-change`'s **Scope Follows The Defect, Not The Request**.
Read related paths outside the diff to verify coverage and flag any that still exhibit the same
defect. For a rename prompted by a confusing name, verify the coverage required by
`engineering-conventions`' **Naming**, including other operations that use the same misleading
term for the same concept. Flag a consumer-side fix when an owned design still admits the invalid
state or forces the special case.
Passing checks verify the behavior they exercise and do not establish that the design was fixed.
Flag unsupported paths that exist only to bridge an owned cutover under `pre-production`'s **Product State**.
Trace the case to a real writer and the target contract before treating a rollout sequence or
synthetic migration fixture as proof that runtime code needs it.
A verdict with none says `no workaround added` in those words.

For a diff question, also apply the `code-simplify` rubric’s **Trace Changed Flows** to the supplied
implementations, consumers, and affected-repository map. A diff alone that cannot establish that
receipt needs those contents from the caller before a clean verdict; a prose-only change names no
executable flow but still receives a map of affected guidance owners. Flag a missing, unsupported,
or incomplete map rather than treating the reviewed checkout as the complete system. Report its
findings in the verdict and summarize clean flow evidence under `Also read`.

It returns the verdict its question defines, shaped as `references/rubric.md` — What A Verdict Names
requires.

An invocation that names several frozen diffs, each with its exact head and intent, may get one
fresh gate that inspects them together and returns a distinct verdict for each head. Its prompt
names every head and intent, and its evidence retains the per-head disposition. Retain an earlier
per-head acceptance only while that head, its inputs, and its affected-repository map remain exact;
rerun the changed head and its dependent gates without invalidating unrelated heads. A repair
question keeps its own scope. A shared question never lets an author judge their own work or
collapse distinct verdicts.

## Questions

Exactly one per gate, each decided by the tests in `references/rubric.md`, with nothing appended.
Whether an item is the change's doing or predates it is never asked to soften a defect; it bears
only on scope, as **The Intent Statement** says. Whether the pull request wrote the code a cleanup
finding sits in does decide the finding, as the rubric's defer test says, and is read from the file
list and diff the item carries. Every question runs at `subagent-matrix`'s standard tier and default effort.
A caller names the question:

- **Triage — what should happen to this?** An issue, a finding or a proposed record, or a list of
  them in one call; the answer is one of fix, close, defer
  or do for each.
- **Admission — may this work be deferred?** The triage question asked of a proposed record.
- **Proposal — should this be written?**
- **Diff — should this stand?** A finished plan step or worker task that later steps build on, a
  correction after base incorporation, or the repairs of and answers to a verdict's flags, read with
  the whole branch diff as its originating diff. For repairs, the gate judges only the repair's
  changed lines and the flags they answer, consulting the rest of the branch diff for what those
  lines touch and never raising a flag on a defect the repair did not cause, apart from an
  exploitable vulnerability, which the rubric's **Exploitable Findings** keeps open; one it causes
  elsewhere is anchored on the repair's line. The whole change is judged once, by final acceptance.
- **Base incorporation — what did the base bring in that the change must refactor?** The procedure
  below.
- **Final acceptance — may this merge?** The complete pull-request diff, read once after review is
  clean and before any check gate. A calling workflow that states the size past which it reads a
  diff in slices puts that diff slice by slice instead, one gate per slice, and then puts the
  seams between slices to one more gate. The diff is accepted when every slice and the seams are;
  each line is still read once.

### Base incorporation

Run after an incorporation of the base this session performed in which Git reported a conflict,
or whose incoming diff touches a file, a shared contract or agent guidance the change also touches
or depends on. A clean incorporation disjoint from the change takes no gate of its own: the caller
records both file lists and the comparison that showed them disjoint, and final acceptance reads
the resulting head. The base advancing remotely without being incorporated does not trigger the check, and
neither does an incorporation another session performed and pushed: that branch has changed hands
under the GitHub rules on branch ownership, and its resolved result is theirs to gate.

1. Record the previous merge-base commit before incorporation and the incorporated base commit.
   Supply both, the originating change with its intent history, and the resolved result. If the
   previous base was not recorded, reconstruct it from commit parents or reflog; do not substitute
   the current merge base and silently review an empty range.
2. Give an independent read-only gate the intent statement, originating diff, and an item containing
   the previous-to-incorporated-base diff plus the resolved tree and correction diff. Inspect cleanly
   merged code and relevant surrounding implementations as well as conflict resolutions. Exclude
   landed immutable migration revisions; their repository-owned migration procedure still applies.
3. The verdict takes the shape the rubric's base-incorporation test requires.
4. Refactor flagged code, whether incoming or an older gap the verdict found in surrounding code,
   through the proposal and diff questions within **Bounds**. Obtain a completed independent verdict covering the resolved result and any corrections before
   declaring reconciliation complete. Record the compared commits and reviewed result with that
   verdict. A missing review or unresolved flag is not acceptance; mergeability and tests are separate
   evidence, and acceptance grants no pull-request merge authorization.

## Bounds

The gate is never advisory; the rubric says what each disposition binds the caller to.

A flag blocks the flagged proposal or diff, not an ordinary repair the task already authorizes.
Before admitting a flag, check it against the task's recorded decisions and the commit that
introduced the behavior it names, and a defect flag on a state against the real writer path the
rubric's **What A Verdict Names** requires; one no real writer reaches is answered with that
evidence, never repaired. A flag that reopens a behavior choice the user's recorded words or
an earlier acceptance settled, or that asks for work outside the scope the user set, is answered as
settled or out of scope with that evidence; it is never repaired and never put to the user as a
question. Only the user's words settle a product choice: one an earlier acceptance or an
agent-written record holds without them is still open, and goes to the user. A confirmed defect or a
security vulnerability is never settled this way, whatever an earlier acceptance said: it is
repaired as below. Read every other objection and remedy against the intent and standing guidance
and make the smallest coherent repair using the existing owner or mechanism.

**No flag is closed by the run that raised it or the agent that answered it.** The agent that made a
repair re-reads the changed lines against the flag's objection and remedy and runs the fast checks
covering that code. Then the repairs of every flag one verdict raised, and each settled,
out-of-scope or council-dropped answer with its evidence, go together to one fresh gate under the
Diff question, following `subagent-matrix`'s **Dispatch**; it answers each flag separately, and only
its acceptance closes a flag. That gate is one of the change's re-reviews under the limit of 3
review rounds per change, and one of the repair rounds below for each flag it reads a repair of. The
exceptions are the style and evidence-gap paragraphs below, a `council` ruling once 3 review rounds
have failed the change, a proposal whose calling workflow states how its repairs are judged, and a
gate whose calling workflow states its own re-gate bound.

**A style fix never reopens a review or a gate.** The author fixes a style flag, or a check or scan
finding that meets the definition below, in its own commit holding only those changes, re-reads
those lines and runs their covering fast checks, which closes it: no fresh gate, re-check of those
lines, review round or `council` follows.

- **Each flag carries its severity, `defect` or `style`.** A style flag concerns only the form of
  lines whose behavior, structure and contract stand: a docstring's or comment's length or wording
  that misstates nothing, a missing blank line, a name's length, imports sorted where their order
  has no effect, lines rewrapped. Everything else is a defect, however small its fix: an unused
  import removed, other statements reordered, and any rewording of an instruction a reader follows,
  such as guidance or a prompt.
- **The accepted head.** The commit's head becomes the accepted head when the head before it was
  accepted or style flags were that verdict's only flags, recorded as a `session-ledger` `review`
  entry for the new head with the verdict's scope; otherwise the verdict's open defect flags still
  go to their one fresh gate, whose acceptance gives the accepted head. A style finding a check,
  scan or review round raises on a head no gate has judged closes with its fix, and acceptance stays
  with the review or gate in progress.
- **A commit someone else pushed** keeps the verdict as a style fix only once the agent applying
  this has read its whole diff against the definition above and run the fast checks covering it.
- **A commit holding anything else** reopens review as any fix does, its style lines included.

**A gap in the evidence a gate was given is not a failed round.** A gate whose verdict waits only
on evidence it names, such as a source excerpt or a run's output, receives that evidence in the same
run and finishes its verdict, and that verdict is the round's. Only evidence travels this way: a
change to the diff, or to any text the gate judges, goes to a fresh gate, and no gate judges wording
it proposed itself.

**Repair rounds are counted per objection and per change, in every review loop.**

- **Per change:** a change is one plan step, worker task or finding fix, and it gets at most 3
  rounds across every kind of check, such as a review, a gate, a smoke test or CI: the first and 2
  after repairs. A round fails a change only when it raised a finding or flag on that change's
  lines. A round a broken runner, fixture or provider cut short before judging the change is not
  counted, and neither are a style flag and an evidence gap, as the paragraphs above say. A
  guidance skill test counts none of these 3: its one round is advisory, as `test-skill` says, and
  a guidance pull request's own gates keep the two-gate bound its delivery route sets.
- **At the limit:** once 3 rounds have failed a change, whatever each raised, `council` in **Ask**
  mode decides between a simpler approach, reverting the change and accepting it with the remaining
  findings recorded, within the limit `council`'s **Ask** sets on what a ruling accepts. That
  decision replaces another repair, and an acceptance with recorded findings it makes is the one
  exception to the rules below on flagged diffs.
- **Per flag:** while the change is under that limit, a flag gets at most two repair rounds of its
  own, and one a fresh gate raises for the first time starts at zero. A flag the gate still raises
  after its own second repair, with the change still under the limit, goes to `council` in **Ask**
  mode with the open flag, each remedy tried and its evidence, and the gate's proposed remedy. Its
  ruling decides the remedy, which is applied and checked as any repair is, and the caller's result
  names the flag and the ruling. The verdict's other flags go on to their fresh gate meanwhile.
- A flag the council returns as the user's choice goes to the user, as a report of those facts with
  a recommended next step, never as a choice about whether to fix it or leave it in place.

Never rerun an unchanged item hoping for acceptance, argue it through the same gate, rename it to
reset its history, or keep flagged code because the caller can authorize its merge. Carry unresolved
objections and previous remedies into the next review; a remedy that reverses one given earlier
names it and the evidence it was wrong. If evidence refutes an objection, put the
objection, that evidence and the code it concerns to `council` in **Ask** mode for a ruling: a
unanimous `drop` is the evidence a fresh gate closes the flag on, and anything else keeps it open
for repair. The caller cannot dismiss it unilaterally.

When the intent statement already schedules a flag's remedy as named work with its owner, such as
a consumer's migration on its own pull request, the gate reports it as a hold on the merge that
work must precede, not a flag on the change, and it counts no repair round. The hold stays until that
work is accepted.

When no compliant repair is available, name the conflict and the smallest native repair examined.
Apply the rubric's triage and admission tests before reverting, recording, or re-scoping any work;
flag count alone satisfies none of them. A non-defect may be deferred only on those tests' evidence,
including when its simplest compliant repair still requires substantial irreducible complexity or
mechanisms its gain cannot carry. A confirmed defect remains owed under the fix test. A hypothetical
safeguard or compatibility concern is judged against the target repository's product state and
contract, not promoted to a defect merely because a reviewer flagged it. Deprecated usage and a
warning a run prints are never hypothetical: they are defects under `scope-of-change`, and the gate
flags each one it meets in the diff or in the verification output the caller supplies.

Escalate only a genuine unresolved product, scope, security, disclosure or authorization choice, stating the concrete
fork and why authorized remedies cannot settle it. Repair authority and merge authority are separate:
a source pull request awaiting merge permission continues through authorized repairs and reviews.
Keep unrelated authorized work moving while a real decision waits. No diff merges with a flag
still open.

## Reporting

Report every verdict with what it named, whether or not the item went on to land. A deferral's
admission verdict is written on its record, and a close's reason and reconsideration criterion on
the canceled record.

## Output

The gate returns this shape and nothing else; the caller repeats it in its own report:

```markdown
Gate: <question> — <item in one line>

Verdict: accept | flag | fix | close | defer | do

- <for a flag: `[defect]` or `[style]`, the quoted line or missing evidence, the shape it takes, the
  intent, rule or rubric item it violates, and the remedy the change itself would take; one bullet
  per flag>
- <for an acceptance: each addition whose kind matches a removed shape, the shape it takes, and why
  it is neither the removed shape nor a finding; one bullet per addition>
- <for a triage disposition: the test that decided it and the fact it rests on>

Greps: <the grep each hit flagged above came from, or `no hit for any of the five greps`>

Writers read: <each guard the diff adds with the writers it read, or `no guard added`; owned-boundary input evidence>

Product choices: <each product choice the diff makes with the user's words settling it, or `no product choice added`>

Workarounds: <each workaround the diff makes with the user's words asking for it, or `no workaround added`>

Also read: <the Independent Judgment comparison receipt, file groups and rules checked, plus additions of other kinds>
```
