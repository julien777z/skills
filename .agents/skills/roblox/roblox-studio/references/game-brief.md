# Game brief

The input contract for building a game from an approved idea: one JSON file of product facts. It
holds no implementation (scripts, services, data models, instance names, architecture); those are
the builder's. Every field is required unless marked optional; lists hold at least one entry.

| Field | Holds |
| --- | --- |
| `title`, `logline` | Working title; one sentence on what the game is |
| `genre` | `{primary, secondary?}` |
| `audience` | `{ages, players, devices, session_minutes}` |
| `tone` | The mood kept, and what it never becomes |
| `player_fantasy` | Who the player gets to be |
| `core_loop` | `[{step, detail}]` until the loop repeats |
| `modes` | Optional `[{name, detail, when}]` |
| `story` | Optional `{premise, player_role, characters: [{name, role}], arc: [{chapter, goal}], ending}` |
| `world` | `{setting, areas: [{name, purpose, landmark}], look}`, areas in reach order |
| `first_session` | `[step]` from spawn until play is the player's own |
| `progression` | `{short_term, medium_term, long_term, collection?}` |
| `social` | `{party_size, interaction, solo}` |
| `monetization` | `{model, offers, rules}` |
| `accessibility`, `saving`, `success_signals` | Lists of requirements, save rules (including failure), observable outcomes |
| `scope` | `{first_release, later, excluded}` |
| `competitors` | `[{name, url, overlap, difference}]` |
| `open_questions` | `[question]` or `[]` |
| `evidence` | Optional `[{claim, source}]` |

## Building from a brief

Read the whole brief before planning. Build `scope.first_release`; follow `tone`, `audience`,
`social`, `monetization` and `accessibility` as requirements; `scope.later` and `scope.excluded`
are not built. An `open_questions` entry goes to the user only when it concerns the core loop or
genre, what players pay for, security, disclosure or authorization; decide every other entry, and
every unstated product fact, yourself under `roblox-gameplay`.
