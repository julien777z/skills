---
description: Apply when changing Python routes, dependencies, request handling, or responses.
alwaysApply: false
paths:
- '**/*.py'
---

# FastAPI Rules

## Layering

- Dependencies point one way: `routes/` → `services/` → `lib/` → generated clients and ORM.
  - `routes/`: the `<surface>_router = APIRouter(...)` declaration and its handlers, nothing else —
    no business logic, cache keys, shapers, transform helpers, shared sub-handlers or dependency
    aliases. No non-routing module under `routes/` for other route files to import.
  - `services/<surface>.py`: route-facing orchestration and FastAPI dependency functions; a large
    surface becomes `services/<surface>/` with topic modules, an empty `__init__.py`, and imports by
    submodule.
  - `lib/<domain>/`: gateways, persistence helpers, caches, and policy helpers with no route-facing
    signature.
- A handler makes exactly one call: a service function, or a lib gateway for pure pass-through.
  Stitching calls, branching on an intermediate result, querying or persisting, or building a
  response model from rows belongs in a service that returns the response model.
- Handlers depend on the project's database-session dependency, which owns the transaction.
- `Annotated` dependency aliases are declared once, in the app's one dependency module, and imported
  by name; never in a route file. A parameterized guard is one factory there, used as
  `Depends(require_permission(Permission.VIEW_REPORTS))` at the route, not an alias per argument.
- Authentication, CSRF validation and rate limiting are FastAPI dependencies, never guards called
  inside each handler. Inject sessions and auth with `Depends()`; declare parameters with `Body(...)`,
  `Path(...)` and `Query(...)`.

## Route Organization

- Name each router for its surface (`invoices_router`, never `router`) and import it by name. Include
  routers with a loop over a tuple, a one-item tuple for one router:

```python
for router in (invoices_router,):
    app.include_router(router)
```

- One `APIRouter` per file. Several surfaces become a package with one module per router and an
  `__init__.py` that imports each and lists it in `__all__`. Compose a router mounted inside another
  in the application's composition module.
- A single handler earns no router or module: put it on the router owning its resource, under that
  resource (`/records/{record_id}/body`, not `/records/bodies/{body_id}`). A new router is for a
  resource no router addresses, or a prefix, tag or guard the existing one can't carry — not a new
  verb, response model, or expected future handlers.
- Route files import service functions by name. A handler never shares a name with the service it
  calls; the handler name is the OpenAPI operation id, so rename the service.
- Name handlers for the domain action (`create_<resource>`, `leave_<resource>`), never HTTP verbs or
  persistence mechanics. Never name a route module or router `write`; name the topic.
- Public routes expose reversible membership changes (leaving an organization), never deletion of
  organizations or members; lifecycle deletion stays in the library that owns it.
- Inbound provider webhooks live in a `webhooks/` package by provider, not `routes/`: they
  authenticate by provider signature verification, carry provider payloads, and need rate limits
  that tolerate a provider's single source IP.

## Request Validation

- Validate lengths and types on the Pydantic request model, never in handlers or route-facing
  services, and add no runtime field-presence checks there. Prefer dedicated field types from the
  shared model layer, `pydantic` or `pydantic_extra_types` (`PhoneNumber`).
- Independently required fields are simply required; `model_validator` only for cross-field rules
  (a team name required when `is_team_invite`).

## Route Metadata

- Never pass `name`, `summary` or `description` to a route decorator; FastAPI uses the docstring.
- The docstring states the operation, not the router, prefix, tag, guard or caller role: "Change the
  identity fields of a user", not "…an admin may correct on a user".

## Privileged Surfaces

- In an app the public reaches, a privileged router is declared `include_in_schema=False`, keeping
  the tag it would have if published:
  `APIRouter(prefix="/admin/users", tags=["admin"], include_in_schema=False)`.
- Hiding it is never the access check; the route guard still refuses the caller.
- Judge by who reaches the app, not the path or role: a privileged router beside public ones is
  hidden wherever it lives; a public route under `/admin` is not.
- An app no unauthenticated stranger can reach (private network, internal origin) publishes every
  route, so its client gets the types; leave the flag off there rather than setting it `True`.

## Responses

- Use the repository's standard envelope and response models, one pattern for success,
  pagination and errors.
- A response carries data, never display text (labels, titles, step names, descriptions); send the
  identifier the client keys its own text off.
- A server-composed error names what went wrong in actionable words, never assembled from step,
  page, field or state names the client owns; drop any value present only to phrase an error.
- Success with no payload uses the project's no-payload success envelope with
  `response_model_exclude_unset=True`; never a generic envelope specialized as `None` with
  `data=None` (its OpenAPI types `data` as `null` and breaks generated clients), nor an invented
  empty model.
- Await the service call into a variable, then construct the response; never await inside the
  constructor.

## Error Handling

- Failures raise; never return an error string, a list of errors, or a success-shaped result the
  caller must inspect.
- Raise the standard API error directly with `status_code=HTTPStatus.X` and `detail="..."` at the
  failure site. No status helpers (`bad_request(...)`) and no log-and-raise wrappers: log, then
  `raise ApiError(...) from exc` inline. Services may raise it where a domain check maps straight to
  an HTTP error (403).

## Pagination

- No unbounded query endpoint: anything that can return more than 100 entries paginates, and list
  and export endpoints take `offset` and `limit`. A hard-coded large limit (`limit=10000`) is a
  smell. A limit above the project's central maximum raises `ValueError`.
- Never offer a fetch-all helper from producer-side code (client, gateway, shared surface): it hides
  an unbounded cost behind one call. A consumer that needs every page writes the loop at its call
  site against the paginated read and stops once its purpose is met; two such loops are fine.
- First establish that every page is needed: the primary, the latest or a count is not, and an
  operation that exists only to act on every record is usually the thing to delete.
- The one exception is a domain service owning one complete read of its own collection, when every
  consumer needs every page: one per collection, paging the bounded read, named for what it
  returns, never on a client or gateway.
