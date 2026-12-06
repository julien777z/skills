---
description: Apply when editing TypeScript types, modules, imports, functions, or external-data boundaries.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
---

# TypeScript

## Types

- `strict` is on in `tsconfig.json`. No `any`: use `unknown` with type guards.
- Exported functions have explicit return types. Type-only imports use `import type`.
- `interface` for object shapes that may be extended; `type` for unions, intersections and utility
  types. Prefer `Partial`, `Required`, `Pick`, `Omit`, `Record` to hand-written equivalents.
- Generics have meaningful names and constraints where possible.
- No `React.FC`: type props explicitly, with `PropsWithChildren` for children and
  `ComponentProps<typeof X>` to reuse a component's props.
- Prefer a const object with a derived union to an `enum`:

```typescript
const Status = { Active: "active", Inactive: "inactive" } as const;
type Status = (typeof Status)[keyof typeof Status];
```

## Modules

- A module owns a broad domain and is named for it (`payments.ts`, not `refundPayment.ts`). No
  role-suffixed names (`*Action.ts`, `*Lookup.ts`, `*Watcher.ts`, `*Extractor.ts`, `*Url.ts`,
  `*Collections.ts`); the folder conveys the role. Cross-domain helpers go in a generic `utils` or
  `lib` module.
- Split a domain module into a subfolder (named for the domain, files for subareas) only past about
  1,000 lines.
- Fewer files and functions is the default. A module whose public surface is one function, small
  type or constant merges into the module that owns its concern; several one-symbol modules of one
  shape are one module.
- A component module is the exception to the broad-domain, subfolder and fewer-files bullets: it
  exports one component (`general-react.md`), and its domain becomes the folder those files share. A
  component that is another's variant or a hook's wrapper merges like any other fragment.
- A function with one caller lives in that caller unless it is reused, recursive, or long enough that
  inlining would bury the caller's shape.
- A module whose every function is one call to the module beneath with the same arguments is deleted;
  consumers import the module beneath.
- Renaming or merging a module updates every importer in the same commit, with no re-export shim left
  behind.

## Imports

- Import each name from the module that defines it. No barrel (an index file re-exporting a folder):
  it makes bundlers, dev servers and test runners load every re-exported module and gives each symbol
  a second path.
- A package published outside the repository keeps its one manifest entry point; nothing inside the
  repository imports through it.
- Never alias a project import to a second name; a collision is a naming defect to fix by renaming.

## Functions

- A function whose body is one call to another function, forwarding its arguments or fixing one of
  them, is banned; call the target at the use site and name the argument there. This holds for
  third-party functions and constructors too, and several call sites passing the same constant don't
  earn a wrapper.
- Widen a narrow helper rather than writing a second guard, check or transform beside it; a differing
  error type or argument shape is a parameter. A function that throws owns one message for the
  condition it refuses, takes no error text from callers, and receives only the facts it formats,
  such as a limit.
- Name a guard for the condition it asserts, not the outcome it prevents, and keep it truthful to
  what it checks.
- Don't rebind an unchanged parameter to a second local name; name the parameter right.
- Domain-specific parsers, builders and formatters carry domain-qualified names.

## Constants and Configuration

- Constants go at the top of the module after the imports. Every module-level declaration states its
  type, by `as const` or annotation; an untyped one is a finding.
- Several constants of one shape become one mapping keyed by the union that names the kinds.
- Never list names as string literals when a type declares them; derive the set from the type.
- Extract a literal only when it is reused or carries domain meaning.
- Don't prefix a name with the area it already lives in, unless there is a real collision or the
  name travels outside its home.
- A value its owner may change without changing the code that reads it (endpoint, identity, feature
  switch, a timeout or poll interval they expect to revisit) goes in typed configuration, even with a
  safe default. A value that changes only with its code stays a typed constant beside it. When
  evidence settles neither, leave it where its owner put it.
- Read environment variables only in the owning typed configuration module, and keep server secrets
  out of modules browser code can import.
- That module validates every required value at load, through the repository's schema validator,
  refusing empty like absent (`z.string().min(1)`) and throwing with the value's name. A value is
  required unless its default runs production with full behavior or its owner documents a supported
  absence. `process.env.NAME || null` or `?? ''` followed by code that skips its work is the defect.

## External Data and Errors

- Implement the one contract a boundary has. Don't widen a type or branch for a shape outside it;
  fix the call site rather than adding defensive conversion in a shared helper.
- No speculative fallback for a dependency's surface, such as catching a missing method to try
  another; call what the contract states and update it explicitly when it changes.
- Never wrap a canonical lookup in a `catch` that continues with a guessed value or degraded mode.
  Handling a legitimate state of the data is fine; inventing a substitute for an unavailable source
  turns an outage into wrong behavior.
- Catch the specific error type, never a catch-all, unless the handler undoes a durable effect it
  made, then re-throws.

## Suppressions

- Never add `@ts-ignore`, `@ts-expect-error`, `biome-ignore`, `eslint-disable`, a tool ignore-list
  entry or a lowered threshold. A suppression hides the report and leaves the problem.
- Fix what a tool reports about our own code, publish types at the source when the package is ours
  (judged by whose repository it is), or leave the report standing: a red run is a truthful record.
- A third-party package's missing or incomplete types are its gap: write no declaration file,
  `declare module`, cast or wrapper. Turn that report category off once in the tool's configuration,
  or filter it once in the lint gate, with the reason beside it, for every package and file, never
  one named package. This is the only configuration entry admitted; it applies to our code too, and
  every other check stays on.

## Comments

- Code carries no comments, JSDoc on props, fields, types and components included. Where a line
  needs prose, rename it, split it or give it a type that says what it is.
- Compiler and build-tool directives, such as triple-slash references, stay. A suppression found in
  a sweep is governed by **Suppressions**, not deleted as a comment.
- One or two factual lines are kept for behavior someone else owns that the code cannot show: a
  framework consuming headers first, a browser requesting a document unprompted, a library call that
  means something other than it reads. Judge by where the reason lives: a branch confusing because
  the code is tangled is a refactor.
- A requirement behind a value the code states (a minimum length, a format, a required header) or a
  workaround the code makes evident is not that exception.
- A sweep that removes comments asks of each whether it names something outside this repository and
  keeps it when it does.

## Guardrails

- Don't delete feature logic because it looks extra: check the request, nearby tests and call sites
  first. Where cleanup meets clear feature intent, keep the behavior and ask.
