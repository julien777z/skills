# Key art

## Study the top games first

Read `GET https://apis.roblox.com/explore-api/v1/get-sorts?sessionId=<any UUID>` and take the games
of its trending, playing-now, revisited and play-with-friends sorts, reading sort IDs from the
response. Fetch their icons
(`https://thumbnails.roblox.com/v1/games/icons?universeIds=<ids>&size=512x512&format=Png`) and
thumbnails
(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=<ids>&size=768x432&format=Png&countPerUniverse=<n>`)
as contact sheets and read them whole. They are the standard.

| Picture | Shows |
| --- | --- |
| Icon | One close-up hero subject, mid-action or expressive, on a burst, bright sky or dark gradient; saturated, rim light and glow; a bold outlined wordmark at the bottom; reads at 150 px |
| Thumbnail | A posed key-art moment showing the hook from a low or close camera; cinematic light, bloom, depth of field, glowing effects; logo in a corner, few words |

A player-height gameplay screenshot is not a game picture.

## Stage

Copy the built place in the isolated runner, recording the source file's checksum, and stage in the
copy with the game's own characters, props, effects and places. Before the first upload, recompare
the checksum; on a mismatch rebuild from the frozen head and redo every capture.

- Pose through joint offsets (a `Motor6D`'s `C0`) or a frozen animation frame, then anchor every
  part.
- Place the camera first, turn characters three-quarters toward it while facing what they act on,
  and narrow the field of view.
- Light with colored rim and fill lights, bloom, depth of field and color correction; no flat white
  key.
- Hide every overhead name, health bar, HUD element, the core GUI and the top bar so no test
  account's name appears; freeze particles; move wanderers out.
- Raise graphics quality for capture and restore it afterward.

## Capture

- Capture at the largest editor window the display allows.
- Tile a large picture from one eye position, excluding bands the client cannot hide (the menu
  button), and stitch by projection. Check every overlap for ghosting; anchor what moved and
  recapture.
- Capture an icon subject close up; cut it out from the difference between black and white
  backdrop captures.

## Composite

Grade (saturation, contrast, mood tint), add a burst or glow behind the subject, glow around it,
bloom and a vignette. The wordmark uses an openly licensed display font (such as SIL OFL) with a
gradient fill, thick dark outline, drop shadow and glow; a place may add its name below. Keep the
subject centered with margin. Icons are 512×512, thumbnails 1920×1080. The repeated steps (stitch,
overlap check, cut-out, composite) run from one helper in the repository's `.agents/tools/`,
committed with the task's source work.

## Check

Read each picture whole at full size for clipping, a floating or hidden subject, stray text or
names, gray placeholders, upscale blur and a crowding wordmark. Lay the set out as one sheet at
150 px beside the trending sheets and ask whether each still says what the game is. Redo failures
keeping every composite element (move a crowding wordmark, never drop it) and recheck both ways, so
the last sheet read is exactly what uploads. State where the set still falls short.

## Upload and set

Needs `asset:read` and `asset:write` for the experience's creator.

1. `POST /assets/v1/assets` multipart: a `request` part with `assetType: "Image"`, a display name and
   the creator under `creationContext`, and the file under `fileContent`. Poll
   `GET /assets/v1/operations/<operationId>` until `done`; read `response.assetId`.
2. Record each place's `revisionId` from `GET /assets/v1/assets/<placeId>`.
3. `PATCH /assets/v1/assets/<placeId>?updateMask=icon` with `{"assetId": "<placeId>", "icon":
   "assets/<imageId>"}`, and `?updateMask=previews` with the full ordered `previews` list. Send
   multipart (JSON gets 404); if a tool needs a file, add a filler under a field the API ignores,
   never `fileContent`. The experience's pictures are its start place's.
4. Confirm each place's `revisionId` is unchanged.

## Read back

Fetch `https://thumbnails.roblox.com/v1/places/gameicons?placeIds=<ids>&size=512x512&format=Png`,
the universe icon and `multiget/thumbnails`; download every set picture into one sheet and confirm
each is new, not a placeholder. A state other than `Completed` (such as `Pending`) is moderation:
reread until complete or a bounded wait passes, and report the state read.
