---
name: guidance-flow
description: "Show how the guidance runs — the skills and the rules they read — as a dashboard: one page per category of skills, taken from the skills repository or chosen by kind of work when it has none, each a diagram of which skill invokes, spawns or borrows from which and which rules it reads, where subagents start and how many, and a page of every rule with how it loads and which skills read it, read from the current canonical guidance; or interrogate a skill or a whole flow, asking the user about each substantial step with a recommendation for using fewer subagents to better effect, and applying what they agree; or compare the current flows with a proposed set of skills and rules. Use when asked how skills or rules run, what calls what, which rules a skill reads or which skills read a rule, where subagents spawn, for the flow of one skill or category, to review, tune or interrogate skill flows, or how a change to the skills or rules compares with what runs now. It never runs the workflows it shows."
short_description: 'Show how the skills and rules run, or interrogate a flow to tune it.'
---

# Guidance Flow

The map covers the guidance as it runs: the skills, and the rules they read. A rule is a file under
`.agents/rules/`, `.agents/global.md`, or `.agents/project.md` where the repository has one.

## Dependencies
- `interactive-skill`
- `use-dashboard`
- `edit-skill`
- `session-ledger`
- `subagent-matrix`

## Modes

When the request does not select a mode, offer this menu through `interactive-skill`.

```yaml
prompt: What do you want to do with the guidance flows?
kind: choice
choices:
  - id: show
    label: Show
    detail: build the dashboard of how the skills run and which rules they read
    aliases: [dashboard, map, view]
    when: the request asks how skills run, what calls what, which rules a skill reads, or where subagents start
  - id: interrogate
    label: Interrogate
    detail: walk a skill or flow with you, step by step, and tune it
    aliases: [configure, tune, review the flow, audit the flow]
    when: the request asks to question, configure, tune or change how a skill or flow runs
  - id: proposed
    label: Proposed flow
    detail: compare the current flows with a proposed set of skills and rules and show what changes
    aliases: [compare, diff, before and after]
    when: the request asks how a change to the skills or rules compares with what runs now
```

**Show** follows **Pages** and **Workflow**; **Interrogate** follows **Interrogate**; **Proposed
flow** follows **Proposed Flow**.

## Scope

Interrogate asks which flows to cover, when the request names none, with a menu built from the
categories **Pages** finds: every flow first, then one choice per category page, in page order.

```yaml
prompt: Which flows should I interrogate?
kind: choice
choices:
  - id: all
    label: Every flow
    detail: every category, most subagents first
  - id: <category>
    label: <the category's page title>
```

## Pages

After `Overview` comes `Usage`, the view across every skill
of where subagents start, what they read and how often review repeats, then `Rules`, every rule
with how it loads and which skills read it, then one page per category of skills, holding the
skills that category's flows run through and the rules they read. A skill sits on the page of its
category and appears on another only as a node that page's flow reaches.

- **The categories are the skills repository's own when it has them**: the grouping its skills are
  filed under, such as a folder per category in its skills directory, or the category its catalog
  or README gives each skill. Each becomes a page titled with the category's name as words, in the
  order the repository lists them, or alphabetically when it sets none.
- **When the repository has none, choose them by kind of work**, so each page follows one flow from
  the skill a person or workflow starts to where it hands over, such as execution (a task from plan
  to completion), review (the review loop before a merge), delivery (a draft pull request to its
  merge) or guidance (editing and delivering skills).
- A category whose skills invoke, launch and borrow nothing gets no page, and the Overview's
  `notes` name it in one line. Its skills still count in **Skills and rules mapped**, appear as
  nodes on the pages that reach them, and are named in the `Rules` table beside each rule they read.
- A page's starting skills are the skills in its category that no other skill
  in that category starts and that a person, or a skill in another category, starts.

A request that names one skill or one category builds `Overview`, `Usage`, `Rules` and only the
pages it reaches. Pages follow the categories as the sources stand when they are read.

## Workflow

1. **Locate the sources.** Find the current canonical skills and rules, from the skills
   repository's checkout or the installed canonical links, never by assuming the working directory
   holds them. Record the repository, the commit read, whether any source file is uncommitted, the
   categories **Pages** finds, and every rule file.
