# Side Work And The Size Budget

- Side work goes on the session's side pull request as `github.md` places it, and the task's pull
  request doesn't wait for it. Batch it: the side branch gets one `review-pass` and one suite run
  once the task's own work is done, never a review, gate or suite per side commit. A consumer that tests a package through a branch reference points at
  the side branch, which holds both changes.
- **Incidental cleanup** (duplication, dead code, a misplaced helper, a one-implementation
  abstraction, layout) fixes no defect and wasn't requested. It is done wherever the work met it,
  one hop from the requested change, measured against the user's scope and the change in flight,
  never a file count, unless a deferral ground holds. A file opened or edited only for an incidental fix sources no more incidental work,
  apart from check findings and defects.
- A skill folder (`SKILL.md`, references, scripts, templates) is one unit: a rule restated between
  its files is tidied whenever either is edited, keeping every criterion either copy carries.
- **Significant unrelated work is asked first**, through the question tool with its scope, a
  pre-existing defect outside the change included; a defect the change introduced or the request
  needs is fixed without asking. Significant is work as large as the change itself, a sweep across
  areas the task doesn't touch, a refactor of another system, or a toolchain, runtime or
  repository-wide dependency upgrade. Build it on the side pull request only on a yes; record a no
  or no answer with `defer-scope`. Upgrade dependencies only when the task or a failing check needs
  it, with one update command.

## Deferral Grounds

Record a deferral with `defer-scope` only when:

1. the cleanup, or a pre-existing defect outside the change, is comparable in size to the change in
   flight or larger, and the user, asked first, declined it or hasn't answered;
2. a blocker outside every repository the user owns holds it; or
3. it is the user's decision, such as a design choice: asked now if nobody asked, recorded if it is
   still unanswered when the run ends or they decline.

List each in the report with its record and ground, and leave it out of the change. Everything else
is done; a record costs a later run more than a small fix. A vulnerability, a defect the change introduced or
the request needs, or a small defect never qualifies. A requested broad refactor sets its own scope.

## Widened Scope

- Only the user's words widen it: "widen scope", "clean up what you find", or naming the whole
  product, codebase or everything. Record the widening, and a later stop, in the task notes as
  session-wide so it reaches later tasks, summaries and briefs.
- While widened, every cleanup met is done whatever its size, bar the deferral grounds and without
  the one-hop limit, one commit each named for what it repairs.
- Collect unsure items into one list for a single triage once the task's change is done; the answer
  is final per item. Add one report line:
  `Widened scope: <n> fixed (<one clause each>) · <n> deferred (<record links>)`.

## A Better Shape

- Where a shape other than the repository's would serve better (more standard, simpler, less code),
  keep the existing one and propose the conversion: the shape, why it is better, every instance and
  its size, with a recommendation. For an owned contract the work doesn't otherwise alter, name every
  consumer.
- Build it only once the user approves, at that scope, as its own work, and finish it.
- Converting non-defective instances is this proposal, never a fork decided alone.
