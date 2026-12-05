---
description: Apply when formatting Python code or writing its docstrings and comments.
alwaysApply: false
paths:
- '**/*.py'
---

# Python Formatting And Documentation

## Formatting and Documentation

### Blank lines

- Blank lines mark logical phases. Keep consecutive lines together only when they jointly prepare
  one check, transformation or result; a 2–3 line block stays compact only when every line serves
  the same operation.
- Add a blank line:
  - after each docstring;
  - after a multi-line statement, and before a multi-line `assert`;
  - before `return`, `raise` and `sys.exit()`;
  - after setup before the main logic;
  - between different responsibilities, even short ones: an action and its logging, constructing
    an object and configuring or using it, each independently configured parser or command group;
  - where the statement kind changes and a new group starts (`assert` to a mock verification);
  - at module scope, between runtime collaborators such as `logger` and the constants, aliases or
    enums after them.
- No decorative separator comments (`# -----`).

### Docstrings

- No module docstring, top-of-file comment or encoding header. A migration revision's first-line
  lock marker stays verbatim.
- Every function, method and class (including `main()` and nested helpers) has a one-line
  imperative docstring, class docstrings directly under the `class` line, with no Args, Returns or
  Raises sections.
- A docstring names the thing; it doesn't inventory fields, branches or guarantees. Cut the
  clause-per-aspect sentence ("…, with the lead protected") and trailing clauses about invariants,
  fallbacks or creation timing.

```python
"""Who belongs to a team and in what capacity, with the lead protected."""  # Bad
"""Members of a team and their capacities."""                               # Good
```

- Describe the normal path only, without hedges for rare ones ("…for the order, when one exists");
  handle those in code and tests. An optional field's docstring still says it may be absent.
- A provider docstring names the operation and what callers must know; wire selectors and field
  counts belong in the transport contract and its tests.
- Migration revision `upgrade()`/`downgrade()` docstrings are the one longer form: name the concrete
  schema or data transformation — its principal target shape or constraint — and the reader or
  writer requirement it serves, in a few concise lines. Generic text ("Apply this schema revision")
  fails; an auxiliary preparation purpose doesn't replace the reason; no Args/Returns/Raises. The
  exception covers only revision files.
- Docstrings, comments and log messages never spell out an internal role, permission or scope
  identifier (`tenant:member`, `scope:read_billing`); name the concept in words. The literal lives
  only in the code that evaluates it.
- Docstrings and comments describe current behavior only: never what the code replaced, used to do,
  was deleted, the task, fix or PR, or its callers ("previously", "legacy", "used by X").

### Comments

- A comment exists only for a third-party quirk the code can't show — an SDK bug, a surprising
  library contract, protocol behavior — in 1–2 factual lines.
- A limit, format or header a standard sets is stated by the value and a test (add one where none
  covers it), not a comment: `Field(min_length=2, max_length=2)` cites no ISO standard. A workaround
  the code already makes evident needs none.
- If our own code needs a comment to be understood, refactor it (rename, extract, split) instead.
- Never explain behavior in a comment; a test that fails on regression specifies it.
