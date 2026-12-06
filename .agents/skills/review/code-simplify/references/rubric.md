# Code Simplify Rubric

Criteria only, read by the `code-simplify` pass, its slice agents and the acceptance gate.

## Scope

- **Judge the change and the code it must touch**: the diff, the consumers it must update, the
  existing code it should have reused. Reading a file doesn't make its unchanged code a target.
- **The change is the pull request's whole diff against its merge base**, whatever slice a pass
  reviews: code the pull request wrote in an earlier commit, another slice, or a file it moved,
  copied or recreated is inside it. Check a finding's place against the pull request's file list.
- **The intent wins.** Never recommend removing or narrowing what the stated intent asks for, such as
  a requested cache, retry or guard; raise a doubt as a question beside the finding.
- **Contracts.** Preserve what consumers outside the user's control observe: public routes and their
  shapes, durable identifiers, persisted and wire formats. A contract whose every consumer the user
  controls changes with every consumer updated in the same change, in any repository, never behind a
  pass-through or compatibility shim.
- **Tests are not a contract.** Never decline a finding because a test patches or imports the symbol;
  tests move with the code.
- **Code written after review is reviewed too**: an edit made to quiet a checker, turn a check green
  or answer a reviewer meets this rubric before it is pushed.

## Severity

| Severity | Meaning |
| --- | --- |
| `blocker` | The intended case is wrong. |
| `should` | A real bug callers will hit, an unsafe input, or a maintainability finding below. |
| `nit` | Everything else. |

A maintainability finding is at most `should`, and only when it is: a second copy of an owned helper
or mechanism; an added file doing work an existing file owns with no distinct boundary; new code
beside a helper that needed one more parameter, condition or case; an abstraction, interface or
factory with one implementation or caller, or whose job something in the project already does; a
fixed value wrapped in a callable for a repository-owned interface; a parameter, option, prop, flag
or branch no caller produces or all set alike; a file pushed past 1000 lines; an added suppression.
Placement, typing style, naming, module layout, method versus function and docstring length are
`nit`. A bug a standard uncovers keeps its bug severity.

## Slop

Ask whether an experienced reviewer would call any code, configuration, prose or verification output
in the change slop or nonsense; each reason is a finding with a remedy. Typical shapes: a layer that
tweaks one thing, a forwarder, a one-symbol fragment, a duplicate implementation, a comment that
narrates the code, a confusing name, dead or speculative code, configuration written by hand where an
owner generates it, a setting the library warns about, an admitted shortcut, a result nobody checked.
Deprecated usage and warnings a run prints are findings, never hypothetical. "Looks odd", file count
or taste alone is not a finding, and looking simple never waives correctness or security.

## Reuse And Removal

Each addition gets a search before the edit, recorded in one line and checked at review against an
independent search:

```text
<what it does> · searched: <terms by effect and key operation> · libraries: <checked | not substantial: why> · found: <owner and path | none> · <reuse | extend: what was added | new: why no owner fits>
```

- **Search** the repository and its shared packages by what the addition does and its key operation,
  never by its planned name or filename. A result that names no search is no search.
- **Libraries own non-trivial logic.** Where hand-writing would take substantial logic — many
  branches and edge cases, or a table of known words or codes — in parsing, formatting, casing,
  validation and the like, search existing dependencies and well-known maintained libraries and build
  on one that fits; parsing month names by hand beside an installed date library is the miss. A few
  plain lines stay hand-written. A new library is added under the project's dependency rules, its
  release chosen per `engineering-conventions`.
- **Reuse** calls the owner as it stands. **Extend** adds the one parameter, condition or case it
  lacks. **New** says what each candidate cannot do.
