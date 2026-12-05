# Components

## Packages and types

- Use maintained official [Roblox React Lua](https://github.com/Roblox/react-lua) packages; read the
  manifest to tell them from community forks. Pin compatible React and renderer versions through
  Wally and commit the lockfile.
- Generate type forwarding with the pinned
  [wally-package-types](https://github.com/JohnnyMorganz/wally-package-types) recipe and the
  current Rojo sourcemap; never hand-edit generated aliases.
- `Node` and `ReactElement` aren't interchangeable in every version: use explicit component return
  types and typed child dictionaries, never a cast to `any`; read the installed package types.
- React 17.2.1: a children dictionary nested directly in another (`Content = props.children`)
  fails with `createTextInstance is unimplemented`. Wrap it in
  `React.createElement(React.Fragment, nil, props.children)` or merge it into the owning
  dictionary. Host text goes in a TextLabel or TextButton `Text` property. Verify later screens,
  not only startup.

## Ownership and mounting

- Each UI tree has one owner; server gameplay never depends on the UI framework.
- Separate mounting, feature state and leaf components. The canonical Core UI mount helper owns the
  ScreenGui and React root; its caller owns unmounting. One root per interface,
  `ResetOnSpawn = false`, an explicit safe-inset policy. Inject PlayerGui from the client entry
  point so engine tests don't depend on `Players.LocalPlayer`.
- Feature App components own subscriptions and UI state: typed props, connect in effects, return
  cleanup. Leaf modules return component functions with exported typed Props, receive data and
  actions, and never network or fetch the local player. Keep rules and formatting engine-free where
  useful.
- Keep original artwork through narrowly scoped adapters; mount a viewport scene once per asset
  identity. A React wrapper around an unchanged imperative screen is not a migration.

## Measurement and touch

- Measure a tutorial target's `AbsolutePosition` and `AbsoluteSize` relative to the overlay, never
  through an assumed 1280×720 space.
- On compact screens, budget against measured usable height and safe insets; reserve preview space
  and fit its camera to that region; inspect text, artwork, focus and scenery occlusion after
  resizes and state changes.
- Blocking movement doesn't hide the touch thumbstick and jump button: own their visibility while a
  modal or mode blocks exploration, late-created touch UI included, restore it on exit, and verify
  with simulated-device input. Avoid nested scroll regions rendering outside a clipped ancestor.

## Tests

Run React tests in the project's Roblox engine suite, pure presentation policy in its standalone
suite. They complement, never replace, the real-input and visual Play test.
