---
description: Apply when editing Python typing, imports, modules, constants, functions, control flow, or logging.
alwaysApply: false
paths:
- '**/*.py'
---

# General Python Rules

These cover Python modules; generated packages and files another toolchain owns follow that
toolchain's conventions.

## Typing

- Modern hints: `str | None`, `list[T]`, `dict[K, V]`, abstract types from `collections.abc`. Use
  PEP 695 generic syntax where it improves an interface and the minimum Python is 3.12+.
- A classmethod returning a new instance of its class returns `Self`; other classmethods name their
  return type.
- No annotation uses `typing.Any`, in application or test code, and neither do its escape hatches: a
  `cast(...)` that silences the checker, or `*args`/`**kwargs` passed through instead of declaring
  the callee's parameters. A narrowly scoped cast is allowed only for what the type system cannot
  express. Instead:
  - a type that varies with the caller is a `TypeVar`, `ParamSpec` or generic class;
  - a truly unconstrained input is `object`, narrowed with `isinstance` where read — never a stand-in
    for a shape you could name;
  - a known data shape is a `TypedDict` or model; a behavioral interface is a `Protocol`;
  - an override of a third-party signature typed `Any` takes `object` parameters and returns a
    generic or concrete type.
- Fix typing at the source hint or with a precise narrowing at the boundary, never by expanding a
  transformation into a key-by-key copy to satisfy the checker.
- Mapping-shaped data is a `TypedDict`, not an inline dict or `dict[str, object]`. A persistence or
  update payload (`upsert(...)`) gets its own `TypedDict` built inline at the call site. No
  free-floating `build_*`/`make_*` function whose only job is constructing a `TypedDict` or model
  from another shape.
- Build every `TypedDict` by calling its constructor with keywords — `WidgetUpdate(field=value)`,
  never `x: WidgetUpdate = {...}` or a bare dict where the parameter is typed. This covers
  module constants, nested rows, and an SDK's typed params and options at every nesting level
  (`sdk.params.CreateParams(owner=sdk.params.CreateParamsOwner(...))`). Tests assert with the same
  constructors.
  - For a `TypedDict` owned by a package the code may not import (such as a skill's client), declare
    the keys you read as your own `TypedDict` beside the binding; never import the package's type,
    under `TYPE_CHECKING` included.
- No name you write or reference ends in `TypedDict`; name it for its shape. Where an SDK ships a
  model class and a `…TypedDict` twin, pass the model class.
- Parameters that always travel together and describe one concept become one typed object.
- Time is `datetime`, never a Unix integer; a duration is `timedelta`, never a bare number of
  seconds.
- `Enum` for internal named states; `StrEnum` when the string values are part of a persisted,
  serialized or external contract. Format presentation text at the output boundary.

## Naming

- A leading underscore marks only a nested definition (an inner function or inner class). Never on
  module-level functions, classes, models, enums, `TypedDict`s, aliases, constants, any method, or
  module and file names. Express privacy with module boundaries and `__all__`. Dunders and
  third-party names are out of scope.
- Domain-specific parsers, builders, formatters, converters and validators carry the domain in the
  name (`parse_invoice_response`, not `parse_response`); unqualified names are for
  domain-independent helpers in `utils/` whose signatures name no domain type.
- Name a guard for the condition it asserts — `assert_revocable_key`, not
  `refuse_dropping_the_last_key` — and never for a broader property than it checks.

## Imports and Modules

- Import the symbols you use, never the module they live in; a module import is only for a module
  passed around as an object.
- A caller and callee sharing a name is a naming defect: rename the callee for what it alone does.
  Reaching through the module or aliasing hides it.

```python
# Bad: reaching through the module to dodge the collision
from billing.invoice import gateway


async def pay_invoice(invoice_id: UUID) -> Payment:
    return await gateway.pay_invoice(invoice_id=invoice_id)
```

```python
# Good: the callee says it crosses a service boundary
from billing.invoice.gateway import pay_invoice_in_ledger


async def pay_invoice(invoice_id: UUID) -> Payment:
    return await pay_invoice_in_ledger(invoice_id=invoice_id)
```

- All imports at the top, contiguous (no code between them), grouped stdlib / third-party / local.
  Never import inside a function, method or test.
- Absolute imports anchored on the package name, never `..` parent segments. Exceptions:
  `__main__.py` may import its own package relatively for bootstrap, and `__init__.py` may use
  explicit relative re-exports.
- No import aliases for project modules. The only `as` form is the re-export marker
  `from pkg.module import Name as Name` in an `__init__.py` beside `__all__`.
- Never write a shim module that only re-exports for compatibility; update consumers to the
  canonical source.
- `__init__.py` is empty or only explicit re-exports plus a literal `__all__`, test packages
  included: no definitions, data, computation or side effects.
- Before adding a module, read the existing owner and its consumers. Extend it when the new code
  shares its responsibility, dependencies and lifecycle; split only for distinct ownership,
  dependency direction or independently used surfaces; consolidate fragments with no such
  distinction. A package is for several justified modules with one owner; its modules are named for
  their responsibility without repeating the owner.
- A folder holding one module (`thing/thing.py`) collapses to `thing.py`, unless a second module is
  already drafted, the folder names a category the codebase keeps extending (`adapters/`), or it
  fences off code the shipped source does not use (test helpers, fixtures).
- Moving a module into a subpackage: convert its relative imports to absolute and re-anchor
  `__file__`-derived paths, rather than adding `.parent` until it works.
- Generic, stateless, cross-cutting helpers go in `utils.py`, or a `utils/` package of topic-named
  modules imported by submodule. Owner-specific helpers stay with their owner; `utils` is no dumping
  ground.

### Entrypoints

- Command-line parsing and execution live together in `__main__.py`, run as `python -m <package>`
  unless a reusable console entry point is needed. No separate `cli.py`, trivial `main()` wrapper,
  or layered `run()`/`main()`/guard for one entrypoint.
- Command outcomes are a descriptive enum, converted to an exit code only at the CLI boundary.

## Suppressions

- Never add an inline suppression (`# pylint: disable`, `# pyright: ignore`, `# type: ignore`,
  `# noqa`), except the outermost-wrapper broad catch in `python-boundaries.md`. Fix the cause: a
  precise annotation, a decorator typed with `ParamSpec`, the right import.
- A third-party package's missing or incomplete types are its gap. Write no stub, `typings/`
  directory, cast, wrapper, checker plugin, inference transform or script (or tests for them) to
  quiet them; delete any you find.
- Instead, turn the category off once in the tool's configuration (or filter it once in the lint
  gate), with the reason beside it, for every package and file — only when it reports third-party
  missing or unknown types, or misreads a construct the codebase relies on everywhere. It applies to
  our code too, and every other check stays on. Generator-emitted directives stay.
