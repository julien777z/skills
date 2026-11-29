---
name: storytelling
description: Create, audit, or extend the story of any game, quest-based or not, with short direction pitches the user approves before any full development. Covers the premise, a concrete core the player can name and act on (plain stakes, an escalating goal, the next conflict arising), motivated characters, the world, and the story told through the game's mechanics, environment, progression, events and moments as well as quests, with playable story moments, a connected story web, and arcs that each resolve inside a frame that keeps the story open to continue, so the game can grow. Also propose three ranked, rich and original new-game ideas grounded in the latest Roblox chart study's trends, what players love and its gaps, shown as a dashboard and, once one is approved, written as a game brief file for building it. Apply when asked to develop or improve a game's story, premise, characters or lore in any genre, or for a new game idea, pitch or brainstorm; support world and map expansion when the narrative needs it.
short_description: 'Create or improve the story of any game, told through its play, with resolved arcs and room to continue.'
---

# Storytelling

Every game tells a story, even one with no quests: who the player is, what is at stake, who they
meet, what the world is, and what changes because they played. Create a story players want to act
in, not a synopsis pasted over chores. Work across genres; obtain game-specific facts from the
current project. Distinguish proposed canon from implemented and playtested content.

## Dependencies

- `subagent-matrix`
- `council`
- `roblox-gameplay`
- `share-media`
- `review-proposal`
- `use-dashboard`
- `roblox-studio`

## Where the story lives

Tell the story through what the game already does, as the [story criteria](references/story-criteria.md)'s
**Where the story is told** says: its mechanics, environment, progression, events and moments,
characters and the text players read, and its quests when it has them. A game with quests also
follows the [quest reference](references/quests.md). A game without quests is never given a quest
system to carry its story.

## Workflow

1. Establish mode: **create** for a new story, **audit** for an existing story, **extend** for a completed arc receiving new scope. Read the durable canon and the actual first-launch flow, onboarding, core loop, quests where the game has them, rounds, events, dialogue and other player-facing text, character visuals, world layout, progression, ending, aftermath, and revisits. Follow the complete player journey before deciding what to preserve or revise; a late-game content list or previous synopsis is insufficient. Record the audience, tone, player role, gameplay loop, the channels the game can tell a story through, scope, constraints, existing canon, what the game sells and the systems it already has, which actions players repeat freely and how long a world takes, the game's genre and setting and every game the user named, in whatever role, and known implementation gaps. State reasonable assumptions; ask only for decisions that materially block the work.
2. Read the [story criteria](references/story-criteria.md) and [mode criteria](references/modes.md), and the [quest reference](references/quests.md) when the game has quests. Define what success means for this game before comparing pitches. Include character staging: where and why enemies and NPCs are present, what they are doing, when they become visible or interactive, and how the player meets them. In audit mode, identify concrete weak beats and contradictions with source pointers, then preserve what already works.
3. **Propose directions as short pitches first.** Invoke `subagent-matrix` at its standard capability level for **three independent narrative subagents**, each with the same brief and source reading list: the audience, tone, player role, gameplay loop, the game's story channels, scope, constraints, existing canon, what the game sells and the systems it already has, which actions players repeat freely and how long a world takes, and the game's genre and setting and every game the user named, in whatever role, all from step 1, and the story criteria's **Concrete core** bar and the two gates beside it in **Direction pitch**, **Fits the game's systems** and **Original and in the game's genre**. Give each a different assigned starting angle — such as a different kind of core (an antagonist, a rival, a disaster, a contest) or first world — and nothing else that differs, so three readers of one audit do not converge on the same idea. Record every proposal worker's `subagent-matrix` **Output** dispatch line with its pitch. Each returns one **Direction pitch** as the [story criteria](references/story-criteria.md) define it, never a full proposal: no beats, dialogue, art or schema. Do not give them other pitches or prescribe the winning twist. Queue work if concurrency is limited. Their scope is story pitches, not concurrent edits to game code. When a required proposal worker cannot launch, apply `subagent-matrix`'s launch fallback for its candidate.
4. **Review the pitches for engagement and the main idea only, then put them to the user.** Invoke `subagent-matrix` at its standard capability level for up to three fresh reviewers, recording each one's `subagent-matrix` **Output** dispatch line with its review and applying the launch fallback when it cannot launch. They receive the writers' brief and read the pitches for how engaging each is and what its main idea is, against the **Concrete core** bar, **Room to continue**, **Fits the game's systems** and **Original and in the game's genre**, and hold a fix they suggest to the same gates; consistency, pacing, onboarding and budgets wait for approval. **Each reviewer returns ACCEPT or REJECT for every pitch, never a score alone**, and a pitch that is merely fine, one that would not keep the audience playing, is rejected. A REJECT naming a gate the pitch fails rejects it outright; otherwise a pitch passes on a majority of ACCEPTs. Each rejected pitch is replaced by a fresh writer with a new angle and every reviewer reason and suggested fix given so far, and each round's replacements go to up to three fresh reviewers the same way, until three pitches pass or four review rounds have run, usually after one or two. A pitch that never passed is never among the pitches put to the user; when four rounds end with none passing, the user is asked, with the reviewers' reasons, what to change before a fresh loop of up to four rounds. Put the pitches that pass to the user as plain pitches with a recommendation, each in its few lines and not in a file or dashboard, through the question tool as the global rules' **Asking the user** says, with each one's biggest risk stated honestly. The user's own pick approves a direction; "none of these" starts a fresh short round, reviewed the same way, that uses what they said was wrong; an agent's own preference never approves one. **Nothing below runs before that approval.**
5. **Develop the approved direction, then attack it before polishing.** One worker develops the pitch into the structured proposal below, with its frame and next two arcs, the story channels each beat uses, and the measurable budgets from the [story criteria](references/story-criteria.md): beat count, total player-facing words, per-line and per-conversation limits, the progression range and unlock cadence, and, where the story has an antagonist, its on-screen lines. Then invoke `subagent-matrix` at its standard capability level for one fresh critic subagent, recording its `subagent-matrix` **Output** dispatch line with its findings and applying the launch fallback when it cannot launch. Give it only the developed story, the story criteria, the quest reference when the game has quests, and what the game sells, the systems it already has, which actions players repeat freely and how long a world takes from step 1, never the pitches or the selection rationale. It plays the story twice — as the audience's youngest player who reads only each conversation's first line, and as a player who reads everything — and runs the criteria's **Critique checks** and **Proposal evaluation**. It returns every failing beat and line with a concrete rewrite. Apply each confirmed finding to the story; a finding you would reject goes to `council` in **Ask** mode and its ruling is followed; a finding that changes a premise or the climax gets one further critic round on the revised story. Record findings and their dispositions with the selection.
6. Polish a complete story web and implementation map. Expand regions, routes, worlds, or maps when they give the story distinct playable beats. Propose major characters’ appearance and motion and compare the cast together: identify how each is recognizable without a nameplate, including non-color cues, and specify variants where shared base assets make different characters look alike. Existing rigs are a baseline to evaluate, not an appearance proposal. Then identify required environment, art, systems, dialogue, and progression changes, separate essential scope from optional scope, and preserve explicit user limits. A scope proposal is not proof that a map exists. Separate major worlds into the project's established place/level boundaries.
7. In create/audit/extend design-only requests, return the proposed canon and implementation plan. When implementation is authorized, apply the selected improvements through the game's existing content owners and applicable implementation skills. Keep rewards, gates, UI instructions, destinations, environmental states, event schedules, and recap text consistent. Verify the actual first launch, onboarding, playable sequence, ending, and revisits, including character arrivals, activities, interactions, and departures from the player's normal approach. Record proposed, implemented, and playtested status per beat or feature with evidence; prose and generated art do not prove playable implementation. Update durable canon with appearances, staging, relationships, learned concepts, setups/payoffs, and preserved victories so future audits can read the full story.

