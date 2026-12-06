# Pictures

## Manifest and reuse

A JSON manifest beside the spec, in the dashboard's folder, has one entry per picture: the commit it
was captured at, its path, a fingerprint per input kind with each file's hash, and a `rejected`
flag.

| Input | Covers |
| --- | --- |
| Staging | The scene's progress checkpoint and side step, what the game stages at that progress, the target's definition |
| Looks | Character appearance data, avatar rig and outfits; for creatures, their definitions, kit and nameplate client code |
| World | The area and room files, every art file their markers name, the map's terrain file |
| Camera | The scene's own spec: kind, target, approach side, distances, heights |

The scene set is fixed before any capture: one scene per part the pages show. Use the game's own
scene list as defined and never edit it; parts it omits get scenes in this skill's own list beside
the manifest, kept for later runs.

Each run: compute every scene's inputs at the head and compare with the manifest; keep matching
pictures and render with them first; recapture new, rejected and changed scenes, naming the changed
input and file in the report; retire entries whose subject is gone; record each recapture against
the head once it passes framing and has been read. A rejected picture is recaptured whatever its
fingerprint says.

## Staging a scene

Hold one of the game's editors as `roblox-studio` describes, open a built copy of the place holding
every map, Play with a disposable profile, and never save. Reuse the repository's capture helpers.

1. Move the profile to the scene's progress through the game's test or admin route and set any side
   step; group scenes sharing a progress and close one-time windows.
2. Set the avatar down before the target, searching for ground from just above the stand point
   (from high above lands it on a roof indoors).
3. Release any earlier camera and hold a scripted camera behind and beside the avatar, aimed at the
   target.
4. Wait for streaming to settle and preload assets.
5. Pass the framing check.
6. Hide every screen GUI and capture once two captures in a row match.

A creature in a fight starts through the game's own encounter route at a center its own duel-ground
search accepts (a hand-picked center is refused silently). Hold the camera beside the creature
across the circle from the avatar so it faces the camera, and leave through the game's own exit.

One batch is about ten minutes of owed scenes under one editor lock. Later batches skip captured
scenes and retry a failed one once.

## Framing check

Before capturing a scene that names an actor or props, measure that subject by name. A round uses
its own camera unmeasured. Never measure by nearest model; a scene with no named subject is captured
unmeasured and read first.

- Find the subject by walking the world's character models by name or encounter (props around the
  target when no character is staged). Spatial queries skip parts with querying off, and nearness
  picks the wrong model.
- Project every visible part's corners to a screen box.
- Pass when: the whole box sits in frame with a margin (not only its middle); it's large enough,
  more for portraits and fights; a ray to its middle reaches it before the avatar and the avatar
  covers at most half; a portrait or creature faces the camera, measured by the head's look
  direction.
- On failure, reframe in the same batch: other side of the avatar, closer, further, or the subject's
  other side. After three framings capture the last anyway and record the failure so it's read
  first.

Read every capture whole before using it.
