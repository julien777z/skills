# Guidance Flow Pages

The `use-dashboard` spec for each mode. Every label is the short name of what it marks (`Draft
reviewers`), never truncated; counts, conditions and sources go in `figure`, `meta`, `detail` or
`description`. A count is a bare usual figure ("~6"), a range as a range ("2–4"), or what it grows
with ("1 per finding"); never "0+" or a worst-case sum.

## Show

- `title` `Guidance Flow Dashboard`, `topic` the repository's name, `icon` `diagram`, `subtitle`
  "How the skills run and which rules they read, from <repository> at <short commit>.";
  `references` link the repository, the commit, and every mapped skill and rule (its name, or the
  rule's name as words such as `GitHub rule`, exactly as the text writes it) to its whole file at the
  commit read. Text that doesn't mean a skill avoids a word that is one's name ("progress").
  Outline items carry no `links`.
- `metrics`: **Skills and rules mapped** ("62 skills · 14 rules"); **Subagents in a typical task**
  (the usual figure for the skill that carries a task to merge, or the most-started skill; detail
  "from start to merge, before findings add more"); **Skills that start subagents** (detail "of <n>
  mapped"); **Launches with no limit** (detail "where usage can grow unchecked").
- Pages: `Overview`, `Usage`, `Rules`, then one per category with a flow, each with a distinct icon
  other than `diagram`, `overview`, `chart`, `legal`, `settings` or `compare`. A category whose
  skills invoke, launch and borrow nothing gets no page; Overview's notes name it, and its skills
  are still counted, drawn where reached and listed under the rules they read.

### Overview (`overview`, `rows`)

- table `By category`: Page, What it covers, Subagents per run ("~6, more per finding"), Loops ("3
  review · 2 repair · 1 wait" or "None"). Each row's `details` is an outline of that page's loops,
  "<skill>: <what repeats>", cap as `meta`, what ends it as `detail`. Never lists skills.
- outline `Gaps in the sources` (`expanded` false), groups "No limit set", "No capability level",
  "Unclear who does it", "Unclear order or route", "Other": `title` the gap in plain words, `tag`
  its skill, `detail` what is open and why it matters, no line numbers.
- notes `How to read the flows`: one line per arrow kind (invokes, launches, borrows, reads), then
  the categories without a page.

### Usage (`chart`, `rows`)

- tree `Where subagents go` (`open_depth` 2): a root per skill a person starts (skills sharing one
  flow with the same counts share a root, named in `detail`), most subagents first; `figure` the
  usual subagents of one run, `meta` what adds more or "fixed". The usual figure counts one round of
  launches whose every ancestor always runs; a work-dependent count at its stated least or one.
  Beneath: steps "<n>. <step>", skills they run (nested wherever they run), and launches labeled by
  role with `figure` count, `meta` rounds and scope ("up to 3 rounds · diff and whole touched
  files"), `detail` what they do, what a later round reruns and any condition. A launch that always
  runs is `warning`. Steps with no subagents beneath are left out. `details` open the skill or entry
  write-up.
- tree `Loops` (`open_depth` 2): roots `Review loops`, `Repair loops`, `Wait loops`, `Retry loops`
  (only when present), `meta` the count and usual subagents per round. Each loop "<skill>: <what
  repeats>", `meta` "up to <n> rounds · ~<m> per round, more per <what>" or "no cap", `detail` what
  ends it and what later rounds rerun; beneath, one round's launches and nested loops (multiplied by
  the outer rounds). `warning` when later rounds rerun everything or nothing caps it.
- outline `Overlapping scope` (`collapsible` false): each stretch of code more than one skill's
  subagents read in one run (same scope or one containing another), naming each skill and why;
  `warning` when all those launches always run. Omitted when nothing overlaps.

### Rules (`legal`, `rows`)

table `Rules`, always-loading first: Rule, Loads ("Always", "By file pattern: <patterns>", "When
cited"), Read by (skills, or "No skill cites it"), What it governs. Each row's `details`: an outline
titled with the rule, its `description` when its frontmatter says when to read it, one item per
section — heading, what it governs, `meta` the citing skills.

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
  per subagent (by role), and path-changing events (`Unused import`, `warning`) holding what they set
  off, a settling outcome `good`; a step with no subagent says "In process" in `meta`; a round that
  reruns fewer says why. A node's `figure` is its subagent count (roots sum their leaves); none where
  none. Every entry's `details` is a stacked non-collapsible outline: what it does, and "In this
  scenario" — the story, what started it and what runs beside it, what comes before and after, its
  count — from the sources, never guessed.
- tree `How it runs` (`open_depth` 2): like Usage but every step, `detail` what it does, `figure` and
  `meta` as there, a repeating step's rounds and what repeats rerun (`warning` when everything), and
  each launch's capability level from `subagent-matrix` or "unstated".
- table `Skills`: Skill, Role, Started by; `details` the skill write-up.

### Write-ups

- **Skill:** stacked non-collapsible outline, `title` the skill, `description` what and why. Groups:
  "Summary" — Subagents ("~4 per run, more for sign-in or payment changes: 3 inspectors and 1 checker
  each round, plus 1 safety inspector for those changes", or "None") and Review rounds (count and
  what ends them, or "None, it runs once"); "How it runs" — per step "<n>. <step>", `detail`, and
  `points` per launch "<count> <role> read <scope> and <what they look for>", plus rounds on a
  repeating step; "Modes" — only for a multi-choice menu, what each choice changes.
- **Entry:** stacked non-collapsible outline, `title` its label, `description` what it does. Groups
  when non-empty: "Why subagents start" (each launch at or beneath it and what it catches) and "Good
  to know" (its condition, what later rounds rerun, scope another skill also reads, a count that grows
  with the change).

## Proposed flow

As Show, except:

- `topic` "Proposed flow", `subtitle` "Current <short commit> → proposed <ref>."; `references` link
  both commits, and each mapped skill and rule to the proposed side's file (current side's when
  removed). A changed, added, removed or inheriting skill's or rule's reference opens `details`: a
  `changes` section named for it, one item per recorded change, `current` and `proposed` holding each
  side, `links` to its file on each side. A skill that reads changed text with nothing changing for
  it stays a link.
- Every item that contrasts sides uses `current` and `proposed`, never one `detail` sentence (added:
  only `proposed`; removed: only `current`).
- `metrics`: the four Show metrics as "<current> → <proposed>" ("~25 → ~12"), detail what moved it.
- Pages: `Overview`, `Changed`, `Usage`.
  - Overview: table `What changed` (Page, Subagents per run and Loops as current → proposed, Change),
    rows opening that page's changes; changes `Skills and rules` (`counted`, groups "Skills",
    "Inherits", "Rules"; a removed or split rule names where its text went); notes naming unchanged
    pages.
  - Usage: table `Subagents per run` (changed person-started skills: Skill, Current, Proposed, What
    changed; most saved first); changes `Loops` (cap and rerun on each side).
  - Changed (`compare`): tabs `Changed flows`, one per mapped page in Show's order, each a diagram
    `Flow` of the proposed flow with removed parts left in, every node and edge (rules and `reads`
    included) marked `added`, `removed` or `changed`, `steps` saying what changed; a changes `What
    changed`; and tabs `How it runs` with `Proposed` and `Current`. A last tab `Rules` (only when a
    rule changed) holds changes `Rule moves`: `name` "<rule>: <section>", `group` the rule, `current`
    where it sat and what it held, `proposed` where it went or what it holds.
  - No Scenarios, Skills table, Rules page or per-category pages.

## Interrogation page

Right after `Overview`: `icon` `settings`, `rows`, `subtitle` what the interrogation is for ("Deciding,
step by step, which subagents are worth what they cost, so the skills start fewer without missing
what they catch."), `status` the open question count, `progress` "Questions decided" with detail
"<decided> of <total> decided" and one segment per question in asking order (`good` answered,
`warning` being asked, `next` before).

Then one `diagram` per skill a question concerns — the one being asked first, then an outline
`Decided so far` (each answer and what it changes, once there is one), then the rest in asking
order. A diagram holds the skill's steps joined by `then`, launches hanging off their step, and a
`runs` edge to a node for each skill with its own diagram here (`detail` what it does, `target` that
diagram's title). Its description says what the run does, never how to read it; `legend`
`[{tone: next, label: Still to ask}, {tone: warning, label: Being asked}, {tone: good, label:
Decided}]`. The questioned node is toned accordingly; its `details` is a stacked non-collapsible
outline: "What it does" (when the flow runs, what the step does), "Proposed changes" (each choice,
what it saves and could miss), "Recommended" (choice and why), and once answered "Decision" (the
user's words and what changes).