## Game ideas

Use this when the request asks for a new game idea, a pitch for a game or a brainstorm of what
might work. Story pitches for an existing game use **Workflow** instead.

Work from the latest Roblox chart study: its study file's synthesis and the game records it lists.
An invocation that supplies a study file uses it. With none supplied, ask the user through the
question tool to run `/research-games idea`, which reuses a study from the last 30 days or runs a
passive one first and then brings it here, since that research runs only when the user asks for
it. A genre, audience or theme the user names is fixed; every other product choice, such as the
audience, tone, scope and first release, is decided here and stated, never put to the user as a
question.

1. **Read the study, draft three distinct, original ideas**, **list each one's competing games**
   and **rank them**, as the [game ideas reference](references/game-ideas.md) says.
2. **Run `review-proposal`** on the ranked set, with the user's request as its intent and the study
   file as its evidence, and carry its repairs into the drafts.
3. **Show the set with `use-dashboard`**, laid out as the reference's **Dashboard** says.

The run ends once the dashboard is delivered: it asks no approval question and writes no brief.

**When the user approves an idea**, in their own words in a later message, write its game brief:
one JSON file following `roblox-studio`'s game brief reference, holding that idea's facts and its
competing games. Check that it parses and holds every required field, and send it to the user as
a file. A request for changes revises the set and returns to step 2 for what it changed. Building
the game is separate work the user starts with that file.

## Output

A pitch is plain text in the pitch's fields. Once a direction is approved, each subagent and the orchestrator returns valid YAML using the [output schema](references/output-schema.yaml). Populate every section; use empty lists and explicit `unknown` values rather than inventing evidence. IDs are stable within the artifact, and character relationships, beat prerequisites, story-web edges, and setup/payoff links reference existing story IDs. A proposal may leave `selection` empty; the final artifact includes selection rationale, rejected alternatives, critique findings and their dispositions, concrete changes, unresolved risks, and verification status. Return a concise player-facing premise, and send the full YAML as `share-media`'s **A file the user should see reaches them where they read** bullet requires. Keep spoilers in the artifact rather than accidentally revealing them in player-facing copy.

## Guardrails

- Every arc resolves its central dramatic question and earns its emotional ending. Future hooks do not excuse an unfinished current story, and each arc keeps the frame open as the criteria's **Room to continue** says.
- Extend consequences of previous victories; do not erase them, resurrect a defeated threat without groundwork, or retroactively make the player's actions pointless. Mark any proposed retcon and explain its necessity.
- Story length comes from meaningful developments, relationships, discoveries, and varied play—not repeated errands, long exposition, arbitrary travel, or word count.
- Audit candidly. Preserve names and mechanics when they work; recommend substantial changes when evidence supports them, with what each requires and its continuity consequences.
