---
name: publish-to-roblox
description: Publish the game the session has been building to its Roblox experience so the user can play a recent build. Runs unasked to the project's staging experience whenever a batch of work reaches a milestone, and whenever the user asks to publish. Publishes to production only when the user's request names it.
short_description: 'Publish the session’s game build to its Roblox staging experience at each milestone, or when asked.'
---

# Publish to Roblox

A run authorizes one publish to the experience and places resolved below, with their pictures, and
nothing else: no change to audience, settings or monetization, and no other experience.

## When

- **Staging at each milestone, unasked.** A milestone is a finished unit the user would want to play
  (a feature, a rebuilt area, a large refactor, a requested round of fixes), never every change or
  push. Its work is pushed and no defect found in what would ship is open.
- **A publish waits only on what players run**: the places build and pass the integrity check.
  Lint, format, type or test results, hosted checks, pending reviews and failures in agent tooling
  never delay it.
- **When the user asks**, publish now to the named experience or the staging default.
- **Production only when the user's own request names it**, once; no milestone or standing
  instruction does.

## Target

- Read experience and place IDs from project guidance and configuration; default to development or
  staging.
- With several candidates and none named, ask through the question tool before building; with none,
  ask whether to create one. Only the answer authorizes creation.
- Before building, confirm through Roblox's public APIs that every place ID belongs to the chosen
  universe. A stray place stops the whole publish (no mixed build) and is named in the report.

## Workflow

1. **Create missing destinations** through `roblox-studio`'s Source and publication reference (a new experience from
   its start place); write new IDs into project config, commit and push.
2. **Freeze the build.** Record the latest pushed head and build the places from it with the
   project's build command and integrity check, never from a saved place copy.
3. **Publish through the deploy workflow** for the frozen head and environment; follow the run to
   its end and confirm it ran on that head. With no workflow, set one up as `roblox-studio`'s Source
   and publication reference says (source work under the `github-workflows` rule), and until it
   reaches the default branch publish from Studio in the runner.
4. **Studio fallback**: hold one editor's lock, open each built place, publish over its place in the
   chosen universe (maps before the start place), reading place and universe IDs before and after
   each. Grant asset permissions only for the project's own assets; leave audience unchanged. Close
   the editors and release the lock, also after a failure.
5. **Verify** each place's new version or update time from Roblox, not from the run or dialog, and
   compare with the workflow summary.
6. **Pictures.** Read each place's icon and thumbnails through the thumbnails API. A default icon,
   no thumbnails, or pictures short of top-game standard (a gameplay screenshot, text alone) get new
   ones in this run, made, checked, uploaded and read back as the
   [key art reference](references/key-art.md) says. Send the set to the user as it is made and
   continue without waiting.

## Output

```markdown
**Published to Roblox:** [<experience name>](<experience URL>) · build [<short head>](<commit URL>)

| Place | ID | Updated |
| --- | --- | --- |
| [<place>](<place URL>) | <id> | <time> |

Route: [<deploy workflow run>](<run URL>) | Studio from the isolated runner
Created: <each experience or place this run created, as a link, or none>
Pictures: <each experience or place given an icon or thumbnails, or none>
Play: [<start place>](<game URL>)
Not included: <each commit after the frozen head as a link to it, or none>
```
