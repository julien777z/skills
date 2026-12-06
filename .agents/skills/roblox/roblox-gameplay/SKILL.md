---
name: roblox-gameplay
description: Apply every time a Roblox game is modified, a bug fix as much as a feature — mechanics, progression, rewards, items, shops and prices, quest text, controls, presentation, UI and world content — and when deciding a flag or finding raised on such a change. Shapes a fun, readable loop with satisfying feedback and real progression, and has the agent fix whatever in the game reads wrong, art included, without asking, apart from the core loop or genre, anything players pay for, security, disclosure, authorization and what the user's own words decided.
short_description: 'Apply every time actively modifying a Roblox game, including mechanics, progression, rewards, controls, presentation, UI, and world content.'
user-invocable: false
---

# Roblox Gameplay

Keep the request's instructions, genre and core loop; make the affected player experience clear and
satisfying. A change need not add a feature, economy or pet system. Use `roblox-ui` for UI,
`roblox-worldbuilding` for world content, `roblox-characters` for NPCs, creatures and avatars, and
`luau` for Luau.

## Judge the game as a player meets it

- Judge every result from a capture or playtest, never from the brief, code or a report, whoever
  built it. Ask whether each thing in view makes sense in this world: it reads as what it is, a
  room's furnishings fit its purpose, a creature fits its area's level band, a label is readable,
  rules agree.
- Fix what reads wrong or would be better another way — art, asset, placement, control, balance,
  mechanic — in the same work, commit it with the task and report it with captures, named as new,
  never as a question or suggestion. A flag calling it a user question is answered by making it.
  Only the core loop or genre, anything players pay for, security, disclosure, authorization and
  what the user's words decided go to the user first.
- Before building anything new on screen (marker, label, number, outline, arrow, overlay), picture
  it in the scene at play distance in a busy moment (edited capture or runtime toggle). Prefer what
  the world already offers — the thing reacting when pointed at, a sound, a camera move, the
  existing HUD. Don't label what the player can act on directly, such as floating tags over doors.

## Feedback

- Fit the rhythm of success to genre, audience and mood; give an understandable first action and a
  visible result early, tied to longer goals. Never infer a fixed reward cadence or neurological
  effect from chart popularity; design themes are hypotheses.
- Scale visual, audio, motion and progress feedback to the action, attributed to it, never hiding
  targets, text or threats. No effect hides a combatant. Bound concurrent effects, clean them up,
  respect motion, camera-shake, contrast and audio preferences, and keep frequent feedback short so
  the next action stays available.
- An effect shows its mechanic (a speed boost trails behind the one hastened; an animal-named
  ability takes that animal's shape). An ability works as the named thing would: a known protector
  blocks the hit, a heal comes from something that heals, never a figure standing beside the player.
- Where quality varies, say how well it went (worded verdict, grade, medal). On failure, show why at
  that moment (who or what, which value fell short, how close) and keep any retry short and clear.

## First session

- The first action comes before anything a new player doesn't need yet: update notes, rules, daily
  rewards, events and offers wait until after the first success or until opened. Never queue
  several panels on join before the player has control.
- In an earn-and-spend game, onboarding carries one whole cycle: core action, payout, and a first
  purchase or upgrade within reach of it.
- New-player guidance is on by default and leads all the way to where the loop first pays; verify
  the cue stays visible across that gap, crowds included.
- Introduce each world mechanic (pickup, gate, board, ingredient) with a character line or one-time
  hint before the player meets it.
- At the end of a guided chain or unit (round, stage, level, published creation), hand off to the
  next step — card, line or existing cue — including newly unlocked tools or areas. Never end in
  silence.

## Text players read

Every line, quest text and thing name players read follows [player text](references/player-text.md):
the game's voice spoken to "you", nothing named before the player can place it, and names of things
players use, collect or fight that they can picture.

## Rewards and progression

- Show what was earned and why from authoritative outcomes. Prevent duplicate rewards on retries,
  repeated clicks and reconnects; a predicted hit never claims an unconfirmed reward. Never invent
  currency, misleading pickups or progress the game doesn't grant.
- Tie near-term actions to medium-term goals and milestones; vary tasks, pacing, encounters and
  scenery over a familiar core action. Don't stretch play with repetitive waiting or arbitrary
  travel; keep intentional anticipation, exploration and tactical pauses.
- An encounter never refuses to start because of player level; pace through level design. Each
  area's creatures and fights sit in the level band players have on first arrival, never above,
  enforced by a check. Opening areas and early quests show only the lowest enemy tier (star grade);
  higher tiers appear late, after mastery of the lower, enforced by a progression-order check.
- Progression speed is designed and measured in typical active play time, never calendar time —
  see [pacing](references/pacing.md).
- Show locked content where it is used with what unlocks it (silhouette, padlock, grayed move with
  its level, wins needed, a number readable on approach). The shown condition is the one checked,
  worded as a meetable requirement ("Rank 3 required"), never the gate kind ("Campaign"). Secret
  content may stay hidden or unnamed.
- Where possible, the world shows progress (cleared ground, growing structures, reacting NPCs,
  names on owned things), driven by authoritative state, bounded, consistent on rejoin and
  streaming.
- Quest objects are gated per player — read [quest objects](references/quest-objects.md) for any
  quest or quest-object change. Items, variants, shops and prices follow
  [items](references/items.md).

## Navigation and movement

- The current objective and next action are easy to find without covering play. Route cues follow
  traversable paths and hide during conversations, encounters and modal screens. Destination
  information survives streaming; camera and input are restored after a failed transition.
- Anything moving in view (walker, follower indicator, guide line) is drawn smoothly every frame on
  each client from server decisions, through one shared movement mechanism per kind of mover, never
  from timer-stepped or network-rate positions.
- Travel choices describe their real destination and action, reveal locked or unexplored places per
  the progression contract, and keep earned access. Transition effects are readable, bounded and
  reduced-motion compatible.

## Loading and arrival

Loading, arrival and interior entry follow [loading](references/loading.md): no unseen avatar falls
or dies, server authority holds, and nothing invents progress.

## Variety, play together, companions

- Repeated play offers different decisions (tactics, roles, discoveries, approaches,
  customization). Support solo and learning players and groups; reward visible cooperation before
  big goals complete.
- Where players can attack, block or take from each other, protect newcomers' first attempts: a
  truly safe spawn area, a short combat-off opening, or post-death protection.
- Companions only where they fit: a clear useful role, readable actions, character, and never in
  the way of controls, navigation, performance or the player's agency.

## Own marks and paid offers

- Assets for the game's own things (currencies, items, abilities, characters, factions, ranks,
  places) never resemble platform marks (currency, premium, logo) or another game's or brand's
  marks, even as a motif. Compare shapes, colors and motif before shipping and redesign lookalikes.
  The platform currency icon still marks real-money prices.
- A paid action never looks like free progression or help: its own shape and a price label, not
  just a color or badge, and kept off routes and controls guiding new players. A help, hint or "+"
  button does what it says for free or shows its cost before the press.

## Validate fun

Play the affected loop through ordinary controls: does a beginner see the next action, is success
visible and audible, do rewards match real state, does retry invite? Check normal pace and rapid
repeated successes (overlap, audio buildup, cleanup, performance); milestones stay distinct from
routine hits. Static checks can't establish enjoyment, and short playtests can't prove retention.
