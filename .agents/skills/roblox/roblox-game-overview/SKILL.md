---
name: roblox-game-overview
description: Build a dashboard that explains a Roblox game to someone who hasn't played it — what it is, its rules, how its quests, levels, rounds or areas connect, with pictures staged in the game — and audits its content for consistency. Use when asked for an overview, explainer, map or audit of a Roblox game; with no game named it covers the session's game. Run only when the user asks for it.
short_description: 'Explain and audit a Roblox game in a dashboard with pictures staged in the game.'
---

# Roblox Game Overview

A reader's map of one game, built from its source and rendered through `use-dashboard`. The source
is the authority: design documents are compared with it, never read in its place. Never save,
publish or commit the game's places or source, and never fix the game from this skill — report
findings.

## Scope

- No argument: the session's game — the current repository, its branch, project guidance and game
  skill. An argument names a game, repository or branch.
- A request for one part (one world) still gets Overview, How to play and that part's audit.

## Run order

1. Fetch the chosen branch and read it from a fresh worktree at the fetched head, never a checkout
   as it stands. Rebuild all text, dialogs, diagrams, tables and the audit from source every run.
2. Render and deliver the page at once with only the pictures the manifest still accepts.
3. Capture owed pictures in batches: lock an editor, capture, close and release, render into the
   same page. The next batch's lock waits until the pass ends.
4. After the last render, open the page through `use-browser` and read every page and at least one
   dialog of each kind whole. Any fix means another render and a full re-read.

## Read the game as data

- Load content the way the game does: where the repository runs modules outside the engine (a
  standalone test runner's module loader), load them from a script outside the checkout, with small
  stand-ins for engine value types and any network or build output generated first, and dump the
  tables to JSON (quests, staging, maps and areas, encounters, creatures, shops, items, abilities,
  progression). If unloadable, read the definition files.
- Call the game's own lookups (area of a position, character placement at a progress, an
  encounter's map) on the loaded modules; never reimplement them.
- Resolve places per map: a combined place can answer one map's point with another map's town.
  Resolve each point against its own map's areas, else that map's landmarks (nearest named room or
  gate).
- Read the design documents and game skill for summaries and intent, noting each disagreement with
  the source for the audit.

## Pages

In order: Overview, How to play, the genre's pages, Consistency.

- **Overview**: headline picture, a few plain sentences, the core loop as a `diagram` with numbered
  steps, a `table` of worlds or modes, at most four stat cards (more counts go in a card's detail
  line).
- **How to play**: rules as an `outline`, an `image` section per drawn rule picture, a keyboard and
  touch controls `table`, then progression and economy (levels, currencies, shops, inventory, daily
  and weekly activities).
- **Consistency**: a `table` of every check with items covered and result, each row opening its
  findings; a findings `outline` grouped by check, each naming its quest, round or stage, which
  `references` links; a source link at the commit read; short `notes` on how content was read. Page
  `status` in the warning tone while findings exist.

Genre: judge from how the game plays and how the source organizes content, and read every matching
file:

| Genre | Reference |
| --- | --- |
| Quests and story | [quests](references/genres/quests.md) |
| Minigame collections | [minigames](references/genres/minigames.md) |
| Tycoons and simulators | [tycoons and simulators](references/genres/tycoons-and-simulators.md) |
| Obbies | [obbies](references/genres/obbies.md) |
| Shooters and arena games | [shooters](references/genres/shooters.md) |

With no match, build pages from: the units of play, what each is made of, where it happens, who or
what is met there, and what connects them.

## Dialogs and text

- Only a `table` row opens a dialog, so each page whose `tree` lists entities (quests, side quests,
  characters, creatures, districts, minigames, stages, maps) follows it with a `table` of the same
  entities, one row each with key facts, whose `details` is the dialog; the tree shows nesting and
  opens none. Each picture embeds once, in its row's dialog. Every named entity a page mentions is in
  `references`, linked to its definition in the source at the commit read, so every whole-word
  mention links. Entities sharing a name get their own rows and tree entries with a distinguishing
  label.
- Every entity table and tree declares `filters` on the fields that group its entities (chapter,
  district, kind, world, tier), as columns and as `facets` on tree entries, in title case, each only
  while it holds more than one value. A list of more than ten entities with no such field adds a
  `range` filter on a number every entity has (stage number, level, price, health).
- A dialog is a `tabs` section with one tab: the picture as an `image`, facts as an `outline` named
  for the entity type, and a small neighbor `diagram` whose nodes link to their source through `url`.
- A picture appears once on the page; another dialog names it in a facts row linking to it.
- Check generated text before rendering: articles chosen from the value (a/an), counts agreeing
  with plurals ("1 other places"), doubled prefixes ("The The"), British spellings from the builder.
  Scan every spec string; verbatim game text keeps its spelling.

## Pictures

Pictures show what each part is about: the quest's real characters with props at its real place, a
round's arena mid-play, a stage from its checkpoint. Read [pictures](references/pictures.md) before
staging. Draw rules, resource curves and layouts no scene shows as clean SVG in the game's palette.
Compress captures to JPEGs about 900 px wide and 60–90 KB, keeping the page well under
`use-dashboard`'s size limit. Long capture runs may go to one worker (`subagent-matrix`) with the
owed scenes, manifest, lock procedure and output folder while the page is delivered.

## Render and deliver

Render through `use-dashboard` with the spec, page, pictures and manifest in the folder it gives a
dashboard that outlives the session, one stable page path so every render updates the delivered
page. Title "<Game> Dashboard"; it outlives the session, its `purpose` "Game overview
of <game>". Stop only processes this skill started in the runner and leave it idle after each
batch.

```markdown
**<Game> overview** — <link>

- Pages: <names in order>
- Pictures: <n> reused, <n> recaptured (<n> changed, <n> new, <n> rejected), <n> drawn; not captured: <scene ids and reasons, or "none">
- Audit: <n> checks over <n> items; <n> findings
  - <quest or part>: <one-line finding>
- Source read: <repository>@<commit>
```
