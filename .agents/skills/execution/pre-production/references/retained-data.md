# Retained Data

- For a requiredness change, establish the data's retention scope under `pre-production`'s Product State before
  deciding what the revision keeps or clears; required columns don't oblige keeping disposable rows.
- **A value computable from fields every record already holds is computed where it is read**, or by a
  generated column or expression index where a constraint or query needs it, never stored as a copy
  the application writes and a migration backfills; only a value that needs a new stored field
  takes the backfill rule below.
- **A value a design needs that existing records lack is required and backfilled, never optional**,
  where its absence is no domain state and it can be derived or the records are disposable. This
  includes a value read at request time from a related record some records lack. Make it required
  where the domain places it: on the related record only if the domain gives every record one,
  otherwise on the record that needs it, with column, wire field and model all required. That
  placement is settled here, not asked.
- Never keep the column nullable, proceed without the value, send a provider less than it requires,
  fill it at request time with a value that isn't the record's own (such as another actor's), or
  refuse, skip, delete or error on records lacking it where a source or placeholder can supply it.
  Released user data with no authoritative source is a retention question, asked before the design
  is offered.
- Backfill from the authoritative source. Without one, use a type-valid placeholder only for a
  legitimate domain state, or for disposable data when it describes the record (a placeholder consent
  date), never an invented entity, identity, ownership or scope. A disposable row needing one of those
  with no source is deleted by the migration. Never overwrite a known value, fabricate a placeholder
  in runtime code, or keep a permanent schema default just to ease a migration.
- **A backfill writes each row's value under the new contract**, never one that keeps old behavior: a
  flag exempting pre-change rows, or a branch on creation date or stored version, is a fallback
  written into data. Backfill a new fact (who, when) from its authoritative source. A comment saying
  earlier rows keep the old behavior marks a fallback to remove.
