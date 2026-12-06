---
name: doctor-protocol
description: The audit-and-fix procedure every doctor skill runs, and how to add a new doctor. Read when a doctor runs or is being created; never run on its own.
short_description: 'The audit-and-fix procedure doctor skills share.'
user-invocable: false
---

# Doctor Protocol

A doctor audits one class of repository hygiene and fixes what it finds. Its `SKILL.md` is the
rubric; this file is the run, carried out inside `execute-task`.

## 1. Scope and pre-pass

- Audit the scope the user named, otherwise the whole repository. A scope bounds what is audited,
  not what is read: trace each item across boundaries far enough for evidence, without auditing
  what you pass.
- Discover the repository's languages, tools and runners; assume none. Skip findings a declined
  `defer-scope` record covers unless it has reopened. Run the CI checks and test suites once on the
  base so earlier failures are known.
- Run the doctor's mechanical commands read-only. A hit is a candidate a reviewer confirms or
  rejects with a reason, never a finding. Use the tools the repository configures; never install,
  add or configure one unasked. A missing tool's lens falls back to reading.
- Take the doctor's measures, or record why one can't be taken. Never infer an invariant from one
  observation (a passing run, a fixture, a conforming file); enumerate the items.

## 2. Audit

- Up to about ten files or 2,000 lines: one read-only reviewer applies every lens. Otherwise
  partition by area at about 5,000 lines or 60 files, every in-scope path in exactly one partition
  and exclusions listed with a reason; one read-only reviewer per partition, at most six at a time,
  then one fresh cross-cutting reviewer for the whole-repository lenses.
- Each reviewer gets the whole rubric, reads every file in its partition whole, and reports every
  lens check's result, empty included; an unreported check wasn't run. A path no one read is
  reported unread, never clean.
- A finding carries location, lens, quoted evidence, specific fix, severity (defect, vulnerability,
  cleanup) and proving check. The reviewer confirms each quote at the audited head; drop and count
  findings whose evidence the file doesn't hold.

## 3. Decide

- A confirmed defect or vulnerability met anywhere in the run is fixed in this run at its owner,
  never reported, deferred or handed to another doctor instead. Only cleanup can be left out.
- The doctor's boundary limits what may change, not what may be read. Cleanup outside it is named
  in the report with its doctor (`get-doctors`).
- The run decides every call its findings raise — removing a feature, a product or scope choice,
  rewording correct text; one it can't settle goes to `council`.
  Security, disclosure and authorization choices (who may see a record) are the user's, asked
  together; only dependent entries wait. Fixing a vulnerability so the product enforces access it
  already intends is not such a choice.
- Record each finding's disposition (fixed, retained, deferred, declined) and reason in
  `session-ledger`'s `decisions`.
- Where a shape a rule prescribes is judged worse than a departure, the code keeps the rule's form
  and the rule change goes on the session's side pull request.

## 4. Fix

- All entries land on the run's one draft pull request, in commits by area. Cross-area changes
  (rename, shared module, lockfile, generated output, migration) go first, alone. No two workers
  edit one file — a defect outside a worker's files is handed up — and no shared resource
  (database, port, running stack) serves two at once.
- Pair each fix with a guard where the repository keeps structural tests or lint config: a failing
  test, a lint rule or a corrected generator template, asserting the convention, never the absence
  of a retired implementation.
- Settle a decision met while fixing as above; never silently narrow a correction.

## 5. Verify and review

- On the final head run the CI-matched checks and every repository-native check that applies
  (format, static analysis, tests, builds, codegen, contracts); invent no missing category.
- Retake the measures and rerun the pre-pass: a remaining candidate without a recorded `retained`
  disposition is a missed fix.
- Run `review-pass` with the rubric and recorded dispositions; its reviewer checks each landed
  and tries to disprove them.
- Record leftover cleanup and user-declined findings with `defer-scope`.
- Never merge or auto-merge a doctor pull request, whatever standing permission exists, until the
  user names it: the merge is where they read the run's decisions.

## Report

Scope and unread paths; measures before and after; findings per lens and disposition; decisions;
retained items; deferrals; checks; pull requests; the doctor's additions.

## New Doctors

- Only when the user asks, through `edit-skill`, named `<domain>-doctor`, for a class that recurs.
  A class an existing doctor covers becomes a lens there; one a linter or test enforces gets none.
- Its `SKILL.md` is a rubric: scope (inventory, exclusions, pre-pass commands, measures); lenses,
  each with the defect shape, evidence, remedy, checks finding every instance, what is left alone
  and whether it needs the whole repository; reviewer focus; boundary; report additions.
- Keep it generic: no repository's paths or commands; repository skills named by role. The
  description's first sentence is its summary.
- Test it with `test-skill`'s scenarios: one target per lens with one planted violation and a clean
  control holding a near miss, expectations sealed from readers. Fix misses in the lens, not the
  brief.
