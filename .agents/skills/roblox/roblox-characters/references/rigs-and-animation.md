# Rigs and Animation

## Avatar overrides

- Start from a suitable Roblox body package or HumanoidDescription and compatible catalog hats and
  accessories, with a coherent silhouette and controlled proportions; fit Blender details to that
  body. Never hide poor fitting under giant blocky shells. NPCs may use compatible rigs with
  deliberate variation.
- Never buy an accessory or spend Robux without permission.
- Off-world preview rigs: `Humanoid:AddAccessory()` can leave an accessory outside Workspace and
  shrink the viewport fit. Align attachments and create and verify the accessory weld before
  fitting the camera; prebake validated templates to avoid runtime asset loading.
- Keep recognizable face and skin appearance where compatible. A catalog face product ID isn't an
  image content ID: inspect the loaded Decal or Texture instead of assigning the product ID.
- Never run scripts from an imported face or accessory model.

## Procedural motion

- Current R15 rigs may use AnimationConstraint joints, not only Motor6D; inspect the real rig before
  writing poses. Joint transforms are overwritten between PreAnimation and PreSimulation, so layer
  procedural motion where the default animator doesn't overwrite it
  ([Animator](https://create.roblox.com/docs/reference/engine/classes/Animator),
  [AnimationConstraint](https://create.roblox.com/docs/reference/engine/classes/AnimationConstraint)).
- Never call procedural motion uploaded clips. Clips that must be uploaded go under the correct
  owner, named and recorded like every uploaded asset; their published permission check is
  live-only and goes back to the caller.
- Action, impact and defeat presentation reads clearly and is timed to authoritative events.

## Imported creature rigs

Keep authored geometry while assigning limbs to a small weighted skeleton whose bone names match the
creature animation profile. Import with the custom rig intact, restore dropped material colors by
named mesh, and check deformation in Play
([rigging](https://create.roblox.com/docs/art/modeling/rigging),
[Bone.Transform](https://create.roblox.com/docs/reference/engine/classes/Bone/Transform)).

## Collision and stationary characters

- Nonblocking NPCs use an explicit collision group with player collision off (Humanoid can change
  part flags), applied to runtime and serialized NPCs; verify by walking past.
- Anchoring and `WalkSpeed = 0` don't stop the running animation or clear input. A mode needing a
  stationary character clears movement and velocity, suspends the Animate script where fitting,
  stops conflicting tracks and owns the resting joint transforms in the phase above. On exit,
  restore the original Animate state, keep intentional action animations, and verify observer
  clients and that real walking resumes.
