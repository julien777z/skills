---
description: Apply when defining Pydantic models and settings, placing or converting models, or changing validation and serialization.
alwaysApply: false
paths:
- '**/*.py'
---

# Pydantic Rules

## Model Design

- Every data-holding class is an explicit Pydantic `BaseModel` subclass: never `@dataclass`,
  `NamedTuple` or `pydantic.create_model` (a dynamic model means the design needs a named class).
- Annotate with concrete model classes; `Protocol` is only for behavioral interfaces (callbacks,
  duck typing), never for data.
- Models live under the package's `models/`, in concept-named files (`models/submission.py`), never
  beside operational code or in a catch-all `models.py`. Model files hold only declarative models,
  enums and behavior intrinsic to validating or representing them: no registries, runtime mappings,
  collaborators, filesystem layouts, I/O or orchestration.
- A zero-argument boolean describing state or capability is a `@property` (`can_access_admin`),
  not a method.
- No `__init__` on a model; use fields, validators, `model_post_init` or classmethods.

## Validation and Configuration

- Configure with `model_config = ConfigDict(...)`; validate with `model_validator`, only where
  validity depends on several fields together.
- Never add a validator to coerce enum strings; fix the enum values to match the real contract.
- A value with one canonical form (a case-insensitive username or hostname, a trimmed upper-case
  code) is normalized once by its field's type or validator, or a normalizing column type. Service
  code never calls `.lower()`/`.strip()` on it, and compared input goes through the same type.
  Migrate stored rows to the canonical form in a migration revision with the change.

```python
Hostname = Annotated[str, AfterValidator(str.lower)]
```

- Each setting has one canonical name across declaration, environment writers, explicit
  construction, readers and docs. No aliases, alternate names, or remapping through validators or
  custom sources, even for one spelling; change the declaration and consumers together. Native
  environment case handling and nested-path encoding are not second names.

## Model Construction

- Never convert between owned models with `Target(**source.model_dump())`,
  `Target.model_validate(source.model_dump())` or `Target(**source.__dict__)`: it hides the
  contract link, collides with explicit fields, and can re-run normalization or encryption.
- A reusable single-source conversion is a classmethod on the target,
  `from_<source>(cls, source) -> Self`, naming its fields. When source and target are the same noun,
  qualify the source: `from_orm_<noun>`, `from_<system>_<noun>`.
- Several distinct inputs: a `build_*` classmethod on the target. Single-use compositions stay
  inline. Where importing the source would invert dependency direction, put `to_<target>(self)` on
  the source.
- A long field-by-field copy means consolidating the models or nesting the source as a field.
- `model_dump()` (never `dict()`) only at boundaries leaving the typed layer: JSON, persistence,
  caches, logs.

## Fields and Serialization

- `Field(...)` only for real constraints (`min_length`, `max_length`, `ge`, `le`, `pattern`) or an
  alias, never just a description; field names explain themselves.
- Field names are `snake_case` even when the external payload is `camelCase`; map it with
  `Field(alias="lastName")`.
