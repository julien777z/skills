# Marble Elimination Ultimate playbook

Entries marked *unconfirmed* were seen once and need a deliberate test.

## Servers And Joining

| Server | What it is | Link opens it? |
|---|---|---|
| Lobby (main place) | Waiting area with leaderboards; groups players into the next match | Yes, by place or by server ID |
| Match (sub-place) | Private server running one match of many levels | No: error 524, "You do not have permission to join this experience" |

- Joining the main place lands in a random lobby that moves you into a match within seconds; it
  reaches the named player only by chance.
- Following the player works even into a match in progress (follow link in `roblox-studio`'s runner
  reference). The marble then counts as eliminated ("Waiting for party") until the match ends, then
  moves with the player to the same lobby and next match.
- Eliminated alone, the marble goes to a new lobby and match without the player; in the player's
  party, it stays and moves with them, needing no further follow.
- Presence (`presence.roblox.com/v1/presence/users`) gives the player's place and server ID; in a
  match, the match's.

## Controls

| Input | Effect | Status |
|---|---|---|
| none | Drops and falls on its own, but hangs near the top on water and open levels | confirmed |
| hold W | Moves the marble down through water and open levels; alone still finished near the back on several | confirmed helps, not enough alone |
| hold W + tap Space | Front group on most levels across two matches, near last on a few | unconfirmed: Space alone untested |
| A / D | No visible effect over 8 seconds | ruled out |
| Esc | Roblox menu with People list, Leave, Respawn | confirmed |
| Tab | No player list | confirmed |

The yellow triangle marks your marble; the bottom bar fills in finish order from the left; the
corner counter shows level and total, such as `13/49`.

## Power-Ups And Coins

- Item-box rows give a power-up to a marble rolling through; its icon stacks at the right edge and
  fires on its own (clicking does nothing).
- Black hole: a vortex pulling nearby marbles in and crushing those it swallows.
- Bomb: explodes in the power-up row or at the finish; source and effect unrecorded.
- Also seen, effects unrecorded: heart, drill, canister, fast-forward, magnet, weight, copy, spinner,
  sword, coin bag.
- Yellow squares are coins; each one you earn also rewards friends in the server. No shop found yet.

## Strategy

- A marble pinned on a side wall or caught in a peg cluster near the top falls to the back; levels
  with a wall near the drop are where runs are lost.
- Funnel levels with a narrow exit eliminate marbles left high.
- Underwater levels have finish lines top and bottom and slow everyone; a marble without input
  drifts last.
- Spiky mine levels: whether touching a mine costs anything is unrecorded.
- The pinball-table level is mostly luck (second to near last); the power-up row level is high
  risk.

## Pitfalls

- The yellow top-right button is the paid Donate button (Robux prompt): never press it.
- The green "+" only opens Invite Friends.
