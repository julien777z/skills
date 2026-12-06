---
description: Apply when building components, hooks, rendering and events, or Next.js App Router surfaces.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
- '**/*.jsx'
---

# React

## Components and Props

- A module exports exactly one component (plus at most its props type) and is named for it. Helper
  components stay unexported in that file; two exported components are two modules.
- Related components share a folder named for their area, one file each, each imported from its own
  file. A client component's `"use client"` is the first line of its own file.
- Named exports for components; default exports only for pages. Destructure props in the signature,
  with defaults (`variant = "default"`) and optional chaining for optional props.
- A shared UI library is primitives and the fuller components built from them. A primitive is one
  layout, type, surface or control with variants (stack, text, panel, button): it takes children,
  no named slots, and opens no portal. A fuller component (page, section, dialog, list, form)
  composes primitives and takes slots.
- A difference in look or behavior is a prop or variant on its owner, never another component:
  - A component that renders one other with some look or behavior props fixed and adds no content,
    data or state is that owner's variant: `DangerNotice` rendering `<Notice tone="danger">` is
    `tone="danger"`.
  - A component that only runs a hook and renders nothing or its children is that hook, called in
    place, unless it carries the `"use client"` boundary for a Server Component caller.
  - A chain of components each adding one prop is one component with variants.
  - A variant shares its owner's structure; a branch rendering a different tree is a separate
    component.
  - None of these earns its own file in a component folder.
- A component owns its structure; the call site supplies content. A surface of parts (title, action,
  body, footer) is one exported component taking slots (`action={<Button>…</Button>}`,
  `footer={…}`, `children`) and owning their spacing, dividers and type sizes through variants, so
  each kind of text has one size across the product. A
  slot takes the element, never per-field props such as `actionLabel` and `actionHref`.
- Never export compound parts (`Panel`, `PanelHeader`, `PanelBody`), whatever a component library or
  third-party skill shows; parts are unexported helpers. A call site never assembles a surface from
  parts or primitives. The fix for one that does names the replacing component and each slot prop.
- An optional behavior and the inputs it needs are one prop: passing it enables the behavior,
  omitting it gives the default, and inputs only that behavior uses go in its value (a boolean when
  it needs none). Independent content props render in their usual slots either way.

## Styling

- Layout and type come from primitives' variants (`<Flex gap="sm" justify="between">`,
  `<Type size="sm" tone="muted">`), never a `className` spelling out flex, gap, padding, color or
  type size. Raw utility classes are only for positioning, animation, a third-party override, or a
  width on a layout primitive. A case the primitives can't express becomes a variant on the primitive
  that owns it.
- An app built on a shared UI library writes no styling of its own: no `className`, `cn(`, class
  constants, style modules, style rules or styled components (its stylesheet only loads the
  library's), and no inline `style` except a value read from saved data, such as a column width the
  reader dragged. A missing case becomes a prop or variant on the shared component, never a local
  wrapper. No shared component takes a `className` prop.
- Responsive layout is the primitive's own CSS, through container variants or responsive variants
  (`@md:`, `md:`), and a variant value says what renders at every width. Never a `cols={3}` that
  silently collapses at a breakpoint the caller can't see. Script that needs the width reads the
  theme's breakpoint through one shared hook; never restate a theme breakpoint, color or spacing
  value as a number.

## Reference Data

- Countries, subdivisions, currencies, languages, time zones, dialing codes, card networks, MIME
  types and other published standards come from a popular, maintained package, never a list typed
  into the repository. A short hard-coded list silently locks out everyone it omits.
- Use the package's full data; filtering it to likely entries is the hard-coded list again.
- Judge a package by adoption and recent maintenance, not size; state a large size cost in the pull
  request, but never trade completeness for bytes.
- A list the product defines itself (its plans, statuses) is declared once in one module that every
  consumer imports.

## State and Hooks

- Custom hooks are named `use…` and live in the package's `hooks/` area (or its established hooks
  module), never inside a component or feature module. Extract reusable logic into custom hooks. A
  shared package exports a hook only once a consumer outside it calls it.
- `useState` for component-local state; reuse the repository's shared-state and server-state
  libraries rather than adding a parallel layer.
