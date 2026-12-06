---
description: Apply when defining tables or relationships, writing queries, or handling sessions.
alwaysApply: false
paths:
- '**/*.py'
---

# SQLAlchemy Rules

## Table Definitions

- SQLAlchemy 2.0 declarative models on the project's shared base classes, with explicit
  `__tablename__` and `__table_args__`, and `Mapped[T]` + `mapped_column(...)` for every column.
- Prefer schema-qualified foreign keys from typed configuration:
  `ForeignKey(f"{CONFIG.DATABASE_SCHEMA_NAME}.authors.id")`.
- Use PostgreSQL types where they fit (`JSONB`, `ARRAY`, SQLAlchemy `Enum`). Event and timeline
  columns are `DateTime(timezone=True)`, dates are `Date`, and application timestamps are UTC
  (`datetime.now(UTC)`).
- No SQLModel APIs (`table=True`, `Field(...)`, its `Relationship(...)`).

## Relationships

- Import related models under `TYPE_CHECKING` with string annotations.
- Load relationships with `lazy="selectin"` by default to avoid N+1 queries; state `back_populates`,
  `cascade` and `foreign_keys` explicitly where needed.

## Query Methods

- Use the project's shared ORM helpers for reads, pagination, counts, inserts, upserts and updates,
  following their existing `where` patterns. For a new operation, add or extend a helper on the
  shared base and call it from the service, rather than hand-building `session.execute(select(...)
  .join(...).where(...))` in service code.
- Where helpers treat bare `None` as omitted, persist `NULL` with the project's explicit SQL-NULL
  sentinel.
- A single-row update path for one loaded entity; a bulk update only when one statement
  intentionally changes many rows.
- Don't mutate attributes and flush by hand when a helper covers the operation, and don't refresh an
  entity a helper already updated and flushed.
- Direct `Session`/`Connection` execution only for advanced operations the helpers can't express.
  Trace its statement construction first: it must be native ORM, Core or Alembic constructs.
  Handwritten SQL in `text()` or `exec_driver_sql()` does not qualify. Unsupported syntax gets a
  typed SQLAlchemy expression or DDL extension with dialect compilation and identifier quoting.

## Sessions and Transactions

- Service functions take an `AsyncSession` and never create their own or call `commit()`; the
  database-session dependency owns the transaction.
- The one exception is a commit boundary: a write that must survive the caller's rollback, such as
  an audit record. That helper opens its own session, makes that one write, commits and returns,
  taking no caller session. Name it for the guarantee it gives and use it only when the write
  cannot share the caller's transaction.
- A row the caller wrote but hasn't committed is invisible to another transaction, so a foreign key
  to it fails there: commit the parent through its own commit boundary before the separate
  transaction that references it.
