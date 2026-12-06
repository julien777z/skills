---
name: roblox-characters
description: Apply whenever a Roblox character is planned, created, modified, imported, placed, animated or playtested — NPCs, enemies and creatures, pets and companions, and the player's avatar — including avatar overrides, accessories and faces, rigs and bones, idle, procedural and action animation, locomotion, NPC conversations, overhead names and character collision. Requires finished-looking characters, motion that matches movement, grounded purposeful placement, and motion verified in Play.
short_description: 'Make Roblox NPCs, creatures, and avatars look, move, and present convincingly.'
user-invocable: false
---

# Roblox Characters

Covers every character a player sees. Change an authored silhouette or character that reads wrong
or could be better, without asking. Keep the player's own avatar unless the request or the game
requires an override. Build meshes through `roblox-worldbuilding`'s Blender pipeline and apply
`luau` to character code. Read [rigs and animation](references/rigs-and-animation.md) before
building or overriding an avatar, fitting accessories or faces, writing procedural poses or action
presentation, rigging a creature for import, or changing collision or a stationary-character mode.

## Look

Every game-authored character — NPC, creature, key-art or preview character, an outfit put on the
player — looks finished: no default bald head, default smile or mismatched plain limb colors.

- **Hair**, or headwear leaving no bare scalp. Hair and beards under headwear are shaped to sit
  inside it, never through the crown or brim.
- **Face**: one per head, classic Roblox style by default (solid dark eyes, simple mouth, brows only
  if needed; no shine, blush, oversized or anime eyes), centered and sized like the classic face,
  unless the art direction sets another style. Judge it from the texture loaded on the head in
  Play.
- **Skin**: a chosen tone per authored character, never the default. A player in a game-given
  outfit keeps their own face and skin tone.
- **Clothing**: chosen colors, never one flat placeholder tone. Clothed humanoids wear layered,
  contrasting clothing for their role (coat against trim, sleeves or cuffs; headwear in its own
  shade), holding their role's item as in **Placement and idle**.
- **Accessory colors**: in every state, first-worn included, a color change touches only the main
  material the real object comes in other colors; accents (zipper pull, piping, buckles) keep real
  colors. Before changing recoloring, find the mesh players actually wear; where accents are painted
  into one mesh, add an Overlay-mode SurfaceAppearance whose texture paints the accents and leaves
  the recolorable area clear.
- **Creatures and pets**: limbs join the body with no gap; eyes in proportion, on or bulging from
  the face; ears, beaks and feet modeled, never flat triangle wedges.
- **Cast**: characters met together have silhouettes distinct at a glance.
- **Detail by role**: a main antagonist, mentor or recurring companion is built for close study —
  layered real-material clothing with fastenings and trim, an expressive face, modeled accessories,
  a memorable silhouette, an idle that shows who they are. Story characters never wear flat
  textures standing in for layers; background residents may be simpler.
- **Size reads as role**: a colossus, giant or boss stands clearly taller than the player, a boss
  larger than its area's foes, minions smaller — checked in the capture beside the player.
- A character whose face must read under a Highlight (reflection, projection) gets an outline-only
  highlight.

Judge game-given outfits on an avatar with hair and a face, not only Studio's default test body.

## Locomotion

- Walking NPCs and creatures show locomotion matching their movement, starting and stopping with
  travel, turning smoothly and facing travel, never sliding backward or sideways. Roaming enemies
  roam.
- A follower (pet) eases its speed toward its destination, faces travel and plays a gait matched to
  speed; jitter, snaps and jumps fail.
- Moving a rigid model along a path isn't enough: use rigged or articulated assets, and give flying
  or floating creatures anatomy-fitting motion (flapping, tentacles, hovering).

## Placement and idle

- Each NPC stands where its role puts it — beside the arrival path or at its own place (doorway,
  stall, bench, garden), never alone in open ground — facing the player's approach so its front and
  prompt are on that side. Counters, tables and stalls it works behind stand about waist high.
- Ground NPCs against the real authored surface using rig and foot geometry, not a guessed root
  offset, both feet wholly on one surface, never straddling an edge, step or seam. Verify both feet
  from a low side view after appearance changes and through idle; no floating or sunken feet unless
  hovering is the design.
- Stationary NPCs have visible, restrained, varied idle (breathing, weight shift, a glance) with
  feet planted, never frozen.
- Carried props (umbrella, book, lantern) read as held: forearm forward, the prop just in front of
  the palm, resting or hanging, moving with the hand through idle and gestures; never through a
  blocky hand or floating beside a straight arm. Verify front and side in Play.
- A showcase pose (preview, key art) turns the character three-quarters, raises the item before the
  body in a palm grip, and relaxes the other arm.
- Held items stay whole (no drifting parts) at a natural angle; long poles rest their foot on the
  ground. Fix at the shared attach point so every holder gets it.
- Layered clothing stays outside the layer beneath at rest and in motion (coat tails over the legs);
  no clothing, accessory or perching pet passes into the body or another layer — check front, side,
  back, standing and walking. Anchored accessories (keychain on a lanyard, pouch in hand) hang from
  their anchor in previews and on the character.

## Conversations and staged appearances

- Walk the player with real walking animation to a clear spot in front of the NPC before framing; a
  counter, stall or desk NPC is approached from the side it serves. Use the NPC's facing or a named
  conversation anchor, validate the approach and final proximity on the server, and avoid walking
  through obstacles or characters. Bound the approach, cancel it on death, departure or
  interruption, restore controls on failure, and never snap the player across the scene.
- Both turn smoothly to face each other at a natural distance; the NPC returns to its idle facing at
  the end. No speaker talks toward its own side.
- The camera keeps both in shot (two-shot or over the shoulder), favoring the speaker, neither face
  under the dialogue box; a one-speaker shot fails. The conversation opens with a line from the
  character spoken to, and the camera holds one framing per speaker, moving only when the speaker
  changes.
- A speaker stays present and framed while their lines show. Events the conversation describes
  (leaving, arriving, handing over) play as visible beats between or after lines, camera on the beat
  and then back to the player; removing a character mid-line or departing off camera fails.
- A scene-only character (an antagonist's entrance) arrives for the scene, leaves visibly when it
  ends, carries no walk-up prompt, and returns only when a later scene stages it.

## Overhead names and shared creatures

- Overhead names and indicators stay readable during their interactions; level, health or
  interaction info only when it helps. Hide them while a conversation shows the speaker's name;
  bound viewing distance; no labels through walls or in dense overlaps.
- Repeated creature types share one owned contract for appearance, locomotion, stats and abilities,
  never duplicated per map. Creature-only abilities are validated authoritatively and never
  reachable through an unchecked client request.

## Lifecycle and verification

- Each character's animation tracks, procedural connections and overhead labels have one owner (the
  rig's animation owner where it has one). Restore poses and clean up after completion, despawn,
  streaming, encounter transitions and character replacement.
- Judge motion from Play: a running track, a non-erroring animation call or a successful
  `Bone.Transform` assignment isn't evidence. Measure visible joint motion and limb deformation.
- Verify in Play the rig type, proportions and body scale, attachments, accessories, face,
  collisions, mass, locomotion and action animations.
