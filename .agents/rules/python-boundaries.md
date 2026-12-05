---
description: Apply when changing Python settings, client injection, service layering, dead code and guards, caching, external API calls, or error handling.
alwaysApply: false
paths:
- '**/*.py'
---

# Python Boundaries

## Configuration

- Each configuration owner (application, worker, script) has one descriptively named
  `BaseSettings` class (`ActionConfig`) alone in its `config.py`: no runtime instance, registry
  schemas, provider payloads or other models there, and never settings in `models/`, `settings.py`,
  an executable or an operational module. Don't merge unrelated owners into one class. Instantiate
  once at the owner's composition boundary and pass or import that object.
- A value is a setting only when its owner is likely to change it without changing the code that
  reads it — per deployment, environment, release, or at runtime. A timeout the owner will revisit
  is a setting; a parse pattern or protocol-defined limit is a typed module constant beside its code.
  Unclear evidence leaves the value where it is.
- Give a setting a typed default only when production gets full behavior from it; let
  `pydantic-settings` load the environment. `TypedDict` is for static non-configuration data.
- Before declaring or reviewing a setting, read its operations, consumers, and example and test
  configuration. A required setting (no safe default, no documented absence — an endpoint, API key,
  secret) is a required non-nullable field with a nonempty constraint, never `str | None = None` or
  `""`. Optional only for a documented absence contract, declared on the class, never via a
  missing-value check in a consumer.
- Use Pydantic types and built-in constraints for what the application needs. Treat provider
  credentials as opaque: no format, prefix or mode validation. Custom validators only for an
  established application invariant built-ins can't express; moving a manual check into a validator
  does not make it a requirement.
- Expose derived settings as typed properties or computed fields. Supply newly required values in
  deployment, bootstrap and test configuration.
- No filler settings (`DEFAULT_ENVIRONMENT`) and no helpers (`get_environment`) for a value the
  settings object already has.
- A provider's sandbox and production hosts are constants in its package, selected by the
  canonical environment check (`is_production`), never a provider-specific environment setting.
- Never read `os.getenv`/`os.environ` in application, service or library code; read the settings
  object. A one-off script may read `os` when a settings model would be overhead.
- A function whose behavior depends on a setting reads it itself. No parameter carries a setting or
  a value derived from one (an environment check) that the caller read:
  `render_receipt(order, show_debug_footer=not CONFIG.is_production)` becomes
  `render_receipt(order)`, and `order.is_refundable(window=CONFIG.refund_window)` becomes a property.
  The same holds for any value every caller takes from one shared source. Tests set the setting,
  never an argument added for them.
- A settings field that populates an environment variable a third-party library reads is in use;
  keep and validate it.

## Clients and Layering

- Pass runtime clients and stateful collaborators through constructors or parameters, never module
  globals, service-locator getters or default parameter values. Wire them at the application
  boundary: request-scoped frameworks inject into routes; workers, RPC and tools get them from
  startup wiring.
- `lib/` never imports `services/`; infrastructure both need (client factories, session wiring,
  config) lives in `core/`. A route-facing orchestrator (request-shaped input, response model)
  belongs in `services/`; a `services/` module that only wraps API calls is a gateway in
  `lib/<domain>/gateway.py`.
- Split a service mixing orchestration, API calls, policy and mappers into orchestration, gateway
  and domain-helper modules, keeping its public signatures stable.
- A derived state several functions compute (missing stages, completion) has one helper reused on
  every read path.
- A provider's declarations (enums, request and response models, host constants) live in its
  package; a core enums module holds only the application's own vocabulary.
- Persisted, queued and cross-service identifiers (handler names, event names, state keys) are
  explicit constants or enums in shared contract modules, never `function.__name__`.

## Dead Code and Guards

- Application code with zero non-test consumers is deleted with the tests that only exercise it.
  Count consumers on the branch it merges into and the open branches it ships with, in every
  repository the user controls. Consumers are live code that reads the symbol, serialization, or an
  `__all__` export another package imports — never tests, and never a symbol itself dead.
- A guard, validation or branch for a state no writer can produce is dead code. Before adding one,
  read every path that creates or changes the value, concurrent writers included. Leave it out (with
  its message and tests) when writers or an earlier check already exclude the state. Defense in
  depth, a clearer status or a future writer is no reason to keep it.
- An earlier check covers only what held when it ran: across an `await`, lock wait, transaction
  boundary, or read-then-write gap where another request can change the value, the later check
  (including a re-read after locking) decides and is not a duplicate.
- Where the state is reachable, the check goes on every sibling path answering the same question.

## Caching

- Never cache in a plain dict (module, class or any in-process container) data that must stay
  correct across requests, workers or deployments. Use Redis or the shared caching layer with an
  explicit TTL, and pair each write path with invalidation on mutation.
- The only dict-shaped cache is request-scoped memoization in a `ContextVar`, reset per request and
  invalidated on writes within it.
- `@cache` only for expensive, deterministic, side-effect-free, parameter-light per-process builders
  (an AI agent, parsed static config). Never for anything depending on request data, sessions, auth
  or time.

## External APIs

- Use `httpx`: inject an `httpx.AsyncClient` created at startup, `raise_for_status()` where
  appropriate, parse with `json()` or `text`. Give an SDK that runs on another HTTP library an
  `httpx` client through its supported interface, keeping the SDK's timeout.
- In async code, run a synchronous SDK off the event loop (`asyncio.to_thread`).
- Confirm an SDK method exists (official docs, or `inspect`/`hasattr` on the installed SDK) before
  coding against it. Call it directly: no `AttributeError` fallbacks or alternate call shapes.
- Implement only the real contract of the boundary. A `UUID` column means `UUID` parameters, never
  `UUID | str` with runtime conversion; convert once where the raw value enters.
- Read required data from its canonical source completely. Never wrap the lookup in `try`/`except`
  that continues with a guessed, default or degraded value; let the failure propagate. Handling an
  expected state of valid data (no optional variant) is fine.
- Never write fabricated placeholders (`user-{id}@blank.com`) to satisfy NOT NULL or UNIQUE. Fetch
  the real value from its authority or make the caller supply it; legacy backfills belong only in
  migrations.

## Errors

- HTTP-style error types live in `core/errors.py`. Import the canonical type under its own name;
  create it if missing instead of adding import or compatibility fallbacks. Raise the framework's
  standard error type, never a hand-rolled JSON error body.
- Never catch bare `Exception`. Catch the specific type — for a generated or SDK client, its
  documented exception. Two exceptions: a test exercising the broad catch, and an outermost wrapper
  (a worker's job loop, a request boundary) that logs with traceback and returns a failure result,
  with its broad-catch lint finding disabled on that line only.
- The function that raises owns the message: one condition, one message, written at the raise
  site. No parameter carries error text in; facts like a limit go in as data the message formats.
  Callers tell refusals apart by error type, never by message.

## Tests and Seams

- Prefer injection or fakes over deep patching. Keep one patchable client seam at the owning
  boundary; never add a forwarding helper only as a patch target.
- Patch the consumer's own binding, at the shallowest seam it reads. A symbol import binds at
  import time, so patching the defining module silently does nothing.

```python
# consumer.py: from billing.ledger.gateway import charge_card
monkeypatch.setattr("billing.ledger.gateway.charge_card", mock)  # Bad: mock never fires
monkeypatch.setattr("billing.consumer.charge_card", mock)        # Good
```
