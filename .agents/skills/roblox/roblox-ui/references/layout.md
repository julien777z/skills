# Layout

## Spacing and type

- Side-by-side controls (a text box and its buttons) keep the theme's standard gap, never touching
  or a few pixels apart.
- Text of one role (row name, description, field label) is one size in every panel of the game.
- Artwork, names, costs and status labels get their own space: no status text over artwork, no
  long labels in tiny badges.
- A region whose content varies reserves space for its largest content (two lines for a wrapping
  description) so nothing beside or below moves; check by switching among shortest, longest and
  empty content.
- Check the longest real label at the smallest supported component size in every relevant state,
  inspecting rendered text, not container bounds.
- A progress bar shows its target at its end (next rank's name); its label holds only numbers
  ("1,200 / 2,000 pts"), never "to rank Gold".
- A description beside an item's stats is in-world flavor and never restates a number or effect the
  stats show. Reward and level-up cards show each gain as its change ("+2 bag slots"), no running
  total, no line restating an effect the player just watched.

## Lists

- Tabs or categories name the kinds a list holds (helmets, boots). Shared attributes (rare, new,
  seasonal) are filters, never categories splitting an entry from its kind.
- A list with many entries of several kinds (shop, inventory, admin item list) is divided by kind
  beside its search. Without a detail side, details show on hover and on press-and-hold on touch.
- Sub-categories only when the list holds more than one kind to choose between; drop a lone group or
  one that renames its category.
- Lists show entries and their own details, never where entries come from (seller, place, catch
  spot). An empty list shows one short line saying the player has none.
- Every tab in a row acts on one subject; the control picking that subject sits beside the tabs,
  and an action on another subject is labeled with it. Every control on a page belongs to the
  category the page names; occasional controls (new-player setup) get their own category page,
  never a footer or bar on every page.

## Detail sides and previews

- A list with a detail side shows the selected entry there; the player selects by click, tap or
  press. Hover changes only the hovered control's own look, never the detail text, art or preview.
- The detail side shows the entry whole — name, art, stats — and anything it grants or contains
  rendered as the game shows that thing elsewhere (card with art, stats, effect), never a sentence
  like "Includes the grappling hook". No heading that only names what's under it ("Rewards"); rows
  keep the standard spacing. The window's own subject (the player or pet shown) keeps its details in
  the side it owns, not in a tab body.
- A 3D preview centers its subject on rendered bounds, recomputed when the item changes the
  silhouette, framed so the part it exists to show is visible, facing the viewer and large enough.
  A character preview has rig and accessories fitted per `roblox-characters` before camera fit and
  stands at rest or idle, never frozen mid-run.
- Selection screens bound and align title, previews, confirmation and status as one composition;
  keep intentional asymmetry.
- Repeated items (cards, rows, tiles) share one layout and size: each shared element at the same
  position in every item; optional content takes reserved space or goes after the shared elements.
  Inspect sets with optional content on some items and off others.
- A region left mostly empty while content could use the space (a sidebar with one control, a list
  stopping a third down its column) is a defect; give the space to existing content. A fixed-size
  window with few entries is exempt.

## Windows and responsive layout

- A main window (shop, inventory, quest log, map, settings) keeps one fixed size whatever its tab,
  selection, filter or entry count; overflow scrolls inside. Size it for its largest content at
  each supported screen size, within viewport height, clear of the top bar and touch controls;
  windows of one kind share a size. Only small transient panels (dialogue, confirmation, notice)
  size to content. Check short and long content, and reset scroll when replacing a page.
- Expand/collapse panels (objective details, minimap, side list) stay as the player left them for
  the session, never folding or opening on timers or when a covering card clears.
- Use anchored containers, list and grid layouts, automatic sizing, constraints, scrolling and safe
  insets; keep minimum readable text and usable touch targets; never shrink a fixed desktop canvas
  to fit a phone.
- Inside clipping or scrolling containers, reserve inner padding for borders, focus strokes,
  shadows, rounded corners and the scrollbar; verify the first and last controls and both edges.
- Check safe areas with the world, HUD, notices and overlays together on wide, narrow, short and
  landscape screens: overflow, scrolling to the last item, overlap with the top bar, thumbstick and
  jump button. Record and repair visual defects even when controls are clickable and in bounds.
- A transition mixing UI and world effects is inspected through the real scene materials from the
  approach camera; hide glass locally during the effect and restore its transparency on cleanup;
  own and restore any cinematic camera. A component preview proves appearance and cleanup, not
  cross-place travel.
