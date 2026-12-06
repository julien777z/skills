# Repository Lenses

Migrations, build files, configuration, dependencies and the tests other lenses touch. Each lens:
what to flag, the remedy, what to leave alone.

## Migration Chain

- Graph: one head per linear chain; every parent resolves; no merge revision joining a fork;
  filename, identifier and header agree; no placeholder identifier or invented timestamp;
  registries name real revisions in chain order, no boundary claimed twice.
- Uniformity: one header style matching the generator template; no generator residue; no copied
  manifest value per revision; one idiom per operation through shared helpers; revision names
  describing the schema change.
- Downgrade: every upgrade step reversed in order; an empty downgrade only where policy records the
  loss with recovery material; read closely any downgrade a fraction of its upgrade's size.
- Survivorship: every revision meets the migration skill's authoring and stored-format rules
  (destructive-operation policy entry, data-reading preparation hook, what a change owes the rows it
  breaks); verify or reverse hooks that always succeed verify nothing; don't re-implement exactness
  checks tests already enforce.
- Parity: replay from empty matches the current models; flag a model change without a revision, a
  revision changing what no model declares, a historical revision importing a current model.
- Placement: revision code, backfill packages and temp tables where the migration skill puts them;
  repeated value lists read from the migration package's declaration.
- Environment and CI: per-chain env modules differ only by service name; no hand-kept path filter
  beside the manifest that derives it; every documented migration command exists.
- Tests: lifecycle wiring only in shared setup; fixtures and the revision-to-test pairing as the
  migration skill says; deferral records pointing at gone paths reported to `defer-scope`.
- History: the migration skill's applied-history rule decides in-place versus stacked correction;
  collapse create-then-rename across unapplied revisions; split or rebaseline merge-of-main
  revisions carrying unrelated operations; state hand edits to generated revisions. Where project
  guidance says no environment keeps data, collapse a long chain into one baseline.
- Tooling: rewriters, renderers or post-processors restating library output or replaceable by its
  generation hooks (render hook, revision-directive hook, custom template; read the hook docs
  first); runners wrapping the library command with nothing added.
- Leave: an applied revision's body (correct only by stacking); nullability, keys and indexes
  (schema doctor).

## Build And Root

- Flag: sibling container files that differ line by line; workflow jobs repeating setup and drifted
  workflow pairs; scripts with no caller or doc, and two scripts doing one job; root or tool config
  no tool reads; package scripts for absent apps; a second deploy path beside the live one;
  template residue; a value (port, version, image) declared in more places than tools need;
  workflows installing a project package outside the manifest.
- Read every workflow and action against `github-workflows.md` bullet by bullet and report each
  result — for example a PR test job running on drafts, a `run` step holding control flow or
  program code, job names built from expressions, a runtime version the version file should supply,
  a required input with a default or a step skipped when it is empty, misnamed Boolean inputs, a
  step that only forwards a value or exports env, a secret chosen by per-stage name under an
  environment.
- Remedy: one parameterized file, composite action, reusable workflow or script; one source per
  value; delete what nothing reads; step logic in a checked-in script under the workflow-scripts
  folder.
- Leave: differences a target requires (named), external actions' inputs, suite time limits and
  test env values (tests doctor).

## Configuration Drift

- Missing: a field a settings model declares that an environment booting it (tests included)
  doesn't supply, or a default its reader refuses while no deployment sets it.
- Orphaned: a name an example, manifest or env block supplies that no model declares or reads.
- Mismatched: one name with different types, defaults, placeholders or requiredness across
  locations; an override in one sibling environment missing from another booting the same model.
- Misdeclared: one name on several models with the same type and default; a name a process reads
  that no owned model declares.
- Unused: a field with no reader, or an absence default no deployment sets while the reader
  branches. Tests aren't readers; test blocks and local examples aren't setters.
- Weakened: a value the code needs declared optional or defaulted so production lacks full
  behavior, or a reader that skips or weakens work when it is unset, judged from declaration and
  reader alone (`engineering-conventions`).
- Bypassed: env reads in application code outside the typed model.
- Remedy: declare missing values beside their siblings with placeholders in test and example blocks,
  no real value committed; delete orphaned and unused names with every vestige; reconcile
  mismatches toward the typed model; one shared declaration on a base or capability model (a
  narrowing subclass says so); a weakened value becomes required, its absence branch deleted, a
  synthetic value in test and example; route bypasses through the model; derive example and test
  blocks from the models as the guard.
- A default its reader refuses: the reader is wrong if nothing shipping can use the value, the
  declaration or deployment if something can; if unclear, `council` rules between the two fixes. A
  field nothing deployed sets gets one named outcome: the deployment carries it, it stays as a
  local-development tool (tool and branch recorded), or it goes with the branch its value selects.
- Leave: safe defaults and absences the owner documents as supported (contract named). A control
  that skips itself when unset, where an attacker gains, is a vulnerability fixed in this run.

## Dependency Drift

- Flag: packages no first-party module imports and no check invokes (an audit tool never wired in
  included); imports satisfied only transitively; one package with different ranges across
  manifests; lockfiles older than their manifest or holding dropped entries; two lockfiles from
  different floors; two libraries for one job; packages the platform provides; dependencies below
  newest stable; runtimes in version files, CI or containers below the newest stable the project
  works with; base images behind the newest stable tag; packages with an advisory a release fixes;
  commit-hash pins where a maintained tag or branch exists.
- Remedy: remove unused packages and their lock entries; wire the audit tool into an existing check
  or remove it; declare undeclared imports in the importing project; one range chosen from usage;
  regenerate lockfiles only with the package manager's command; one library per job (the
  repository's majority); move the runtime, base image and packages to newest stable in version
  file, containers, CI and lockfile together with the code changes they need; replace hash pins
  with the maintained tag or branch.
- Leave: a package held back where install or tests show the newer release failing, the failure
  named in a comment beside the constraint; lockfile-resolved commits; supported ranges of
  libraries published for outside consumers.

## Test Slop

- Run `test-fixture`'s value, naming and doubles checks over test modules mirroring code another
  lens changes. Flag tests exercising only a removed layer, alias, branch or symbol, empty test
  packages, and test modules mirroring no source.
- Remedy: repair, fold into the keeper, or delete with evidence; coverage of a removed layer's
  behavior moves to the real boundary. Timing, budgets, layout, copied blocks, suite config and
  coverage maps belong to the tests doctor and are only named.
