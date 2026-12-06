---
name: storytelling
description: Create, audit or extend the story of any game, quest-based or not — premise, a concrete core the player can name and act on, motivated characters, world, and a story told through mechanics, environment, progression, events and quests — with short pitches the user approves before development, and arcs that resolve inside a frame that keeps the game open. Also turns a supplied Roblox chart study into three ranked original game ideas shown as a dashboard. Use when asked to develop or improve a game's story, characters or lore, or when a chart study is handed over for ideas.
short_description: 'Create or improve the story of any game, told through its play, with resolved arcs and room to continue.'
---

# Storytelling

Every game tells a story, quests or not: who the player is, what's at stake, who they meet, and what
changes because they played. Write a story players want to act in, not a synopsis over chores. Take
game facts from the current project, and keep proposed canon apart from implemented and playtested
content. The bar every story is held to is the [story criteria](references/story-criteria.md);
mode-specific rules are in [modes](references/modes.md).

Tell the story through channels the game already has (criteria, **Where the story is told**); a game
without quests never gets a quest system to carry it.

## Workflow

1. **Read the game.** Pick the mode: create, audit or extend. Read the durable canon and play
   through the real journey — first launch, onboarding, core loop, quests, rounds, events, dialogue
   and player-read text, character visuals, world layout, progression, ending, aftermath, revisits —
   before deciding what to keep; a late-game list or old synopsis isn't enough. Note audience, tone,
   player role, loop, story channels, scope, constraints, canon, what the game sells and the systems
   it has, which actions players repeat freely and how long a world takes, genre and setting, every
   game the user named, and implementation gaps. State assumptions; ask only about decisions that
   block the work.
2. **Define success** for this game before any pitch, character staging included (where and why
   enemies and NPCs are present, doing what, when visible and interactive, how the player meets
   them). An audit names concrete weak beats and contradictions with source pointers and keeps what
   works.
3. **Pitch.** Through `subagent-matrix` at its standard level, start three independent writers with
   the same brief from step 1 and the story criteria (installed path, read whole), each given a
   different starting angle (antagonist, rival, disaster, contest, or a different first world) and
   nothing else different. Each returns one **Direction pitch**, not beats, dialogue, art or schema.
   No writer sees another's pitch, and none is handed a twist. Writers don't edit game code.
4. **Review pitches.** One fresh reviewer (standard level) reads the criteria and judges each pitch
   only for engagement and main idea against **Concrete core**, **Room to continue**, **Fits the
   game's systems** and **Original and in the game's genre**, returning ACCEPT or REJECT per pitch
   with reasons, never a score alone. A merely fine pitch is rejected, and a suggested fix is held
   to the same gates. Replace each rejected pitch with a fresh writer on a new angle, given every
   reason so far, and review again — up to four rounds. With none passing after four, ask the user
   what to change before starting over.
5. **Ask the user.** Put only passing pitches to the user through the question tool, as plain
   pitches with a recommendation and each one's biggest risk, never in a file or dashboard. Only the
   user's own pick approves a direction; "none of these" starts a fresh reviewed round using what
   they said. Nothing below runs before approval.
6. **Develop and critique.** One worker develops the approved pitch into the structured proposal:
   frame and next two arcs, story channels per beat, and budgets (beat count, total player-facing
   words, per-line and per-conversation limits, progression range and unlock cadence, the
   antagonist's on-screen lines). One fresh critic (standard level) reads the criteria — **Critique
   checks** and **Proposal evaluation** above all — given only the developed story and the game
   facts, never the pitches or why one was picked. Apply confirmed findings; one you'd reject goes
   to `council` in Ask mode and its ruling is followed; a premise or climax change gets one more
   critic round. Record findings and dispositions.
7. **Polish** a complete story web and implementation map. Expand regions, routes or maps only when
   they give distinct playable beats, and put major worlds in the project's place or level
   boundaries; a scope proposal doesn't prove a map exists. Propose major characters' appearance and
   motion and compare the cast together: each recognizable without a nameplate, with cues beyond
   color, and variants where shared base assets look alike. An existing rig is a baseline, not a
   proposal. Separate essential from optional scope and keep the user's limits.
8. **Deliver or implement.** A design-only request returns proposed canon and an implementation
   plan. Authorized implementation goes through the game's existing content owners and skills,
   keeping rewards, gates, UI instructions, destinations, environment states, event schedules and
   recap text consistent. Verify first launch, onboarding, the playable sequence, ending and
   revisits, character arrivals, activities, interactions and departures included, and record
   proposed, implemented or playtested per beat with evidence; prose and generated art prove nothing
   playable. Update durable canon with appearances, staging, relationships, learned concepts,
   setups and payoffs, and preserved victories.

## Output

- A pitch is plain text. After approval, every worker and the orchestrator returns valid YAML per
  the [output schema](references/output-schema.yaml), filling every section with empty lists or
  explicit `unknown` rather than invented evidence.
- IDs are stable; relationships, beat prerequisites, story-web edges and setup/payoff links point at
  existing IDs.
- The final artifact carries selection rationale, rejected alternatives, critique findings with
  dispositions, concrete changes, unresolved risks and verification status. A verification check is
  pass, fail or unknown; a pass needs evidence and never claims playtested behavior for content not
  yet playtested.
- Return a short player-facing premise and send the full YAML as a file (`share-media`). Spoilers stay
  in the artifact, never in player-facing copy.

## Guardrails

- Every arc resolves its central question and earns its ending; future hooks never excuse an
  unfinished story, and each arc keeps the frame open (**Room to continue**).
- Extend the consequences of earlier victories. Never erase them, bring back a defeated threat
  without groundwork, or make the player's actions pointless; mark and justify any retcon.
- Length comes from meaningful developments, relationships, discoveries and varied play, never
  repeated errands, long exposition, arbitrary travel or word count.
- Audit candidly: keep names and mechanics that work, and recommend substantial changes where
  evidence supports them, with what each needs and its continuity consequences.

## Game ideas

For a supplied Roblox chart study: three ranked original new-game ideas. Story work for an existing
game uses **Workflow**.

- Work only from the supplied study file and the game records it lists; with none, return "a chart
  study file is required" and draft nothing. A genre, audience or theme the user named is fixed;
  every other product choice is decided and stated, never asked.
- Read the study, draft three ideas, list competing games and rank them as
  [game ideas](references/game-ideas.md) says. Then one fresh reviewer (`subagent-matrix`, standard
  level) checks the ranked set against the user's request and the study's evidence; carry its
  repairs.
- Show the set with `use-dashboard` as the reference's **Dashboard** says. The run ends at delivery:
  no approval question, no brief.
- When the user approves an idea in a later message, write one JSON game brief per `roblox-studio`'s
  game brief reference with that idea's facts and competing games, check it parses and holds every
  required field, and send it as a file. A change request revises the set and is reviewed again for
  what changed. Building the game is separate work the user starts.
