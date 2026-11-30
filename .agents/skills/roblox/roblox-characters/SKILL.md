---
name: roblox-characters
description: Apply whenever a Roblox character is planned, created, modified, imported, placed, animated, or playtested — NPCs, enemies and other creatures, pets and companions, and the player's avatar — including avatar overrides, accessories and faces, rigs, skinning and bones, idle, procedural and action animation, locomotion, NPC conversations, overhead names, and character collision. Require visible motion that matches movement, grounded and purposeful placement, readable presentation, and motion verified in Play.
short_description: 'Make Roblox NPCs, creatures, and avatars look, move, and present convincingly.'
user-invocable: false
---

# Roblox characters

## Dependencies

- `luau`
- `roblox-worldbuilding`

## Characters a player meets

Apply this skill to every character a player sees: NPCs, enemies and other creatures, pets and companions, and the player's own avatar. Change an authored silhouette or established character where it stands out as incorrect or would be better another way, as the global rules' game-design bullet says. Override the player's avatar only when the product calls for it, because it was requested or the game requires it; otherwise keep the player's own avatar as it is.

**Every character the game authors looks finished, and none looks plain.** This covers an NPC, a creature, a character staged for key art or a preview, and an outfit the game puts on the player; Roblox's default bald head, default smile and mismatched plain limb colors read as a placeholder.

- **Hair:** hair, or headwear that leaves no bare scalp in view. Hair or a beard under a hat is shaped to sit inside it, never passing through its crown or brim.
- **Face:** a face suited to the character; a face the game chooses for a humanoid it authors is one per head, in the classic Roblox style by default: solid dark eyes, a simple mouth, brows only where the character needs them, and no shine highlights, blush, or oversized or anime-style eyes, centered and sized on the head as the classic face sits. A game whose art direction sets another face style follows it, and a player in an outfit the game gives keeps their own face, as the rigs reference's **Avatar overrides** says. Judge the face from the texture loaded on the head in Play, as the rigs reference says of face assets.
- **Skin:** a skin tone chosen for each character the game authors, never the default left in place; a player in an outfit the game gives keeps their own skin tone, as the rigs reference's **Avatar overrides** says.
- **Colors and clothing:** clothing colors chosen for the character, and no character in one flat placeholder tone. A clothed humanoid wears clothing for its role in layers of contrasting tones, such as a coat against its trim, sleeves or cuffs, and headwear in a shade of its own, with the item its role carries held as **Placement and idle** says.
  - A color an accessory takes, in every state the game colors it, the one it is first worn in included, changes only the part the real object comes in other colors, its main material; accent parts, such as a zipper pull, piping or a backpack's buckles, keep the colors the real object has.
  - Before changing how an accessory recolors, find the mesh players actually wear. When its accents are painted into one mesh rather than separate parts, give it a SurfaceAppearance in Overlay mode whose texture paints the accents and leaves the recolorable area clear, so the part's color shows only there.
- **Build:** a creature's or pet's limbs join its body with no gap, its eyes are in proportion to its head and sit on or bulge from the face, and shaped parts such as ears, beaks and feet are modeled, never flat triangle wedges.
- **Cast:** characters a player meets together have silhouettes distinct enough to tell apart at a glance.
- **Detail by role:** a character's detail follows its weight in the story. A main antagonist, a mentor or a companion the player meets again and again is built to be studied close up: layered clothing in real materials with fastenings and trim, a face with expression, accessories modeled as the real objects, a silhouette players remember from a distance, and an idle that shows who they are. Background residents can stay simpler; a character with story weight never wears a flat texture standing in for its layered clothes.
- **Highlighted characters:** a character whose face must read under a Highlight, such as one shown as a reflection or projection, gets an outline-only highlight, since the fill washes over face textures; a transparent prop such a character carries is made opaque, since nothing see-through draws behind a Glass-material part.

Judge an outfit the game gives the player on an avatar with hair and a face as well as on Studio's default test body, which has neither.

**A creature's size reads as its name and role.** One named or staged as large, such as a colossus, a giant or a boss, stands clearly taller than the player's character, and a boss is larger than the ordinary foes of its area; a minion stays smaller. Check it in the capture where the player meets it, beside the player's character.

Model and import a character's mesh through `roblox-worldbuilding`'s Blender pipeline, apply `luau` when reading or changing character code, and return imports, uploads, editor operations and Play sessions to the caller. Read [rigs, avatars and animation](references/rigs-and-animation.md), this skill's reference for rig-level work, before building or overriding an avatar, fitting accessories or a face, writing procedural poses or action presentation, rigging a creature for import, or changing character collision or a mode that holds a character still.

## Locomotion

