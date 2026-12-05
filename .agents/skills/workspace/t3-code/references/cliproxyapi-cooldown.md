# CLIProxyAPI cooldown recovery

1. **Find the proxy that served the request.** Read the failing request's environment, provider
   instance, model and error; resolve the effective endpoint to the running proxy by service
   routing, runtime identity or a matching request log (reproduce in a separate T3 chat if needed).
   A localhost listener, a matching service name or another proxy's HTTP success does not identify
   the path.
2. **Match the credential.** Map the provider account (organization included) to one entry in that
   proxy's credential list and its `auth_index` — never by display name or pooled usage. Read every
   active cooldown on it, model-specific ones included. The user's confirmed reset is evidence for
   that account (don't ask again). Compare it with each block's recorded reason and time; keep any
   block backed by a newer rejection or a separate limit.
   Skip quota endpoints: a pre-reset quota reading or a quota call's 429 proves no inference limit.
   The reset clears all of the credential's cooldowns, so use it only when every one is stale.
3. **Clear it.** Use **Clear cooldown** on the management page, or (v8)
   `GET /v8/management/credentials` and `POST /v8/management/routing/cooldown/reset` with
   `{"auth_index":"<index>"}`, after checking the
   [management API contract](https://github.com/router-for-me/CLIProxyAPI/blob/main/docs/management-api-v8.md)
   for the running version. Use the management credential through its existing authorized route and
   keep keys and account identifiers out of logs and reports. If authentication is temporarily
   locked, wait for the stated expiry. Never restart the proxy, change routing settings or spend a
   second allowance reset.
4. **Verify.** Read back the credential's routing state, then (with **Wake now** if the test chat is
   snoozed) get a completed reply from the same model and provider instance on that environment. If
   it fails, match the new error to the proxy and upstream before acting again.
