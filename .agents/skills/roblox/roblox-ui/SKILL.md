---
name: roblox-ui
description: Apply whenever a Roblox UI is opened, read, reviewed, inspected, designed, created, modified or playtested, including HUDs, menus, tutorials, selection screens, viewport previews and UI-owned world-space messages. Requires readable, visually inspected desktop and touch interfaces, explicit cleanup, and repeated real-input Play tests.
short_description: 'Design and change Roblox interfaces, including HUDs and menus.'
user-invocable: false
---

# Roblox UI

Every interface is clean, easy, beginner-friendly and visually pleasing; these are acceptance
criteria, not polish after the code compiles. Change artwork or visual identity that reads wrong or
could be better, without asking. Use the UI framework `luau` requires and apply `luau` to the code.

Read before working in the area:

- [Layout](references/layout.md) — lists, detail sides, repeated items, windows, sizing, responsive
  layout, text fit.
- [Tutorials and HUD](references/tutorials-and-hud.md) — lessons, pointers, guide lines, objective
  HUD.
- [Components](references/components.md) — React Lua packages, typing, mounting, ownership,
  previews, touch controls. Read before changing architecture, dependencies, lifecycle or layout
  code.

## Screens

- Each screen has one purpose and a recognizable primary action, plain labels, readable type, and
  consistent spacing, alignment, color and shared controls. Review the whole screen first — focal
  point, primary action, position, proportions, whitespace, balance in the usable viewport. A
  centered title doesn't center an off-center group.
- Keep related actions together; no crowded panels or redundant instructions. Explain unfamiliar
  actions without internal IDs or implementation details.
- Every button is an action the player chooses now. States (saved, done, equipped) are text or a
  mark, never a button. Changes (loadout arrangement, option picks) apply and save as made, never
  behind a Save button.
- Each action control carries its name or one-line effect beside its icon, never an icon or key
  letter alone, and shows the triggering input for the device in use, updated on device switch.
- Show a control or entry point only when it applies to the current state; one with nothing to act
  on is omitted, not disabled, and a way in sits where the player meets that state. Disable a
  control only when its action applies but can't happen yet (unaffordable), saying why where
  useful.
- Selected, hovered, focused, disabled, pending, successful and failed states are distinct, never by
  color alone. The accent outline or color marks only the current choice among tabs or options;
  open controls, panels, hovered rows and chosen entries use quieter cues (tint, neutral edge, text
  color). Borders only where a background change can't separate parts; banners, toasts and notices
  have none. Restrained palette; hover colors follow the selected or disabled base.
- Text over the world gets its own contrast — heavy weight with a dark stroke or an opaque panel —
  checked against the brightest, busiest backgrounds; no thin, gray or small text on translucent
  panels.
- Handle wrapping and long content; short purposeful transitions; no tiny targets or decorative
  motion that delays actions; respect reduced motion; keep keyboard and gamepad focus.
- Use contextual proximity prompts for nearby interactions, with touch equivalents; no permanent
  "E Interact" button where a prompt already explains the action. Distinct actions get recognizable
  effects and impact timing, with reduced camera shake where effects warrant.

## Notices

- Text the player must notice — an instruction needed to continue, the outcome of a deliberate
  waited-on action (craft, claim, refusal) — goes in a framed card near screen center or beside the
  thing it concerns, in type larger than the surrounding HUD, never small corner, footer or toolbar
  text. Routine frequent feedback (a per-pickup gain) is not this card.
- Outcome cards hold about 2–3 seconds and fade without blocking the next action; a refusal's next
  step stays until the player acts.
- Inspect every transient notice with the persistent HUD: it never covers the objective or primary
  action. Verify short and wrapped messages on desktop and phone, and judge the card from a
  full-screen capture at each size: a first-time player notices it within a second.

## Windows and overlays

- Share theme, controls, modal shell and preview adapters; related windows share close behavior,
  backdrop, focus and input handling, and dimensions.
