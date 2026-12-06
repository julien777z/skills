# Guidance Flow Pages

The `use-dashboard` spec for each mode. Every label is the short name of what it marks (`Draft
reviewers`), never truncated, and so is the title of the dialog it opens; counts, conditions and
sources go in `meta`, `note` or `detail`. A count is a bare usual figure ("~6"), a range as a range
("2–4"), or what it grows with ("1 per finding"); never "0+" or a worst-case sum. Each section's
`filters` name the facets or columns given for it below, each declared only while its field holds
more than one value across the section, except a `range` filter, which is always kept; a tree or
table of more than ten entries needs one.

## Show

- `title` `Guidance Flow Dashboard`; `heading` with `title` the repository's full `<owner>/<name>`
  and `subtitle` "How the skills run and which rules they read, from <owner>/<name> at <short
  commit>."; every other mention of the repository writes it the same way. `references` link the
  repository, the commit, and every mapped skill and rule (its name, or the rule's name as words
  such as `GitHub rule`, exactly as the text writes it) to its whole file at the commit read. Text
  that doesn't mean a skill avoids a word that is one's name ("progress"). Outline items carry no
  `links`.
- `metrics`: **Skills and rules mapped** ("62 skills · 14 rules"); **Subagents in a typical task**
  (the usual figure for the skill that carries a task to merge, or the most-started skill; detail
  "from start to merge, before findings add more"); **Skills that start subagents** (detail "of <n>
  mapped"); **Launches with no limit** (detail "where usage can grow unchecked").
- Pages: `Overview`, `Usage`, `Rules`, then one per category with a flow. A category whose skills
  invoke, launch and borrow nothing gets no page; Overview's notes name it, and its skills are still
  counted, drawn where reached and listed under the rules they read.
- Delivered with `purpose` "Guidance flow of <owner>/<name>".

### Overview (`rows`)

- table `By category`: Page, What it covers, Skills (a bare count), Subagents per run ("~6, more per
  finding"), Loops ("3 review · 2 repair · 1 wait" or "None"); `filters` Skills as a `range`. Each
  row's `details` is an outline of that page's loops, "<skill>: <what repeats>", `detail` its cap
  then what ends it. Never lists skills.
- outline `Gaps in the sources` (`collapsed` true), groups "No limit set", "No capability level",
  "Unclear who does it", "Unclear order or route", "Other": `title` the gap in plain words, `detail`
  its skill then what is open and why it matters, no line numbers.
- notes `How to read the flows`: one line per arrow kind (invokes, launches, borrows, reads), then
  the categories without a page.

### Usage (`rows`)

- tree `Where subagents go` (`open_depth` 2): a root per skill a person starts (skills sharing one
  flow with the same counts share a root, named in `detail`), most subagents first; `meta` the usual
  subagents of one run then what adds more ("~6 · more per finding" or "~6 · fixed"). The usual
  figure counts one round of launches whose every ancestor always runs; a work-dependent count at
  its stated least or one. Beneath: steps "<n>. <step>", skills they run (nested wherever they run),
  and launches labeled by role with `meta` count, rounds and scope ("3 · up to 3 rounds · diff and
  whole touched files"), `detail` what they do, what a later round reruns, any condition and the
  entry write-up. A launch that always runs is `warning`. Steps with no subagents beneath are left
  out. Tree entries open no dialog; a skill's write-up opens from its row in its category page's
  `Skills` table. Launches carry `facets` Skill (the root's skill) and Always ("Yes" or "No").
- tree `Loops` (`open_depth` 2): roots `Review loops`, `Repair loops`, `Wait loops`, `Retry loops`
  (only when present), `meta` the count and usual subagents per round. Each loop "<skill>: <what
  repeats>", `meta` "up to <n> rounds · ~<m> per round, more per <what>" or "no cap", `detail` what
  ends it, what later rounds rerun and the entry write-up; beneath, one round's launches and nested
  loops (multiplied by the outer rounds). `warning` when later rounds rerun everything or nothing
  caps it. Loops carry `facets` Loop (its kind in one word) and Skill.
- outline `Overlapping scope`: each stretch of code more than one skill's subagents read in one run
  (same scope or one containing another), naming each skill and why; `warning` when all those
  launches always run. Omitted when nothing overlaps.

### Rules (`rows`)

table `Rules`, always-loading first: Rule, Loads ("Always", "By file pattern", "When cited"),
Patterns (when it has any), Read by (skills, or "No skill cites it"), What it governs; `filters`
Loads. Each row's `details`: an outline titled with the rule, a group "When to read it" when its
frontmatter says, then "Sections", one item per section — heading, `detail` what it governs then
"Cited by" and the citing skills.

### Each category page (`rows`)

- diagram `Flow`, drawn in levels: every skill of the category and every skill its starting skills
  reach, each joined to the skill that actually runs it. A declared dependency is `invokes` when run,
  `borrows` when only followed; an unconnected skill stands alone. `detail` its role. One node per
  launch hangs off its starter, labeled by the subagents (`Draft reviewers`), `detail` "×3 per
  round". A skill reached from several branches is one node; parallel streams branch from their
  step. One node per rule read; a rule most skills cite, or one that always loads and none cites,
  gets a single `reads` edge from the first starting skill and `steps` say it applies throughout; a
  pattern-loaded rule nobody here cites stays on the Rules page. `steps` say level by level how work
  moves.
- tree `Scenarios` (`open_depth` 1): two to four common concrete runs ("a review that finds
  nothing", "findings for three rounds"). Beneath each, in run order, rounds or steps with one leaf
  per subagent (by role), and path-changing events (`Unused import`, `warning`, told in `detail`)
  holding what they set off, a settling outcome `good`; a step with no subagent says "In process" in
  `meta`; a round that reruns fewer says why. A node's `meta` is its subagent count (roots sum their
  leaves); none where none. Every entry below a story has `detail` saying what it does and its place
  in the story — what started it and what runs beside it, what comes before and after — from the
  sources, never guessed, and `facets` Story.
- tree `How it runs` (`open_depth` 2): like Usage but every step, `detail` what it does and the
  write-up, `meta` as there, a repeating step's rounds and what repeats rerun (`warning` when
  everything), and each launch's capability level from `subagent-matrix` or "unstated" in its
  `meta`. Steps and launches carry `facets` Skill and Step (its number).
- table `Skills`: Skill, Role, Started by ("A person", "A skill", "Both"); `filters` Started by;
  `details` the skill write-up.

### Write-ups

- **Skill:** an outline titled with the skill. Groups: "Summary" — What it does (what and why, one
  or two sentences), Subagents ("~4 per run, more for sign-in or payment changes: 3 inspectors and 1
  checker each round, plus 1 safety inspector for those changes", or "None") and Review rounds
  (count and what ends them, or "None, it runs once"); "How it runs" — per step "<n>. <step>",
  `detail` what happens then one sentence per launch "<count> <role> read <scope> and <what they
  look for>", plus rounds on a repeating step; "Modes" — only for a multi-choice menu, what each
  choice changes.
- **Entry:** what a tree entry's `detail` adds after what it does, each only when non-empty: why
  subagents start (what each launch at or beneath it catches or produces), and what a reader tuning
  the flow should know (its condition, what later rounds rerun, scope another skill also reads, a
  count that grows with the change).

## Proposed flow

As Show, except:

- `heading` `title` "Proposed flow", `subtitle` "Current <short commit> → proposed <ref>.";
  `references` link both commits, and each mapped skill and rule to the proposed side's file
  (current side's when removed). Delivered with `purpose` "Proposed guidance flow of
  <owner>/<name>".
- Every `changes` or `outline` item that contrasts sides writes `detail` "Current: <…> · Proposed:
  <…>", never one blended sentence (added: only Proposed; removed: only Current); anything belonging
  to neither side follows.
- `metrics`: the four Show metrics as "<current> → <proposed>" ("~25 → ~12"), detail what moved it.
- Pages: `Overview`, `Changed`, `Usage`.
  - Overview: table `What changed` (Page, Subagents per run and Loops as current → proposed, Changed
    as a bare count with a `range` filter, Change), rows opening that page's changes; table `Skills
    and rules` (Name, Kind "Skill", "Inherits" or "Rule", What changed; `filters` Kind; a removed or
    split rule names where its text went), each changed, added, removed or inheriting row opening a
    `changes` section named for it with one item per recorded change; notes naming unchanged pages.
  - Usage: table `Subagents per run` (changed person-started skills: Skill, Current, Proposed, What
    changed; most saved first); changes `Loops` (cap and rerun on each side).
  - Changed: tabs `Changed flows`, one per mapped page in Show's order, each a diagram `Flow` of the
    proposed flow with removed parts left in, every node and edge (rules and `reads` included)
    marked `added`, `removed` or `changed`, `steps` saying what changed; a changes `What changed`;
    then `How it runs, proposed` and `How it runs, current` (`collapsed` true). A last tab `Rules`
    (only when a rule changed) holds changes `Rule moves`: `name` "<rule>: <section>", `detail`
    where it sat and what it held as Current, where it went or what it holds as Proposed.
  - No Scenarios, Skills table, Rules page or per-category pages.

## Interrogation page

Right after `Overview`, `rows`. The heading's `subtitle` says what the interrogation is for
("Deciding, step by step, which subagents are worth what they cost, so the skills start fewer
without missing what they catch."); the page's `status` is the open question count; the
dashboard's `progress` "Questions decided", detail "<decided> of <total> decided", one segment per
question in asking order (`good` answered, `warning` being asked, `neutral` before).

Then one `diagram` per skill a question concerns — the one being asked first, then an outline
`Decided so far` (each answer and what it changes, once there is one), then the rest in asking
order. A diagram holds the skill's steps joined by `then`, launches hanging off their step, and a
`runs` edge to a node for each skill with its own diagram here (`detail` what it does). The
questioned node carries a `badge` with the question's place ("Question 3"), `neutral` before it is
asked, `warning` while asked, `good` once answered. After the diagrams, a `questions` section
`Questions`, one item per question in asking order: `question`, `context` two points (when the flow
runs, what the step does now), and while `open`, `options` (each with what it saves and could miss)
and `recommendation`; once answered, `status` `answered` with `answer` the user's words and what
changes, and no options or recommendation.
