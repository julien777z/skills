---
description: Apply when designing or changing HTTP clients, provider calls, server API operations and policy, or response statuses.
alwaysApply: false
paths:
- '**/*.py'
- '**/*.ts'
- '**/*.tsx'
---

# HTTP Rules

## Server APIs

- Clients can call, reorder or replay any request. A UI sequence, client flag or a request
  arriving never proves prerequisites were met or the caller is eligible.
- Expose domain operations, not generic setters for consequential state. The operation owning a
  transition checks the caller's authority and resource scope, current server state and
  prerequisites before applying it; a client-proposed transition never substitutes, on any
  endpoint.
- A client may express intent or start setup; restrictions and eligibility derive from the
  operation's meaning and server policy, never a client toggle. Reuse the policy gate in every
  operation it protects.
- An operation that sends a message is idempotent: the same message to the same recipient about the
  same subject within a short window returns the first success and sends nothing. The check is
  atomic, shared across processes and keyed on what makes the message the same; a refusal or
  cooldown error on the repeat is a defect. A repeat that contradicts a state change (confirming a
  confirmed booking) keeps its conflict.

### Permissions and disclosure

- Each permission grants one capability and stands alone: none requires, implies or outranks
  another, and no grant is refused for lacking a companion.
- An operation requires only its own permission and runs for anyone holding it, whatever page
  groups it; no route, router, middleware or shared check adds a second.
- Response data another permission guards is withheld or masked unless the caller holds that one
  too. A field revealed at several levels gets one permission per level, never a combination; the
  most revealing level held applies.
- The disclosure rule lives on the response field and is published in the API schema. The server
  sends masked values already masked; clients derive what is withheld from the caller's permissions
  and that rule, never a per-response list.
- Refuse a write to a field the caller cannot see, and a request whose parameter — filter, search
  term, sort, grouping, count — names a field or detail the caller cannot see. The same operation
  without it runs; a search or default ordering naming no field runs and omits that field.

## Clients

- Check whether the provider's official SDK covers the endpoints and features before writing HTTP
  calls; use it where it does, and the shared HTTP helper or established client where it doesn't.
- An official SDK's timeout and retries stand: construct and call it without overrides. Override
  only for an integration-specific reason (the SDK has no timeout; calls legitimately run long; a
  user-facing path must fail sooner), never as a bare number: SDK or provider behavior goes in a
  comment beside the value, and a reason this code owns goes in the value's name. This beats the
  general advice to put a timeout on every call.
- A transport handed to an SDK in place of its own keeps the SDK client's timeout and retries, from
  its docs or source, as a value named for that (`PROVIDER_SDK_TIMEOUT`) without a comment.
- A client built with no SDK behind it sets its own timeout.
- Use the shared HTTP helper and its centralized retries, auth headers and parsing instead of
  ad-hoc clients deep in application code. Keep raw `response.json()` parsing at the boundary.
- Call internal services through a generated or shared typed client; create one for a boundary used
  repeatedly rather than hand-rolling it twice.
- A server rule the client must apply (which permission discloses a field, which values a field
  accepts) reaches it through the generated contract and regenerated types, never a hand-written
  copy.
- Treat the whole `2xx` range as success.
- An unsuccessful response gets one error branch: report the status and raise the caller's error,
  with no per-status messages and no mapping of a provider's codes onto our own messages. The one
  status distinction is retrying a transient 429, 502, 503 or 504 in the shared client.
- Read a domain outcome from a successful response's body, never from a refusal's status.

## Response Statuses

- Every success is 200, creates and deletes included, never 201, 202 or 204. A failure is 400
  (invalid client data included, never 422), 401, 403, 404, 409, 429 or 500. Rarer statuses (408,
  412, 413, 501…) are expressed by the message instead.
- Never answer 502, 503 or 504: a proxy edge replaces their body with its own page. Answer 500 and
  log the upstream's status at the failure site.
- A table mapping another protocol's codes (gRPC) maps onto this set, with unlisted codes falling to
  500. The generated API schema documents the statuses actually sent, not overridden framework
  defaults.
- Redirects keep their `3xx`, and a protocol whose specification fixes a status keeps it (OAuth
  dynamic client registration's 201, a WebSocket upgrade's 101). HTTP's own recommendations (201 on
  create, 204 on an empty body) are not such an exemption.