- **Files.** Before creating, splitting or renaming a file, read the closest existing files and their
  callers; similar names or overlapping responsibility are a warning. When the owner's name covers
  only part of the combined work, rename it and update callers. A separate file needs a distinct
  responsibility or boundary (a UI component, a dependency boundary, a framework-required path) —
  what the code does decides, never who calls it, so `invoices.py` takes the staff listing rather
  than a `staff_invoices.py`. A file over a length limit is first refactored shorter, then has one
  whole responsibility moved to an existing owner, and only last becomes a folder named for the
  responsibility with modules named for their contents (`invoices/pricing.py`); never caller- or
  variant-named siblings. Layouts a framework or the repository requires (routes, migrations, one
  test class per file) stay, and the search runs within that file kind.

**A design that changes a shared operation, guard, contract, subsystem or runtime boundary, or a
workaround,** writes three fields in the task notes or verdict before deciding:

- **Source.** For each existing piece it calls or composes, cite the implementation, what it does and
  where it fails. Name the accepted caller role or guard separately from the object scope; list exact
  field or mask entries and what omission does; state the commit boundary. With no candidate, name the
  search.
- **Smallest change.** The concrete sequence using existing primitives and the code that goes away. A
  new mechanism names the invariant the smaller design breaks. For a guard around broad work, compare
  narrowing the callee with guarding it.
- **Proof.** An observable case for the intended result and an unchanged resource. For stored state
  or a transaction, seed prior state, check dependents, and cover commit and rollback.

## Standards

1. **Should this exist at all?** Ask what breaks if it is deleted; if nothing a platform, framework
   or dependency didn't already do, delete it. State what a control guarantees, not what its name
   claims — an in-process limit on a replicated service, a check another path skips.
   - **A guard for a state no writer can produce is dead code.** Read every writer of the value and
     of what the path reads next, and earlier checks on the path; when they exclude the state, delete
     the guard, its message and its tests. A check after a lock, transaction start or `await` is not
     a duplicate when the value can change in that window. Where a writer can produce the state, the
     check is real and belongs on every sibling path answering the same question.
   - **A parameter, option, prop, flag or branch no caller sets, or all set alike,** is deleted with
     its branch and its value inlined; "a later caller may need it" keeps nothing.
   - **Reachability** is judged on the branch the change merges into and the open branches it ships
     with, in every repository the user controls; "set outside this repository" stays open until
     those are read.
2. **A new module whose concern an existing module already owns** belongs there; a file with one
   public symbol is a cue to look.
3. **A new declaration that names what the repository already declares** — enum, constant set,
   mapping, model — is a second copy; search by members or keys, and fold the new values into the
   existing declaration. Copies of one owned fact are not independent facts, even where today's
   values differ.
4. **One mechanism, one implementation.** Search the whole repository for the operation by what it
   does. Two live implementations of one guard, check or transform is the defect, whichever came
   first; a different error type or input shape is drift. Variants become parameters. A generic
   helper with one caller is used at the other sites doing that job or folded back. A new status,
   queue, review page or decision path whose role an existing workflow fills joins that workflow,
   adding only its difference.
5. **No forwarding layers.** A function that is one call to another owned function, a
   single-implementation interface or factory, and what an extraction leaves as a forward are deleted
   and callers repointed. An adapter stays only where a declared dependency boundary forbids either
   side absorbing the mismatch. A side-effect-free callable that ignores its input and returns a fixed
   value is replaced by the enum, constant or mapping; an owned interface that demands one accepts the
   value instead; one an external contract requires stays at that boundary.
6. **Files over 1000 lines.** A file the change pushes past 1000 lines is split into modules owning
   its concepts; one already over follows **Scope**.
7. **No new suppressions** — `type: ignore`, `pyright: ignore`, `noqa`, lint disables, a widened
   `except`, ignore-list entries, lowered thresholds, hand-written stubs, or a cast that only quiets a
   tool, in the author's edits and the pass's own. Fix what the tool reports about owned code; answer
   a third-party package's type reports once in tool configuration for every package, never in code.
   Generated files are exempt.
8. **One thing one way.** No second shape beside how the repository already builds something — a
   bare string where an enum exists, a helper, test or config entry unlike its siblings — unless a
   contract requires it. Propose a better shape to the user rather than building it beside the first;
   an existing shape a standing rule calls a defect is repaired, not copied.
