# Writing Guidance

How agent guidance under `.agents` is written, placed and sized. `test-skill`'s validator enforces
the budgets and references; `skill-doctor` audits the rest.

## Principles

1. **Write for a capable reader.** State the goal, the constraints that actually bite, and why. Trust
   the model with the obvious; spend words only where an agent without them would predictably go
   wrong. Exhaustive edge-case law makes behavior worse: it buries the rule that matters.
2. **One rule, one place.** Each requirement lives in the file that runs when it applies. Others name
   that skill where a flow actually invokes it, by name only — never copy its rule, and never write
   "as X's **Y** says" chains. No `## Dependencies` lists.
3. **Replace, don't append.** A correction rewrites the sentence it lands in. A bullet that needs an
   exception gets a sub-bullet; several narrow cases sharing one reason become that reason.
4. **Quality requirements are kept; process is minimized.** What good code, tests and security look
   like is compressed but never silently dropped. Orchestration (rounds, receipts, records, who
   calls whom) is the first place to cut.
5. **Fewer agents.** Default to one implementer and one independent reviewer. More agents only
   where independence or parallelism clearly pays.
6. **Complexity is budgeted, not just words.** Guidance grows one reasonable patch at a time: each
   miss adds an exception, each exception a step, each step an agent or a record. Every addition to
   a flow pays for itself by removing something of the same kind, or carries a recorded reason the
   review accepts (`edit-skill` step 5).

## Budgets

Every guidance file has a word budget; `test-skill`'s validator enforces the limits and the list of
workflow skills in its `budgets.json`. A rubric or knowledge skill keeps its detail in `references/`.
A budget is a ceiling: a file under it is still too long if a sentence can go without changing what
a reader does.

## Placement

- **Skills** carry how a kind of work is done; they load when that work starts.
- **Rules** (`rules/*.md`, with `description` and `paths` frontmatter) carry what holds for a
  language, framework, tool or host that no skill runs for. One general file per subject
  (`general-<subject>.md`), topic files as `<subject>-<topic>.md`.
- **`global.md`** carries only what must bind before any skill loads.
- **Naming skills:** `global.md` and the always-loaded `rules/github.md` may name the skills that
  always run and the skills their authorization rules route to. A path-scoped rule names none, and
  no rule or `global.md` indexes which skill owns which subject.
- **Project guidance** (`.agents/project.md` or the repository's own rules) carries facts that hold
  only for that repository.
- Never write guidance into a harness's memory.

## Shape

- Layout: `skills/<category>/<name>/SKILL.md` with frontmatter `name`, `description` and
  `short_description`, plus `references/`, `scripts/` and `assets/` as needed. A user-only skill's
  description ends "Run only when the user asks for it." Rules carry `description` and `paths`
  frontmatter. Never stage generated provider mirrors; Agent Sync writes them.
- A skill's main idea goes near the top of `SKILL.md`; the common path before edge cases.
- References hold what only some routes or readers need; `SKILL.md` says when to read each one.
  Keep as few as the routes need.
- Headings name subjects, not rules.
- Name skills by what they do or hold; refer to other skills by name, never by path.
- The `description` says when the skill fires, in the words tasks arrive in, third person, main use
  first. A rule that must bind before the body is read takes one clause there.
- A rule-type skill no user starts by name sets `user-invocable: false`. Never hide a skill from the
  agent's listing.
- Examples use invented names from an unrelated domain, never the incident's own vocabulary,
  identifiers or real data. Guidance states what holds now — no "now", "no longer", incident diaries,
  capital-letter emphasis or "CRITICAL".
- Absolutes ("never", "always") name their scope and reason in the same sentence.
- Everything cited (a skill, section, path, script, command) must exist under that name. Cite a
  section by its name, never by a step number, which moves when a list is renumbered.

## Harnesses

Guidance and hooks work in every harness that loads them, from one provider-neutral source.
Translate harness differences at the boundary (event names, payloads, tool names); keep a
single-harness capability in a clearly scoped compatibility section. Only Agent Sync generates
provider mirrors.

## Scripts

Prefer a deterministic script to prose for anything checkable by pattern: it costs no prompt words
and never drifts. Scripts live under the skill's `scripts/` and run from the skill's directory.
