# Skill Doctor Lenses

Report each check file by file. A vendor-published threshold is a default the fetched guidance
overrides; a threshold the writing guidance sets is the repository's decision. A finding quotes the
sentence that goes or the text that replaces it and names the owner a moved requirement lands in;
its proving check is the pre-pass step or the passages compared.

A registered external skill (`.agents/external_resources.json`) is its upstream's: no lens raises a
finding on its text. What a lens would report there is listed once as upstream, with the registry
entry and upstream repository. A finding lands on the entry only when it has no directory,
duplicates an owned skill, or is cut whole.

- **Budget:** per host, unconditional rules against the rules-file target, the generated rules file
  against the host's cap (path-scoped rules count fully for a host that concatenates every rule; a
  cap equal to the current size is fitted, not chosen), the listing against its budget. Per file:
  past the writing guidance's budget for its kind, a description past the specification limit or
  listing truncation, a long reference without a table of contents, chains deeper than one level.
  Remedy: merge duplicates, move text to its owner, scope a rule by path, cut.
- **Restates The Model's Defaults:** for every sentence, two checks: it names no tool, number, path,
  glob, exception or rejected alternative; and its opposite is something no competent engineer would
  do unprompted. Both hold: a finding. Only the second: a trial candidate. A sentence a configured
  linter or formatter enforces, or would with one rule on, is cut and the lint rule becomes its guard.
- **Redundant:** one statement with two homes — across rule files, a rule and a skill, within one
  file, a caller and a skill it always invokes, two skills differing only by a noun. Confirm each
  duplicate candidate by reading both passages; report differently worded duplicates met while
  reading. Remedy: one owner, chosen by the writing guidance's placement; copies go; noun-different
  skills become one taking the kind as an argument, naming each retired invocation.
- **Contradictory:** one reachable case given two answers, found decision by decision across files
  that load together, never by matching sentences: files that disagree; a paraphrase that narrows,
  widens or reclassifies its owner's decision; an earlier clause a later instruction leaves standing;
  an example a co-loaded file forbids; a description that disagrees with a frontmatter flag; an
  absolute whose exception lives elsewhere. Disjoint path-scoped rules conflict only for a host
  loading both (remedy: scoping). Remedy: one decision at its owner; where intent is unclear,
  `council` picks the reading and the report names both.
- **Stale:** references to a gone or redirecting tool, path, command, flag, model, product or URL;
  a cited section that no longer exists, or one cited by step number; a named skill that doesn't
  exist; a hook whose command is missing; a registry entry without a directory after the last sync;
  time-sensitive text; text saying what changed rather than what holds.
- **Misplaced:** a requirement outside the owner the writing guidance's placement names —
  `global.md` holding what needn't bind before skills load, a rule holding what a skill runs for, a
  skill holding what its name and description don't bound, shared guidance carrying one
  repository's facts or a snapshot of a tool's behavior, guidance in harness memory; and a rule file
  or `global.md` naming an individual skill or indexing which skill owns which subject. Remedy: move
  it to its owner and word the rule's opening generically.
- **Wrong Altitude:** from the pre-pass counts (never recounted): capital emphasis, bold-led
  prohibitions, single-bullet headings, overlong exception bullets, description person (once, as a
  convention, if universal). By reading: hedges, brittle step-by-step logic where a heuristic does,
  unclear wording, option menus where one default belongs, incident narrative. Remedy: rewrite at the
  guidance altitude, giving the why.
- **Scope Calibration:** an absolute whose reason covers fewer cases than its words; a rule with
  repeated carved-out exceptions; a rule naming a mechanism where its reason names an outcome; a
  one-symptom rule silent on its class; an example in an incident's vocabulary; a one-task or
  one-session direction kept as lasting guidance. Evidence: the sentence, its reason, and an invented
  case of a different kind where the words give an unwanted result. Remedy: state the outcome and the
  cases covered; unclear reach goes to `council`.
- **Vendor Rubric:** apply the vendor record's summary to every owned skill, rule and agent
  definition: goal and reason over prohibition, absolutes, approvals naming their actions, incident
  patches, named defaults, examples, thinking and tool instructions, text for older models. Read each
  file whole; the wording rows only say where to expect most. Each prohibition and absolute gets a
  verdict: keep (a repository-specific fact, or a failure agents still make), reword (goal and reason,
  or the action), merge (into the shared reason at its owner), or cut (after the passage trial). The
  fix is the full rewritten text; the proving check is the wording rerun plus a read accounting for
  every requirement, condition and exception as kept or named as cut. Kept passages are counted per
  file with reasons. Leave fenced templates and output formats. Never reword a passage to move a
  count.
- **Authoring Shape:** a file missing what the writing guidance asks of its kind — harness-specific
  content outside a scoped compatibility section; rule frontmatter and scope; skill package shape; a
  decision sent to the user that isn't theirs; a skill whose runs should share an output shape and
  fix none; guidance differing by one attribute of the task and not routed.
- **Dependencies:** a skill reference that points back toward its caller or forms a cycle; a
  reference by path; a reference file that invokes a skill; a user-only skill used as an automatic
  step.
- **Unreachable:** a skill no file names whose description has no trigger; a subject a skill owns
  that its description doesn't name; a variant file no router links; an unregistered hook; a skill
  usage shows never invoked; an owned skill hidden from the agent's listing by a frontmatter flag.
  `user-invocable: false` on a rule-type skill is no defect. Remedy: add the clause, remove the flag
  and state the user-only gate in the description, or cut the file.
- **Description Spends Its Budget On Nothing:** a clause that neither helps decide firing nor
  carries a rule that must bind before the body — the invocation name the listing already shows, a
  title paraphrase, "Use this skill to", elaboration past recognition. Keep the trigger, every owned
  subject, arguments it depends on (target, scope, mode), pre-body rules and opaque slash aliases; a
  remainder naming no situation, with no file naming the skill, is also Unreachable.
- **Flow:** record each subagent launch's structural count (owner, role, count per round, what it
  grows with, cap, rounds, what a later round reruns, scope read), from the text only — never run an
  audited workflow. Flag a launch or round with no cap; launches per scenario, grader, finding, file
  or item where one agent could take the batch; one diff read by several agents for overlapping
  criteria; reruns of everything for a delta; a step repeated on unchanged input; delivery with no
  branch on change size or kind; code or guidance writing with no search for an existing owner; a
  route to done with no independent review. Remedy: one agent per batch, a fresh one only where
  independence requires, rerun only what changed, a named cap, the read kept by the criterion's
  owner, the missing step added at its owner; report structural counts, never time or cost.
- **Regrowth:** complexity that crept back since the last audit, read from `test-skill`'s `growth`
  report against the previous audit's commit: files that grew without a rewrite; bullets carrying a
  stack of exceptions or incident-shaped clauses; flows that gained a mandatory step, subagent,
  round, record or skill-to-skill reference with nothing removed; skills a default task loads that
  grew past their budgets' intent. Remedy: restate the class once, move checkable rules into a
  script, and remove the added stage unless its recorded reason still holds.
- **Installed Copies:** a non-link copy in a loaded root whose digest differs from the canonical
  one, one name from two sources, two names with identical content. Copies the repository's
  installer owns are refreshed through it; others are reported with their path, never edited or
  deleted.
- **Missing:** a stack in the tree with no rule or skill for it; a must-hold-every-turn rule the user
  re-invokes mid-session (make it a hook); missing negative triggers where the host asks for them; a
  rule file without a frontmatter description. Never a trigger in a rules file or a committed
  evaluation: skills are found by description, and the repository keeps no committed skill tests.