2. **Read each page's flow.** From each page's starting skills, read the entry points and follow
   every invocation, subagent launch and borrowed rubric the flow reaches, including conditional
   ones, such as a security review that runs only for some changes. Read `subagent-matrix`, its
   **Matrix** included, for who each launch the flow describes uses. Note, for every claim, the
   `SKILL.md` lines that state it.

   While reading a page's flow, record every rule a skill on the page reads: each rule its text
   cites, by name, by file or by section, such as "the GitHub rule's **Pre-Push Gate**", with the
   section cited and the lines that cite it. From each rule file's frontmatter and headings, record
   how it loads — always, when `alwaysApply` is true; by file pattern, with its `paths`; or only
   when a skill cites it — and its sections, each with what it governs in a few words. The agent
   running this skill reads the rule files' frontmatter and headings itself, once.

   The reading is split between at most two read-only subagents, launched under
   `subagent-matrix`, each taking about half the pages and reading them itself without starting
   subagents of its own. A scope of one or two pages takes one. Each returns, per page, the map
   facts, the rule citations and the `SKILL.md` lines that state them. Merging their maps, checking the claims and
   building the spec stay with the agent running this skill.
3. **Map it.** For each page, record the order, the choices, the parallel streams, the repair and
   rerun loops, and which skill owns each step. Keep four kinds of connection apart: one skill
   invoking another, one launching subagents, one borrowing another's criteria, and one reading a
   rule, recorded as `reads`. Invoking a skill, borrowing its rubric or reading a rule starts no
   extra agent. For each rule, record how it loads, its sections, and the skills that cite it with
   the section each cites; a rule no skill cites is still recorded, with how it loads. Record each subagent launch with its owner, role,
   capability, whether it always or only sometimes runs, how many run per round, and whether it
   recurs. A count that depends on the work is recorded as what it grows with, such as "1 per
   area touched" or "1 per finding", with the most the skill allows when it sets one, such as
   "1 per area, 3–6". A total shows the usual figure and what adds more, such as "~6, more per
   finding", never the most or a sum of every worst case, and a count with no limit is recorded as a
   "No limit set" gap. A launch always runs
   when it runs on every run of the step that starts it. When one skill
   runs another's phases, the launch belongs to the skill whose run starts it. These are structural
   counts, never measured time or cost. For each skill on a page, also record its own run in
   order: each step it takes, the subagents that step launches with how many and what they do, and
   its review rounds — whether it has any, how many it allows, what ends them, and what a later
   round reruns. Record every other loop the same way: a repair loop that fixes and checks again, a
   wait that polls until something finishes, and a retry, each with its cap, what ends it, what a
   repeat reruns, and the loop it runs inside, if any. For every launch, also record the scope each
   subagent reads: the change's diff,
   only what changed since the last review, the whole files it touches, related files such as
   callers and siblings, one area of the repository, or the whole repository.
4. **Recheck the sources** before building. When a file the map cites changed while you read, map it
   again; never show a mix of two snapshots as current. A change to a file the map does not cite
   leaves it standing, and links stay on the commit read. A source that is missing or still
   changing makes the map incomplete, and the page says which connection is unknown.
