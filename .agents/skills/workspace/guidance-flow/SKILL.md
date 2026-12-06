---
name: guidance-flow
description: "Show how the guidance runs — skills and the rules they read — as a dashboard: per category, which skill invokes, launches or borrows from which, which rules each reads, where subagents start and how many; or interrogate a skill or flow with the user to cut subagent use that buys little; or compare current flows with a proposed set. Use when asked how skills or rules run, what calls what, where subagents spawn, to tune or interrogate a flow, or how a guidance change compares with what runs now. It never runs the workflows it shows."
short_description: 'Show how the skills and rules run, or interrogate a flow to tune it.'
---

# Guidance Flow

Maps the guidance as it runs: skills, and the rules they read (files under `.agents/rules/`,
`.agents/global.md`, and `.agents/project.md` where present). Read-only, apart from the dashboard
and the changes Interrogate's answers agree to: never invoke or dispatch a workflow it shows. Show
draws the current flow only; a proposal or recommendation appears only on request, as an outline
beside the flow.

## Modes

When the request picks none, ask through `interactive-skill`:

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

## Map (all modes)

1. **Sources.** Find the canonical skills and rules from the skills repository's checkout or the
   installed canonical links, never by assuming the working directory. Record repository, commit,
   any uncommitted file, the categories (the repository's own — category folders or its catalog —
   else chosen by kind of work: execution, review, delivery, guidance) and every rule file.
2. **Read the flows.** From each category's starting skills (those a person, or a skill in another
   category, starts), follow every invocation, launch and borrowed rubric, conditional ones
   included; read `subagent-matrix` for who each launch uses. Record every rule a skill cites (by
   name, file or section) with the section and lines, and how each rule loads (always, by `paths`,
   or only when cited) with its sections — rules nobody cites included. Cite the `SKILL.md` lines
   behind every claim. Split reading across at most two read-only readers (`subagent-matrix`), about
   half the pages each, none starting its own; one for one or two pages. Merging, checking claims
   and building stay with you.
3. **Structure.** Keep four connections apart: `invokes`, `launches`, `borrows`, `reads` — only
   `launches` starts an agent. Per launch: owner (the skill whose run starts it), role, capability,
   always or sometimes (always = on every run of its step), count per round, whether it recurs, and
   the scope it reads (diff, delta since last review, whole touched files, callers and siblings, an
   area, the repository). A count that depends on the work is what it grows with ("1 per finding",
   with any cap); a total is the usual figure plus what adds more ("~6, more per finding"), never a
   worst-case sum; no cap is a "No limit set" gap. Per skill: its steps in order, its review rounds
   (count, cap, what ends them, what a later round reruns), and every repair, wait or retry loop the
   same way, with its enclosing loop. These are structural counts, never time or cost.
4. **Recheck** the cited files before building: remap any that changed and never mix snapshots. A
   missing or changing source makes the map incomplete, and the page names the unknown connection.

## Show

Build the spec in [the page spec](references/pages.md) and deliver it with `use-dashboard` as a
subject that outlives the session (updating the page delivered for its `purpose`, or found by its
title). A request naming one skill or category builds Overview, Usage, Rules and only the pages it
reaches. Name anything incomplete in one line.

## Proposed flow

Compare the **current** flows (the freshly fetched default branch) with the **proposed** set the
request names (branch, pull request, commit, uncommitted edits; else the checked-out branch).

1. Map both, one reader per side. List skills and rules added, removed or changed (a rule moved into
   a skill is removed, naming where it went; a split rule is changed). Map every page that reaches a
   changed skill or cites a changed rule on either side, and every neighbor that only inherits —
   a skill reading a changed rule or citing a changed section. An always- or pattern-loaded rule maps
   to the pages whose steps its changed sections govern, never to every page.
2. Compare: added, removed or changed skills, steps, launches, loops, invocations, borrows, counts,
   scopes, caps — and decisions (who decides, acts or asks, keeps or removes, stops or continues,
   what a read rule requires), even when no count moves. Wording that changes none of these is no
   change. For rules, sections added, removed, changed or moved — a section whose requirements all
   land elsewhere is a move, never a removal beside an addition.
3. Lead with a summary page (`use-dashboard`'s **Summary pages**), each section only where
   something changed: `metrics` (at most four) of words loaded every session, by a code change and
   by a guidance change, and total words, each its percentage with before → after as detail;
   `paired` `chart`s of words and of cross-file citations per category; `flows` of each changed path, current beside proposed,
   with removed steps struck through and conditional ones dashed; a `table` of skills and rules
   added, removed, merged or moved, naming where each went. Then build the proposed-flow spec in the page spec as its own
   dashboard for the detail.

## Interrogate

Goal: cut subagents and reading that buy little in steps that run often. A rarely-firing step, or a
saving of a few subagents across a pull request, is not worth weakening what the step catches.

1. Scope from the user's words; else ask, choices "Every flow" then one per category page.
2. Map it. Pick every subagent launch and review loop in scope as a question (one shared by two
   pages is asked once; none skipped for lack of an apparent saving — keeping it is then the
   recommendation). Steps with no launch or repeat pass unasked, listed in one line. Pick all before
   asking the first.
3. Deliver the dashboard with the Interrogation page (page spec), republishing before each question
   and after each answer.
4. Ask one at a time, in run order, through the question tool, opening with "<n>/<total>". State when
   the flow runs and how often, what the step does (skill, step, subagents, what they read, rounds),
   and for a rule-reading step the rule and what its section requires — every fact read from the
   lines that state it. Choices: keep, plus one or two concrete changes (fewer subagents, narrower
   scope, a condition, fewer rounds, later rounds rerunning only reviewers a repair affects),
   recommended first with what it saves and could miss. Frequency drives the recommendation: a
   modest saving can win on a step that runs every task or round; a rare one (a trust-boundary
   security review, a plan review) is kept unless the change only removes reads that add no coverage.
5. Record each question in the task notes (`session-ledger`) when asked and its answer in the user's
   words.
6. Make each agreed change at once through `edit-skill`, all on one draft pull request opened with
   the first. Report per skill what changed and what was kept.
