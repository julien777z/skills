---
name: skill-doctor
description: 'Audit all agent guidance — every rule, skill, agent definition, hook, settings file and external-skill registry entry — for what to cut, tighten, fix or add. It refreshes its record of the vendors'' skill and prompting guidance online, then reads every file against the repository''s writing guidance, what a current model does unprompted and that record. Use for a skill, rule or guidance doctor run, or to audit, deep-review or clean up skills, rules or how skills run. Run only when the user asks for it.'
short_description: 'Audit rules, skills and their flows for what to cut, fix, or add.'
---

# Skill Doctor

Guidance written for yesterday's model is paid for on every turn by today's. This doctor finds
sentences that no longer earn that cost, ones that fight each other or point at what is gone, flows
that start more agents than they need, and what the repository lacks. "Skill" stands for all
guidance: rules, skills, agent definitions, hooks, settings and registry entries.

Run `doctor-protocol` with this rubric. The criteria are `edit-skill`'s writing guidance, which
every reviewer reads whole with [the vendor record](references/vendor-guidance.md); a lens cites
them rather than restating them. Wording findings also apply `engineering-conventions`' naming and
language. Deliver through `edit-skill`, leaving its pull request open for the user; run no scenario
round across the audited guidance. Read the host's skill diagnostics where it has them (description
optimizer, trigger evaluation, listing-cost report) as measurements, never re-implemented.

## Scope

- Every rule file, `global.md` and project guidance: bytes, lines, bullets, whether it loads always
  or by path, its globs, the skills it names.
- Every skill: body lines and approximate tokens, description length and person, frontmatter
  against the open specification, vendored or owned, user-only gate and any flag hiding it from the
  listing, the files naming it, bundled files and how deep references chain, and each subagent launch
  its text describes. Every agent definition, hook (registration, whether its command exists),
  settings file and registry entry.
- Every installed copy per root the host loads skills from: path, link target, scope, content
  digest. A candidate on disk no root names is "unknown", never installed; precedence between roots
  is recorded only where the host states it.
- Per host, what loads every turn: unconditional rules, the generated rules file, the skill listing.
- Commit dates only when the clone isn't shallow; age is never evidence on its own.

## Pre-pass