5. **Build the spec** for `use-dashboard`:
   - `title` `Guidance Flow Dashboard`, and `heading` with `title` the repository's full
     `<owner>/<name>` and `subtitle` "How the skills run and which rules they read, from
     <owner>/<name> at <short commit>.", with `references` linking the repository and the commit;
     every other mention of the repository on the page writes it the same way.
   - `metrics`: **Skills and rules mapped**, its `value` both counts, such as "62 skills · 14
     rules"; **Subagents in a typical task**, the usual figure for the run of
     the skill that carries a task from start to merge, or of the skill a person starts most often
     when none does, `detail` "from start to merge, before findings add more"; **Skills that start
     subagents**, `detail` "of <n> mapped"; and **Launches with no limit**, the "No limit set" gaps,
     `detail` "where usage can grow unchecked".
   - `Overview`, `layout` `rows`, read at a glance:
     - a `table` `By category` with a row per page and the columns Page, What it covers (a few
       words), Skills (the count on its page, a bare number), Subagents per run (the usual figure and what adds more, such as "~6, more per finding") and
       Loops (how many of each kind, such as "3 review · 2 repair · 1 wait", or "None"). Each row's
       `details` opens an outline of that page's loops, one item per loop titled "<skill>: <what
       repeats>" with `detail` its cap, then what ends it. The table never lists a
       page's skills: its page shows them. `filters`: Skills as a `range`;
     - an `outline` `Gaps in the sources`, `collapsed` true, its groups the kinds of gap — "No limit
       set", "No capability level", "Unclear who does it", "Unclear order or route" and "Other",
       each only when it has items — with one item per gap: `title` the gap in a few plain words,
       such as "Style reviewers have no maximum", and `detail` the skill it sits in, then one or
       two sentences on what is open and why it matters, with no line numbers;
     - `notes` `How to read the flows`, one line each for an invocation arrow, a launch arrow, a
       borrowed-rubric arrow and a `reads` arrow, from a skill to a rule it reads, as their labels
       show them, then one line naming each category left without a page.
   - `Usage`, `layout` `rows`, across every skill the dashboard maps:
     - a `tree` `Where subagents go`, `open_depth` 2, one root per skill a person starts directly,
       most subagents first. Skills a person starts that run one shared flow with the same counts,
       such as audits that each run one protocol, are one root labeled with the skill they share,
       its `detail` naming them. A root's `meta` opens with its figure, the subagents one run
       usually starts, everything beneath it counted, as a bare count, such as "~6", like every
       figure in the tree, then names what adds more, such as "~6 · more per finding and per area",
       or "~6 · fixed" when nothing does. The usual figure counts, for one
       round each, only launches whose every ancestor always runs, a skill a step runs only under a
       condition counting as one that does not; a count that depends on the work counts at its stated
       least, or at one. No figure sums a worst case across the whole graph, and none reads "0+": a
       range shows as its range, such as "2–4", and a count that only varies shows what it varies
       with, such as "1 per finding". Beneath a skill, its steps in order, labeled "<n>. <step>"
       with the same `meta` for what sits beneath them; beneath a step, each
       skill it runs, nested the same way wherever it runs so every total counts it, and each
       launch as an entry labeled with its role, `meta` its count, such as "3", "2–4" or "1 per
       finding", then its rounds and what it reads, such as
       "3 · up to 3 rounds · diff and whole touched files", and `detail` what the subagents do, what
       a later round reruns, the condition it runs under when it only sometimes runs, and what its
       entry write-up says. A launch that always runs is toned `warning`. A tree entry opens no
       dialog: a skill's write-up opens from its row in its category page's `Skills` table. A step with no subagents anywhere beneath it is left
       out, so the tree holds only where subagents start. Each launch carries `facets` Skill, its
       root's skill, and Always, "Yes" when it always runs and "No" otherwise;
     - a `tree` `Loops`, `open_depth` 2, one root per kind of loop the skills run, each only when
       one exists: `Review loops`, rounds of reviewers; `Repair loops`, fixing and checking again;
       `Wait loops`, polling until something finishes; and `Retry loops`. A root's `meta` counts
       its loops and the usual subagents a round starts. Beneath a root, each loop, labeled
       "<skill>: <what repeats>", most subagents first, `meta` "up to <n> rounds · ~<m> per round,
       more per <what>", or "no cap" when nothing bounds the rounds, and `detail` what ends it and
       what each later round reruns. Beneath a loop, what one round starts, as the launch entries
       above, and any loop that runs inside it, its counts multiplied by the outer loop's rounds.
       A loop is toned `warning` when its later rounds rerun everything rather than only what a
       repair touched, or when nothing caps it. Its `detail` closes with what its entry write-up
       says. Each loop carries `facets` Loop, its kind as one word, such as "Review", and Skill,
       the skill that runs it;
     - an `outline` `Overlapping scope`, one item per stretch of code more
       than one skill's subagents read in one run, whether the same scope or one that contains
       another, such as the diff and the diff with its callers, titled with that code and naming
       each skill and what it is doing when it reads it, toned `warning` when every one of those
       launches always runs; left out when nothing overlaps.
   - `Rules`, `layout` `rows`: a `table` `Rules` with a row per rule, the
     always-loading rules first, and the columns Rule (its name as words, such as `GitHub rule` or
     `Global rules`), Loads ("Always", "By file pattern" or "When cited"), Patterns (the file
     patterns it loads by, when it has any), Read by (the skills that cite it, or "No skill cites
     it") and What it governs (a few words), with `filters` Loads. Each row's
     `details` is an `outline` titled with the rule's name: a group "When to read it", when the
     rule's frontmatter says, holding one item with what it says, then a group "Sections" with one
     item per section of the rule: `title` the heading, and `detail` what the section governs in a
     sentence, then "Cited by" and the skills that cite that section.
   - Each category page, `layout` `rows`: a `diagram` `Flow` drawn in levels, as the work nests:
     every skill of the page's category is a node, and so is every skill the page's starting
     skills reach, at any depth, each joined to the skill that runs it, never to the starting skill
     when another skill runs it, such as a gate a review skill runs inside a task's completion step.
     A skill another declares as a dependency is joined to it by `invokes` when that skill runs it
     and by `borrows` when it only follows it, such as a rules skill a builder applies, and a
     category skill nothing runs, borrows or depends on stands alone. Each node is labeled with its name and given its
     role in a few words as its `detail`, and one node per launch hangs off the skill or subagent
     that starts it, such as a review a worker starts, labeled with the short name of the
     subagents it starts, such as `Draft reviewers`, with how many and how often, such as "×3 per
     round", in its `detail`. A skill several branches reach is one node with an edge from each.
     Work that runs in parallel streams, such as a task's guidance and source streams at
     completion, branches from the step that starts both. One node per rule the page's skills read is labeled with the rule's name as
     words, such as `GitHub rule` or `Global rules`, with what it governs in a few words as its
     `detail`. Edges are labeled `invokes`,
     `launches` (from the skill or subagent to its launch node), `borrows` or `reads` (from a skill
     to a rule it cites), and `steps` say in order how the work moves through them, level by
     level. A rule keeps the diagram readable by appearing once: one that most of the page's skills
     cite, or that loads always and none of them cites, such as the global rules, has a single
     `reads` edge from the page's first starting skill, and the `steps` say it applies throughout;
     a rule that loads by file pattern and that no skill on the page cites stays on the `Rules`
     page alone. Then a `tree` `Scenarios`, `open_depth` 1: two to four stories this work commonly
     meets, each one concrete run told in order, such as a review that finds nothing, a lens that
     finds a bug, or findings that keep coming for three rounds. A root names the story. Beneath it,
     what happens in run order: each round or step, such as "Review round 1", holding one leaf
     per subagent it starts, named for its role, such as "Reviewer"; and each event that changes
     the path, labeled with a short name such as "Unused import" and told in its `detail`, such
     as "Reviewer reports an unused import", toned `warning`, holding
     what it sets off — a validator, a fix, a fresh gate — with an outcome that settles it toned
     `good`. A step that starts none says "In process" in its `meta`, and a round that reruns fewer
     subagents says why, such as a lens retired or a slice the fix left untouched. Every node with
     subagents beneath it has `meta` their count, so each root's count is the sum of its leaves,
     and a node with none beneath it, a story included, shows no count. Every entry below a story
     has a `detail` saying what that kind of subagent, round or step does and its place in the
     story, and `facets` Story, its story's name: for a subagent, the step that started it and the subagents running alongside it;
     otherwise what it is part of and why it is there; and what comes before and after it in the
     run; the counts and conditions come from the sources, never from a guess. Then a
     `tree` `How it runs`, `open_depth` 2, one root per skill the page's work starts
     from, nested as the Usage tree is but with every step, each with `detail` what it does and
     `meta` the usual subagents beneath it when there are any and what adds more, and, on a step that repeats, an entry
     saying how many rounds and what each repeat reruns, toned `warning` when it reruns everything;
     its entries' `detail` carries what the same write-ups say. A launch's entry here also names in its `meta`
     the capability level its subagents run at, from `subagent-matrix`, or says it is unstated.
     Each step and launch carries `facets` Skill, its root's skill, and Step, its step's number.
     Then a `table` `Skills` with the columns Skill, Role and
     Started by ("A person", "A skill" or "Both"), with `filters` Started by, and `details` holding
     each row's skill write-up, so clicking a skill opens it.
   - **Filters**: each section's `filters` name the facets or columns given for it above, a facet
     as written, such as Skill or Loop, declaring each only while its field holds more than one
     value across the section, apart from a `range` filter, such as Step, which is always kept; a
     tree or table of more than ten entries needs one.
   - **Every label is the short name of what it marks**, and so is the title of the dialog it
     opens, such as `Draft reviewers` or `Style lens`. A count, condition, source or
     explanation goes in the entry's `meta`, `note` or `detail`, never in its name,
     and a name is never cut short to fit.
   - **Skill write-up**: the dialog a reader opens to learn what a skill does and how it spends
     subagents and rounds. An `outline`, `title` the skill's name. Each item is a
     label beside a fact that teaches something; an item with nothing to say is left out. Its
     groups:
     - "Summary": "What it does", what the skill does and why, in one or two sentences;
       "Subagents", the usual figure one run starts, what adds more and who they
       are, such as "~4 per run, more for sign-in or payment changes: 3 inspectors and 1 checker
       each round, plus 1 safety inspector for those changes", or "None"; and "Review rounds", how
       many and what ends them, or "None, it runs once".
     - "How it runs": one item per step in order, labeled "<n>. <step>", `detail` what happens,
       then what that step spends, one sentence per launch, "<count> <role> read <scope> and
       <what they look for or produce>", and, on the step that repeats, how many rounds, what ends
       them and what each repeat reruns.
     - "Modes", only for a skill whose menu declares more than one: one item per choice, its
       label beside what it changes about the subagents, rounds or steps.
   - **Entry write-up**: what a tree entry's `detail` adds after what the entry does, each only
     when it has something to say: why subagents start, what each launch at or beneath the entry
     exists to catch or produce; and what a reader tuning the flow should know, such as the condition that starts a launch, what a later round reruns, a scope
     another skill also reads in the same run, or a count that grows with the size of the change.
   - `references` hold one entry per mapped skill and one per mapped rule: `text` the skill's name,
     or the rule's name as words, exactly as the page's text writes it, and `url` its whole
     `SKILL.md` or rule file at the commit read. A skill or rule named anywhere in a tree, an
     outline, a diagram's `steps` or a `changes` item is then a link, so every such text writes the
     name in that one form, and text that does not mean a skill or rule avoids a word that is one's
     name, such as "progress", which would link it; outline items carry no `links`.
6. **Deliver** through `use-dashboard`, as a dashboard of a subject that outlives the session, its
   ledger `purpose` "Guidance flow of <owner>/<name>", so the page already delivered for that
   purpose, or found by its title, is updated when this session can update it. Name what is incomplete, if anything, in one line.

## Proposed Flow

Compare two sets of skills and rules: the **current** flows, the default branch as freshly fetched, and the
**proposed** flows, the set the request names — a branch, a pull request, a commit, or the
checkout's uncommitted edits — or, when it names none, the checked-out branch. The page answers one
question: what would change in how the skills run and which rules they read. It shows the change, not two whole dashboards.

1. **Map both sets** as **Workflow** steps 1 to 4 do, recording each set's repository, commit and
   uncommitted state. List the skills whose package differs between them, with the skills added and
   removed, and the rules whose file differs, with the rules added and removed. A rule whose text
   moved into a skill is listed as removed, with where it went; a rule split into several files is
   listed as changed, with the new files. Map every page whose flow reaches one of those skills,
   through an invocation, a launch or a borrowed rubric, or cites one of those rules, on either
   side, so a caller whose totals the change moves is mapped too; on the current side, read only
   those pages. **A neighbor that only inherits is mapped as well**: every skill that reads a
   changed rule or cites a changed section of a skill appears on its page with what changes for
   it, found from the citations **Workflow** step 2 records and from the readers a scope statement
   the invocation supplies for the change lists. A changed rule that loads always or by file
   pattern maps to the pages whose steps its changed sections govern — the steps that make the
   decision a section changed, found by that decision's subject — whether or not a skill there
   cites it, and never to every page because it loads everywhere.
   Split the reading by side between at most two read-only readers, one current and one proposed.
2. **Compare the maps.** For each skill on a mapped page, record what was added, removed or changed:
   a skill, a step, a launch, a loop, an invocation or a borrow, a count, a scope or a cap, or a
   decision: what an agent decides or does at a step, though no launch, loop or count moves, such
   as who decides, whether it acts or asks, keeps or removes, stops or continues, or what a rule
   the step reads requires of it. A change of wording that changes none of these is no change. An
   inheriting skill's record names the step that reads the changed text and what that step
   decides on each side, or that nothing changes for it. For each changed rule, record the sections
   added, removed, changed or moved, and the skill or rule each moved to; a section whose
   requirements all arrive elsewhere is a move, never a removal beside an addition.
3. **Build the spec** as **Workflow** step 5 does, with these differences:
   - `title` `Guidance Flow Dashboard`, `heading` with `title` "Proposed flow" and `subtitle` "Current <short commit> →
     proposed <ref>.", and `references` linking both commits beside the entry per mapped skill and
     rule, which links to the proposed side's file, or to the current side's for one the proposed
     side removed. Each added, removed or changed skill's row in the Overview's `Skills and rules`
     table opens `details`: a `changes` section titled with the skill's name, one item per change
     step 2 recorded for it — each step, launch, loop, invocation, borrow, count, scope, cap or
     decision. A skill that only inherits a change opens the same `details`, with one item per
     inherited decision. Each added, removed or changed rule's row opens `details` the same way: a
     `changes` section titled with the rule's name as words, one item per section step 2 recorded
     for it, saying what the current side holds and where the proposed side puts it.
   - Every `changes` and `outline` item on the page that says what the current side does and what
     the proposed side does instead writes its `detail` as "Current: <what the current side does> ·
     Proposed: <what the proposed side does instead>", never as one sentence that blends them: an
     added item gives only the Proposed part, a removed one only the Current part, and anything that
     belongs to neither side follows them.
   - `metrics`: the four **Workflow** names, each `value` "<current> → <proposed>", such as "~25 →
     ~12", and `detail` what moved it in a few words.
   - The pages run in this order: `Overview`, `Changed`, `Usage`.
   - `Overview`: a `table` `What changed` with a row per mapped page and the columns Page,
     Subagents per run (current → proposed), Loops (current → proposed), Changed (the count of its
     skills added, removed, changed or inheriting a change, a bare number, filtered as a `range`)
     and Change (a few words),
     each row's `details` an outline of that page's changes, changed rules included; one `table`
     `Skills and rules` with the columns Name, Kind and What changed, one row per added, removed or
     changed skill, of Kind "Skill", per skill that only inherits a changed decision, of Kind
     "Inherits", and per added, removed or changed rule, of Kind "Rule", each with what changed in
     one sentence, a removed or split rule naming where its text went, `filters` Kind, and
     `details` as above; and
     `notes`
     naming in one line the pages with no change, which the `Changed` page leaves out.
   - `Usage`: a `table` `Subagents per run`, one row per skill a person starts that changed, with
     the columns Skill, Current, Proposed and What changed, most subagents saved first; a `changes`
     section `Loops`, one item per loop added, removed or changed, its `detail`'s Current and
     Proposed parts the cap and what a round reruns on each side.
   - `Changed` holds one `tabs` section `Changed flows`
     with a tab per mapped page, labeled with the page's name and in the order the Show dashboard orders them, so the
     reader moves between the changed categories on one page. Each tab holds a `diagram` `Flow` of
     the proposed flow with the current flow's removed parts left in, each node and edge, rule
     nodes and `reads` edges included, carrying
     `change` `added`, `removed` or `changed` and no `change` when unchanged, with `steps` saying
     what changed in order; then a `changes` section `What changed`, one item per change the diagram
     marks; then that side's **Workflow** `How it runs` tree for each side, titled `How it runs,
     proposed` and then `How it runs, current` with `collapsed` true, since a tab holds no tabs of
     its own, so the reader opens the current side only when comparing. After
     the category tabs comes a tab `Rules`, left off when no rule changed, holding a `changes`
     section `Rule moves`: one item per section step 2 recorded, `name` "<rule>: <section>", and
     `detail` where the section sits and what it holds as its Current part, and where it moved or
     what it holds instead as its Proposed part. Scenarios, the `Skills` table, the `Rules` page and a page per category are left out.
4. **Deliver** as **Workflow** step 6 does, as its own dashboard beside the one Show builds, its
   `purpose` "Proposed guidance flow of <owner>/<name>".

## Interrogate

Walk a skill or a flow with the user and change what they decide should change. The goal is to cut
excess usage: subagents and reading that buy little, in steps that run often. A step that fires
rarely, or a saving of a few subagents across a whole pull request, is not worth weakening what the
step exists to catch.

1. **Set the scope.** Context the user gives — a skill, a category, a concern such as review
   rounds — sets it. With none, ask the **Scope** menu.
2. **Map it** as **Workflow** steps 1 to 4 do, recording every launch, its scope and condition, and
   every review loop with what a later round reruns.
3. **Pick the steps worth a question.** A step is worth one when changing it would change how many
   subagents start, how much they read, or what a review can miss: a launch, a review loop and what
   its later rounds rerun, a scope wider than the step's job, a scope another skill reads in the
   same run, or a launch that always runs where a condition would do. So every subagent launch and
   every review loop in scope gets its own question, a launch two pages share asked once; none is
   skipped because no saving is apparent, since keeping it is then the recommended choice. Every
   step that starts no subagent and repeats nothing passes without a question, and the report lists
   them in one line. Every question is picked before the first is asked, so the progress bar
   shows the whole set from the start.
4. **Show the questions on the dashboard.** Deliver the dashboard as **Workflow** steps 5 and 6
   build it, with a page `Interrogation`, `layout` `rows`, right after `Overview`. The heading's
   `subtitle` says what the interrogation is for, such as "Deciding, step by step, which
   subagents are worth what they cost, so the skills start fewer without missing what they catch."
   The page's `status` is the count of questions still open, and the dashboard's `progress`, shown
   on `Overview`, counts how many are decided: `label` "Questions decided" and `detail`
   "<decided> of <total> decided", with one segment per question in the order they are asked,
   toned `good` once answered, `warning` while asked and `neutral` before. The page holds one
   `diagram` per skill a question concerns, the skill being asked about first so its flow opens
   the page, then an `outline` `Decided so far` listing each answer and what it changes once there is
   one, then the other skills in asking order. A diagram holds that
   skill's steps in order, joined by `then` arrows, with each step's launches hanging off it and a
   `runs` arrow to a node for each skill it runs that has a diagram of its own on the page, its
   `detail` what that skill does in a few words, so the questioned
   step is seen beside the rest of the run and where it hands over. The node a
   question concerns — the launch it questions — carries a `badge` labeled with the question's
   place, such as "Question 3", toned `neutral` before it is asked, `warning` while it is asked and
   `good` once answered. After the diagrams, a `questions` section `Questions` holds one item per
   question in asking order: `question` the question, `context` two points, when the flow runs
   and what the step does now, and, while it is `open`, `options` each choice with what it saves
   and what it could miss and `recommendation` the choice and why; once answered, `status`
   `answered` with `answer` the user's words and what changes, and no `options` or
   `recommendation`. Publish the page before each question, with that question's
   badge `warning`, and again after its answer, with the badge `good`, so the page always shows
   where the conversation is.
5. **Ask one question at a time, in the order the run reaches them** — skill by skill, and within a
   skill from its first step to its last — through the question tool, and wait for its answer before
   asking the next. Each question opens with its place and the sequence's total, as the global
   rules' **Asking the user** says, beside the page's highlighted node. Each says when the flow
   runs — what starts it and how often in a task, such as "once per pull request, when its task
   finishes, and again for each follow-up" — then what the step does in a sentence: the skill and
   step, how many subagents, what they read and for how many rounds. How often the step runs decides
   the recommendation, never whether it is
   asked: for a step on every task, pull request or round, a change that saves a modest number of
   subagents can be the recommended choice; for one that fires rarely, such as a security review of
   trust-boundary code or the review of a plan, keeping it is recommended unless the change only
   removes reads that add no coverage. Every fact it states is read from the lines that state it
   before it is asked, so a question never rests on a repeat or a gap the sources do not have. A
   question about a step that reads a rule names the rule and what its cited section requires of the
   step. Its choices are keeping it as it is and one or two concrete changes, such as fewer
   subagents, a narrower scope, a condition on the launch, fewer rounds, or later rounds that rerun
   only the reviewers a repair affects. The recommended choice comes first, with its reason in what
   it saves and what it could miss.
6. **Record every question** with `session-ledger` as a `question` entry when it is asked, with
   its options and recommendation, and mark it answered with the user's words.
7. **Make each agreed change as soon as it is answered** through `edit-skill`, on one draft pull
   request every answer of the interrogation joins: push the first change and open the draft then,
   never holding it until the remaining questions are answered. Report per skill what changed and
   what was kept.

## Guardrails

- Never invoke or dispatch a workflow the dashboard shows, apart from the read-only readers step 2
  launches under `subagent-matrix`; reading the sources, skill and rule files alike, is the whole
  job of Show, and of Interrogate until the user answers.
- Show draws the current flow only. A proposed change, or a recommendation, appears only when the
  request asks for it, as an outline beside the flow, never drawn into it.