- A package the user owns is not third-party wherever it lives: publish its types at its source
  (`py.typed` and the annotations its public surface needs).

## Constants

- Dependency-independent constants, enums and type aliases go after imports, before functions and
  classes; a declaration that needs a runtime definition follows it.
- Constants are `Final[T]` with UPPER_SNAKE_CASE names. A `Final` mutable object finishes its setup
  in the initializing expression.
- Extract a literal only when reused or domain-meaningful; keep trivial single-use ones (`"-"`)
  inline.
- A structured string from variable parts is one named template used with `str.format(...)`, not
  prefix and suffix constants.
- Compile regular expressions once at module scope and call the compiled pattern's methods.
- Status codes come from `HTTPStatus`, never integers. Error identifiers and messages are enum
  members, not a constant per string.
- A family of same-shaped constants — parallel patterns, per-kind values, several things each set
  up by the same settings — is one mapping keyed by an enum, each entry the same small model. The
  test is what they configure, not their type or prefix. Convert when adding to such a run.

```python
EVENT_PATTERNS: Final[dict[EventKind, re.Pattern[str]]] = {
    EventKind.CREATED: re.compile(r"^created:"),
    EventKind.REMOVED: re.compile(r"^removed:"),
}
```

- Never commit development or test secret values, or their hashes, into application or library
  code, not even to reject them. Real secrets live in the secrets manager; test secrets in test
  configuration (`pyproject.toml` env), never `.py` source.
- Never branch on the environment in application code to relax or vary security posture. Backend,
  keys and credentials are deployment configuration; code states one required contract that holds
  everywhere.
- Let a third-party library validate its own contract; do not duplicate its checks behind an
  environment gate.

## Functions

- A function whose body is one call to another — forwarding its arguments or fixing one — is
  banned; call the canonical function at the use site and name the argument there. The same holds
  for third-party constructors. Where an argument must not vary, encode that in the callee's
  signature or type.
- Inline a trivial fallback (`config or APPLICATION_CONFIG`) instead of a resolver wrapper.
- Binary outcomes return `bool`, never `0`/`1`; multi-state outcomes return an enum, never bare
  integers. A subprocess return code converts to the domain enum before it travels.
- Don't rebind an unchanged argument to a second local name; name the parameter right.
- Where omission and an explicit `None` differ, use the one shared `Undefined` sentinel from a
  neutral owner, never a feature- or transport-specific one.
- Mutate Pydantic models by normal assignment; `object.__setattr__` only where assignment is
  unavailable (frozen models, descriptor bypass), explicitly.

## Control Flow

- Branches with the same body combine with `or`. To pick a source and read the same fields, resolve
  the source once with `or` instead of an `if`/`else` per field.
- Find-first is `next((x for x in items if ...), None)`; filtering is a generator or `filter(...)`,
  not a loop with a nested `if` and `append`/`return`.
- Dispatch on one subject against several enum members, literals or discriminants with `match`
  and `case _`, whether the alternative is an `if`/`elif` chain or a run of early-return guards.
- Many independent flags selecting fields or columns are a declarative mapping iterated in a loop;
  column names, header labels and other user-facing strings are enum values, not scattered literals.

## Logging

- `logging`, never `print()`, for diagnostics, status and progress, in scripts and CLIs too.
- Each ordinary module declares `logger = logging.getLogger(__name__)` at the top — named `logger`,
  never `LOGGER`, not annotated `Final`. Use the fitting level.

## Cleanup

- Never delete intentional feature logic because it looks extra: check the request, nearby tests
  and call sites first. Where a style rule conflicts with clear feature intent, keep the behavior
  and ask.