- Every dismissible panel has its close control in the same place (high-contrast X, top-right),
  never covered by HUD, closing that panel even with others open. The title row holds only title
  and close at every size; actions get their own row under the body, never directly under a tab
  row, compacted on short screens.
- Confirm-only exits are for real decisions. Confirming a destructive or hard-to-undo action is a
  modal dialog in the shared modal shell (question, cancel, action), never an inline row swapped
  into the panel.
- A second window replaces the first; repeated triggers follow the game's documented toggle.
- Carried windows (journal, map, inventory) keep movement and camera working and take input only on
  their panel. Standing-location windows (workbench, board, travel gate), exclusive start screens
  and modals block pointer, keyboard, hover and movement beneath them and restore it on exit.
- An open overlay (dropdown, popover, hover card, dialog, any panel over controls) sinks input:
  nothing beneath reacts to hover, press or click by pointer or touch, and an outside click only
  closes it. Fix a leak in the shared overlay component so every caller gets the fix.

## Loading and early input

- Loading that could seem stuck shows a progress bar and a plain stage description: determinate
  from measured work, indeterminate when unknown; never timer-invented percentages or completion
  before play can continue.
- Asset loading doesn't prove the profile, world, character or destination is ready. Keep feedback
  responsive per stage, tell slow from failed, and give a bounded timeout with actionable recovery,
  never an endless loading screen. Verify fast, delayed, stalled and failed loads on desktop and
  touch, reduced motion and the handoff to gameplay included.
- Test a fast first interaction: if a request starts busy UI before data or the character is
  ready, the server acknowledges a temporary rejection with recoverable feedback (never a silent
  return), and the same control recovers and succeeds. Keep authority checks.

## State and lifecycle

Domain state stays authoritative; domain data and props are typed. Offer only valid choices, show
only confirmed actions, and refuse invalid selections on the server. Use stable keys; keep widgets
and expensive previews and ViewportFrames alive across snapshots, updating text, selection, health
and enabled state in place and rebuilding only on layout or content change. Own every subscription,
tween, animation, timer, model and render callback, and clean up and cancel stale work on unmount.

## Play test

Use Studio's supported input and viewport capture in a qualified runner; press the real
player-facing controls — direct state mutation proves nothing. Never take over the host keyboard
and mouse or open obstructive host windows. Run this pass when a UI testing session starts, when a
UI is created or materially changed, and at final verification or publication; a Play restart isn't
a new session, and recorded coverage is reused.

1. Open the screen, read it as a beginner, do its primary and secondary actions: discoverability,
   readability, outcomes, recovery from invalid actions.
2. Click each entry point repeatedly and fast; toggle, switch between related menus, close and
   reopen, switch mid-update. Look for stacked backdrops, duplicate submissions, stale selections,
   stuck focus, flicker, orphan previews.
3. Hover, press and leave; disabled controls, shortcuts, scroll ends, empty, loading and error
   states, outside clicks. Nothing passes through to the world or hidden UI, nothing under an
   overlay hovers or fires, and movement resumes after close.
4. Selection and confirmation: change selection repeatedly, confirm, try a duplicate confirm. The
   visible state matches the authoritative result; a timeout advancing the game isn't proof a click
   registered.
5. Screenshots at desktop, narrow, and landscape phone and tablet sizes: read every instruction,
   check all four button edges and rounded corners, watch a full pointer bounce per tutorial step,
   overlap and clipping while scrolling included. Operate touch controls and scrolling in the
   simulator with safe areas; never claim physical-device coverage from simulation.
6. Repeat after character replacement, encounter exit or another lifecycle boundary: camera and
   input restored, previews stable, no accumulating connections or animation.
7. UI-owned world-space text gets `roblox-worldbuilding`'s world-space text inspection for initial
   and changed presentations; other screenshots don't cover it.

A bounding box, successful click or clean lint is not visual acceptance; record what was inspected,
never inferring coverage from another step or screen. Fix visible or interaction defects in the
affected flow even when lint and build pass, and keep evidence of actual outcomes, naming whether it
came from Studio, device simulation, persistence or a published client.