1. Refresh the vendor record before anything else: fetch every page in its Pages table and search
   each vendor for newer guidance for the current model family (skill best practices, skills and
   memory pages, prompting pages per model, the vendor's skill-writing skill, engineering posts);
   read the bundled files it lists when the harness has them. Record each page's URL, title, page
   date, fetch date, how much was read and each quote relied on. A cross-host redirect becomes a new
   row; a gone page gets a successor search; an unreachable row is marked and keeps its date. Copy
   quotes from what was read and drop a line whose quote can't be found. Keep the previous record in
   the run's files, rewrite the summary, and list what changed. With no network, say so and audit
   against the record with its dates. A fetched number overrides a default; a fetched
   recommendation that conflicts with a decision the writing guidance records is a Contradictory
   finding, not an automatic win; a page that makes a check wrong or incomplete is a Stale finding.
2. `test-skill`'s validator `check` over the whole tree; each report becomes a finding under Stale
   (a link, section or file that doesn't resolve) or Dependencies.
3. Near-duplicates: a script in the run's files splits every canonical file into bullets and
   sentences, normalizes them, and prints cross-file pairs past 0.6 overlap of five-word shingles
   (or the run's stated threshold), with both locations, as Redundant candidates.
4. The validator's `wording` command per owned file, ranked by prohibiting units per 100 and units
   without a reason; overlong descriptions go to Budget.
5. Headings with one bullet, overlong bullets and each description's grammatical person, as Wrong
   Altitude counts.
6. Usage: the host's usage report and per-skill invocation counts over a stated window.

Measures, before and after: bytes, lines and tokens per file and per host load; validator reports;
duplicate pairs; wording rows; files and descriptions over limits; each skill's structural subagent
count; words a default change task loads (always-loaded files plus the entry points of the skills
`execute-task` and `review-pass` send it through); cross-file section citations; and mandatory stages
and subagent launches on the default change and guidance-edit paths.

## Lenses

Every reviewer reads [the lenses](references/lenses.md) whole: Budget, Restates The Model's
Defaults, Redundant, Contradictory, Stale, Misplaced, Wrong Altitude, Scope Calibration, Vendor
Rubric, Authoring Shape, Dependencies, Unreachable, Description Spends Its Budget On Nothing, Flow,
Regrowth, Installed Copies and Missing.

## Reviewers

Lenses are grouped onto reviewers, never one per lens or file. Partitions follow skill categories,
keeping a skill's package whole; rules and other files form their own. Partition reviewers report
the per-file lenses and the launch records Flow needs; the cross-cutting reviewer reports
Redundant, Contradictory, Misplaced, Unreachable, Missing, Installed Copies, cross-skill Flow, and
the always-loaded set judged as one document against each host's budget. The final review tries to
name a task each cut sentence would have saved, a requirement, condition or exception a rewrite
lost, a retained instruction the model follows unprompted, and a defect a removed launch would have
caught.

## Boundary

- Cutting a whole rule file, skill or registry entry is the run's decision, on: the files naming it;
  usage over a stated window; the sentences surviving Restates and Redundant; and, when any survive,
  a bounded task at `subagent-matrix`'s standard tier without the file. Cut only on a repeatable
  result: two runs without the file, a third when they disagree; one good run recommends nothing. At
  most five files a run, fewest surviving sentences first; the rest are reported untried. No
  surviving sentence is the ground to cut; surviving sentences with no usage means fix the trigger
  first. Age, size or reference count alone never cuts a file.
- A passage is cut as restating the model only on the same repeatable trial, at most five a run;
  untried candidates stay or are reworded.
- Rewording that removes no requirement is ordinary work across any number of files; the report
  shows wording counts for the tree and its top ten files, verdict counts, and three to five
  before-and-after rewrites from an always-loaded file, a rule and a skill.
- Cutting or softening a firm rule the user stated takes the repeatable trial and a `council`
  ruling, shown with the passage, the new text and the runs.
- A Flow remedy that removes a review, gate or round, or changes who decides, is the run's decision
  (`council` if contested), reported with structural counts; batching, capping or stopping a rerun
  of unchanged input is ordinary.
- A rule that must be deterministic becomes a hook, and the rule stays for hosts without hooks.
- Mechanical guards go in `test-skill`'s validator or a hook, never a committed test.

## Measuring Behavior

Every run measures behavior, not just words; a run that cuts or restructures many files leans on all of these:

- **Process first, quality never.** Cut orchestration (rounds, receipts, records, who calls whom)
  first. Requirements on what code, tests, security and copy must be survive, compressed.
- **Extract before rewriting.** Agents that will not rewrite a file first list its requirements;
  after the rewrite a third agent traces each one to its new line or marks it weakened or missing
  with an impact; every high-impact gap is restored before delivery.
- **Followed beats present.** Run real tasks headless in isolated configuration roots (one per arm)
  on disposable clones whose `origin` is a local bare repository, pinned bases, at least three
  repetitions, scored by hidden upstream tests and blind judges. Record whether agents invoked the
  workflow skills at all: guidance an agent skips is cost with no effect.
- **Every run tests effectiveness, not just text:** `test-skill`'s seeded test for planning and
  for execution and review, against the guidance at the previous audit's commit, on a ladder of
  cases: about 1,000 changed lines with one issue, the same change grown to about 2,000 lines with a
  few more, and a clean control. The ladder separates misses caused by size from catches caused by
  dense issues.

## Report

Per file, bytes and lines before and after; per host, the per-turn load against its budget; each cut
with evidence and trial runs, and untried candidates; structural subagent counts before and after;
vendor-record changes or the network's absence, with dates and each URL fetched with redirects;
wording totals and passages kept, reworded, merged or cut, kept ones with reasons; installed copies;
upstream findings; hooks, clauses and guards added; reviewers started by role.