A walking NPC or creature needs visible locomotion that matches its movement, starts and stops with travel, and turns smoothly. It faces the way it travels, never sliding backward or sideways, and an enemy meant to roam moves along its route rather than standing still. A follower, such as a pet trailing the player, eases its speed toward where it is going, faces its travel and plays a gait matched to its speed; jitter, snaps and jumps while following fail. Moving a rigid model along a path is not sufficient. Give flying or floating creatures deliberate locomotion appropriate to their anatomy, such as flapping, tentacle movement, or hovering. Use rigged or intentionally articulated assets.

## Placement and idle

Stand each NPC where its role puts it, on or beside the path a player arrives by or at its own place such as a doorway, stall, bench or garden, never alone in open ground, and face it toward the route the player approaches from, so the player meets its front and its prompt on that side. A counter, table or stall a character works behind stands at about the character's waist, so the player sees the character from the waist up. Ground each walking or standing NPC against the actual authored surface using its rig and foot geometry, rather than a guessed root-height offset, with both feet wholly on one surface, never straddling an edge, step or seam between two. Verify both feet from a low side view after appearance changes and through idle animation; neither floating nor feet sunk into paths is acceptable, unless hovering is the creature's intentional design with the motion **Locomotion** describes.

Give stationary NPCs visible, restrained idle animation: breathing, a small weight shift, or an occasional glance suited to their character. Standing still must not look frozen. Vary poses where appropriate and keep feet planted. A prop a character carries, such as an umbrella, a book or a lantern, reads as held: pose the arm so the forearm comes forward and place the prop just in front of the palm, resting on it or hanging over the forearm, so it moves with the hand through idle and gestures. A prop passing through the middle of a blocky hand or floating beside a straight arm fails; verify it from the front and side in Play. A pose that shows off a held item, such as a preview or key art, turns the character three-quarters to the viewer, raises the item in front of the body in a palm grip, and leaves the other arm relaxed. A held item stays whole: its parts are joined to it so none drifts, it is held at the angle a person holds it, and a long pole, such as a spear or a walking stick, rests its foot on the ground beside the character. Fix this where held items are attached, so every character holding one gets it. A layer worn over another stays outside it at rest and in motion: a coat's hem and tails hang over the legs, never inside them, and no clothing, accessory, or pet that perches on or hovers beside a character passes into the body or another layer; check front, side and back, standing and walking. An accessory attached at an anchor, such as a keychain on a lanyard or a pouch in a hand, hangs from that anchor in previews and on the character, never floating beside it.

## Conversations and staged appearances

For face-to-face conversations, guide the player to a clear spot in front of the NPC using actual walking and walking animation before framing the dialogue. For an NPC behind a counter, stall or desk, that spot is on the side it serves, such as a counter's customer side, so it talks across what it works behind. Use the NPC's facing or a named conversation anchor, validate the approach and final proximity on the server, and avoid walking through obstacles or other characters. Bound the approach, cancel it on death, departure, or interruption, and restore controls if it fails. Do not snap the player across the scene. When the conversation starts, the NPC and the player's character turn smoothly to face each other at a natural talking distance, and the NPC returns to its idle facing when it ends; no speaker delivers lines toward its own side. The camera keeps the player's character and the NPC in the shot throughout, such as a two-shot or a view over the player character's shoulder, favoring whoever speaks, with neither face under the dialogue box; a shot of one speaker alone fails. A conversation opens with a line from the character the player spoke to, and the camera holds one framing while the same speaker talks, moving only when the speaker changes. A character who appears only for a scene, such as an antagonist's entrance, arrives for it and leaves visibly when it ends, carries no prompt the player can walk up to, and returns only when a later scene stages it. A speaker stays present and framed for as long as its lines show, and anything the conversation says happens, such as a character leaving, arriving or handing something over, plays as a visible beat in the world between lines or after the last one, the camera on the beat and then back to the player; staging that removes a character while its lines are still on screen fails, as does a departure that happens off camera.

## Overhead names

When the game uses overhead names or indicators, keep them readable during the interactions they serve. Add level, health, or interaction information only when it helps the player. Hide overhead names while a conversation shows its speaker's name. Bound viewing distance and avoid labels through walls and dense overlaps.

## Shared creature definitions

When a game has repeated creature types, share their definitions and lifecycle. Keep appearance, locomotion, statistics, and abilities in one owned contract rather than duplicating behavior per map. Creature-only abilities use the game's authoritative validation and must not become player actions through an unchecked client request.

## Lifecycle and verification

Give each character's animation tracks, procedural connections and overhead labels one owner, reusing the rig's animation owner where it has one. Restore poses and clean them up after completion, despawn, streaming, encounter transitions and character replacement.

Judge motion from what Play shows. A running animation track, a non-erroring animation call or a successful `Bone.Transform` assignment is not evidence that anything moved: measure visible joint motion and limb deformation. Verify in Play the rig type, proportions and body scale, attachments, accessories, face, collisions, mass, normal locomotion and action animations.