9. **Deletions read first.** An addition taking a shape the same diff removes elsewhere — a restated
   list, a second mechanism, a reintroduced flag — is a finding.
10. **Configuration is required unless it has a safe default or its owner documents an absence.** A
    setting, environment variable, secret, config key or workflow input the change adds or reads as
    optional with an unsafe default, or with a branch that skips or weakens its work when unset, is a
    `should`; local runs or tests lacking the value are no documented absence. Make it required and
    delete the absence branch.
11. **Fix the cause, not the symptom.** A workaround — hiding what doesn't fit, a flag, fallback or
    retry, a swallowed error, a special-cased reported value, a loosened check — is a finding. When
    the owned design still admits the invalid state, the fix goes there, not in a consumer.
12. **No one-off branches in shared code.** A branch, lookup or override for a named provider, mode
    or reported case is traced to its decision owner: what contract makes this case different? Trace
    the next ordinary case; a common design that serves both replaces the exception. A required
    exception lives where the contract is translated.

## Five Greps

Run over the added lines before anything else and list every hit; each takes its severity from
**Severity**. A report with none says "no hit for any of the five greps".

1. **A table keyed by a model, class or type read for a fact about the key** — `[A-Z_]+\[` followed by
   a model, record, class, `type(` or `cls`, such as `LABELS[type(record)]`. A hit whether or not the
   diff added the table: the value moves onto the class as an attribute or property, readers follow,
   the table goes.
2. **A repository-wide fact as a loose string** — an email, street address, legal entity or product
   name in a literal outside the one typed model every consumer reads; it moves onto that model.
3. **A container declared for one member** — a router constructor such as `APIRouter(` in an added
   line, with the handler count on that router in the resulting tree. One handler is a hit whether or
   not the diff added the router: the handler moves to the router owning its resource, and the router
   and module go. A prefix ending in a verb or operation is the same hit.
4. **A data-holding class outside model ownership** — every added `BaseModel`, dataclass, named tuple
   or record declared outside `models.py` or `models/` moves to a concept-specific model module. Only
   a settings class such as `BaseSettings` belongs in `config.py` or `config/`. Never move a model
   into operational code just to remove a one-symbol module.
5. **A typed parameter built as a dict** — `name: SomeTypedDict = {`, `params: sdk.params.X = {`, or a
   bare dict passed where a signature names a `TypedDict`, at any nesting. Rewrite as the constructor
   call, `sdk.params.X(...)`, with tests asserting the same way.

## Trace Changed Flows

Follow each changed operation through construction, mutation, persistence and reporting far enough
to name the existing operation that could own it, and follow each value it selects or computes to
every use; a decision held in the canonical file is not proof it is decided once. Delete an
intermediate field or return value no live consumer reads. Name the affected-repository map in one
line: each repository sharing the operation, contract or a parallel implementation, with its
disposition (consolidated, updated as a consumer, or excluded with the concrete difference), or the
search that found none.

## Remedies

- Prefer deleting a layer, branch or abstraction over rearranging it; renaming or relocating a layer
  doesn't remove it.
- Test removal concretely: sketch the candidate and trace every accepted output, validation, side
  effect and caller; one that drops any is incomplete. A retained layer needs a real independent
  caller, lifecycle, contract or dependency boundary.
- A remedy that sends the author to an existing piece judges that piece the same way: a wrapper or
  duplicate is not an owner.
- Compare designs on a concrete growth case; today's callers and samples are not an invariant, and a
  mechanism that can't grow with the next ordinary case is a defect.
- A remedy follows the language and layout rules for its file, and one that undoes an earlier
  review's remedy names it and the evidence it was wrong.

## Guidance Prose

The rubric applies to `.agents` rules and skills too. A skill restating a rule is not a finding,
since the skill is what loads with the task, except a repository's own skill restating a shared one.
Duplication between two rules, two skills, two files of one skill or within one file is a finding,
and a skill and rule that disagree are reconciled.
