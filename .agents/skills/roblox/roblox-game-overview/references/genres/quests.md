# Quest and Story Games

A main story in beats, side quests from characters, places to travel and foes to beat.

## Pages

- **Story.** A `tree` of chapter → quest → step; a quest entry's `meta` carries its kind (talk,
  duel, collect, use), experience and district ("duel · 120 XP · Harbor"), and where the audit found
  something its `tone` is `warning` and its `note` names the finding; children are what it asks
  (pieces with their districts, the foe a duel fields). A story-map `diagram` draws every quest in
  order, each side quest from what unlocks it and each dungeon or area from the step that opens it,
  each side quest's and place's node saying what it is in its `detail`. A setups-and-payoffs
  `outline` follows when the design document lists them, design ids replaced by quest names.
- **Quest dialog**, from its row in the table of quests: the staged picture; what happens (story
  summary and quest text); the giver and who is on stage, from the staging for that progress; world,
  district and place from the game's area lookup; asks and rewards, taught spells and items
  included; what unlocks it and what it unlocks; its audit findings; a source link; a neighbor
  `diagram` with the quests before and after and every side quest, spell or place it unlocks, each
  node linking to its source.
- **Worlds.** A `tree` of world → district → place (rooms, shops, dungeons, story landmarks, lore
  spots with text). A district's dialog, from its table row, has its view from above and the
  characters, quests and creatures found there; a place's has its interior, a shop's stock, a
  dungeon's rooms, weekly reward and chest.
- **Side quests.** A `tree` of district → chain → step, with a table row per chain and per step. A
  chain dialog has its picture, giver, unlock, steps, final reward and what it opens; step dialogs
  carry a main quest's facts.
- **Characters.** A `tree` by district; each character's table row opens a dialog with portrait,
  role, look and voice from the cast list, where they stand, how many places the story moves them,
  any shop, and their quests.
- **Creatures.** A `tree` of species, rare variants and unique foes with tier and health in `meta`;
  dialogs, from their table rows, hold a fight picture, where it fights, levels, each move with
  damage, target and accuracy, any signature move, and the win payout.

## Consistency

| Check | Compares |
| --- | --- |
| Places | Every quest and step target resolves to a point, encounter, collection or interaction, and its area matches any place word in the objective and text. |
| Givers | Each side quest's giver is a speaking character with a point, present when the chain is offered, in the chain's district. |
| Gates | Unlocks name real quests and chains with no cycle; each door or area opens on the step sending the player in or a prerequisite before it; staged fights and quest targets name each other. |
| Rewards | Every item, spell and currency a quest, chain, shop, level or collection gives is defined. |
| Reachable | Every chain unlocks from a quest the story reaches, every step's conversation exists, every collection piece is placed. |
| Order | The story document lists the game's beats in order with the same kind, target and reward; every staging window opens before it closes; the document's totals match. |

Match a place word against every area it can name (a district word against the district and its
rooms); a text naming several places passes when any holds the target. Read each flagged quest's
text and character lines before calling it a finding — a word can name the route. A finding quotes
the text, says where the game puts the target in the area names players see, and says why it
matters.
