---
description: Apply when formatting or linting TypeScript and TSX, or changing `biome.json`.
alwaysApply: false
paths:
- '**/*.ts'
- '**/*.tsx'
- biome.json
---

# Biome

- Apply fixes with the repository's configured lint command. The check that gates a push is the
  exact command CI runs, never a variant scoped to changed files or run in write mode.
- Read the active Biome configuration from the repository and respect any checked-in hook that runs
  it. Change formatting or lint policy only when the task requires it.
- Biome owns indentation, quotes, semicolons, trailing commas and line width. Imports follow its
  configured order: external packages, internal aliases (`@/`), then relative imports.
- Never add `biome-ignore` or `biome-ignore-file`. The only category turned off in `biome.json` is
  the one `typescript.md` admits for a third-party package's missing types, with its reason beside
  it.