- `useRef` for DOM access and mutable values, never for state that should re-render.
- Prefer derived state to `useEffect`. Effects list every dependency and clean up subscriptions and
  timers.
- `memo`, `useMemo` and `useCallback` for measured expensive work and stable references passed to
  memoized children; profile before memoizing.

## Rendering and Events

- Event handlers are named `handle…`.
- Ternary for simple conditions, early return for complex ones. Never `&&` with a number
  (`{count && …}` renders "0"):

```typescript
{count > 0 ? <Badge count={count} /> : null}
```

- Every list item has a stable `key`; an array index only for a static list. Extract complex items
  to components.
- A textual link signals navigation at rest and has a visible hover change (color or underline) with
  sufficient contrast that shifts no layout, owned by the shared link primitive or the product's
  link tokens.
- Text on a clickable card, row or label stays selectable, and a drag, double- or triple-click that
  selects it never toggles the control; disabling selection is the defect. The shared label
  component owns this.
- A labeled button in a form, beside a field or in an action row reads as a button at rest (filled,
  or a boundary with at least 3:1 contrast) and has a hover state. A control reads as text only
  inside running text, as the button's link-style variant when it acts or a link when it navigates.
  Pick a button-like variant at the call site; restyle a variant product-wide only when every use is
  such an action, never with a call-site class.
- A button is as wide as its label and padding in any parent and at any viewport width, including
  small screens; never full-width, a growing flex or grid child, or block. The button component owns
  its width, and grouped buttons each keep their own.
- A button whose action is running is disabled, `aria-busy`, and shows a spinner over its label: the
  label stays in layout, transparent, holding the width and remaining the accessible name, and the
  spinner is hidden from assistive technology. The button owns this behind one pending prop, with no
  second "Saving…" label. Pending covers only waiting on the product; once a dialog, window or
  connection flow the button opened is showing, it stops spinning, and spins again only for the work
  that follows when that flow returns.
- A send action (email, notify, remind) stays enabled after its request finishes, and pressing it
  again shows the same success; the server sends nothing twice (`http.md`). No countdown, refusal or
  disabled resend window.

## Next.js App Router

Only where the repository uses the App Router.

- Route files: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `_components/` for page-specific
  components. `not-found.tsx` lives only at the app root; the root layout has no navigation, so a
  missing page renders as a full-page message.
- `Link` from `next/link` for navigation, `useRouter` for programmatic navigation, `redirect()` in
  Server Components.

### Rendering and Data

- Render on the server by default: a page and every data section is an async Server Component that
  loads its own data, keeping secrets and fetch code off the browser. A Client Component exists only
  for what the browser must own (handlers and input, state and effect hooks, browser APIs, dialogs,
  drag-and-drop, client widgets) and receives data as props, or as a promise a Server Component
  started, read with `use` inside `Suspense`.
- A read a client control drives, or one that updates while the page is open (a search as the reader
  types, a dialog's preview, a live status), runs on the client against a Route Handler through the
  repository's SWR or React Query; with neither, pick one for every such read. Input that belongs in
  the address, such as list filters, stays search params rendered on the server.
- Writes are Server Actions that authenticate the caller and authorize what they read or change, then
  re-render the page or revalidate the client library's cache. Never serve a read through a Server
  Action: they run one at a time.
- The address carries only state that differs from the default: never `?page=1` or `?search=`. The
  address-building helper drops defaults itself.
- An expected refusal carries a specific, friendly message asking for the reader's next step, without
  echoing what they entered, and never escapes as a 500. Generic copy for a known refusal is fixed in
  the service's error contract, not replaced on the client. A genuine 500 may show a safe generic
  message, but an unexpected 500 in normal use is diagnosed and repaired. Label failures induced to
  test failure presentation.
- Show the message the API sent. Never map a first-party API's status codes to your own copy. Keep one
  status-independent fallback for a response with no message, and reject a body that is a document,
  so a proxy's error page never reaches the reader.
- Pages export `metadata` with `title` and `description`. Use the repository's image component and
  optimization policy consistently.
- `NEXT_PUBLIC_*` variables reach the client; never give a secret that prefix.
