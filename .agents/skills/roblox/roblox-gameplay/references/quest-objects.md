# Quest Objects

An object that stands out as part of a quest — pieces to collect, a prop to inspect or use, a
quest-only character, a one-step marker — appears for a player only once that quest is active for
them, and stays after they finish it. Ordinary scenery and residents stay for everyone. A character
or object the story removes is hidden for that player from that beat until the story returns it,
quest object or not.

- Until its quest or step is active, the object is invisible and non-solid for that player and
  can't be touched, prompted or hit.
- The rule deciding when each object shows lives in one shared place that the builders and the
  saved world both read.
- Hidden wins over every other look change (fade, flicker, glow): those changes are held while
  hidden and applied on show.
- A collected piece hides through its own state, so collecting and quest gating combine instead of
  overwriting each other.
- A hidden object the world leads the player to gets a stand-in: an ordinary fitting object gated
  the opposite way, with no quest prompt (an empty bell frame holds an old bell until the step that
  brings the new one). Choose, build and report it as made, without asking.
- Features depending on the objects follow the same gate, such as a collect offer shown only while
  a reachable piece remains.

## Audit

Any change to quests or their objects lists every quest object with its gate from the shared rule,
whether a fresh profile can see it, and its stand-in where the world leads to it. Name every one
that is ungated, visible to a fresh profile, or missing its stand-in; fix and rerun until none. The
report carries that list — a statement that objects are gated is not an audit. A project audit tool
must check all of this; add what it lacks before relying on it.
