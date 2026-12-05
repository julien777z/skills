---
name: t3-code
description: Inspect and configure T3 Code environments, providers, and settings. Use to reach a remote T3 terminal, manage provider environment variables, disconnect or remove a remote environment, or diagnose provider quota and cooldown errors.
short_description: 'Manage T3 Code configuration and provider environment variables.'
---

# T3 Code

Configure the selected T3 execution environment through its native interfaces. Discover the actual
provider instance IDs — a display name, model name or local checkout never identifies the target.
Use SSH only for a confirmed cloud server; reach a personal computer through T3's existing
connection (T3 Connect for a registered device).

## Environment variables

`scripts/env.mjs` (Node.js 22+, run from this skill's directory; path in `T3_ENV_SCRIPT`):

- `list` — provider IDs, names, drivers and variable names, never values.
- `merge` — `.env` text or a JSON object of strings on stdin or `--file` (`--format auto|dotenv|json`).
- `set NAME` — one literal value (empty or multiline allowed) on stdin or `--file`.
- `unset NAME ...` — removes only those names.
- `--provider ID` (repeatable); `--ssh user@host` with optional `--identity`/`--known-hosts`, else
  local; `--base-dir` for a non-default data directory; `--t3` for the CLI path.
- Everything is a preview until `--apply`. Pass the same `--expect-environment <id>` to preview and
  apply. An authorized request covers applying its disclosed batch without asking again.

```sh
node "$T3_ENV_SCRIPT" list --ssh user@node.example --expect-environment "$T3_ENVIRONMENT_ID"
cat ./provider.env | node "$T3_ENV_SCRIPT" merge --ssh user@node.example \
  --expect-environment "$T3_ENVIRONMENT_ID" --provider "$T3_PROVIDER_ID" [--apply]
```

Merge semantics: matching names are replaced; every other variable and provider field is kept; an
empty value is a value, never a removal; new names are non-sensitive, existing ones keep their
sensitivity and redaction markers; a name with both sensitive and non-sensitive entries stops the
update. Values never go in command arguments.

## Changing configuration

Apply `security-audit`. Use `proton-pass` only for a credential that was neither supplied nor
already available through authorized sign-in.

1. Identify the environment, provider instances and project scope. Read the installed T3 version and
   CLI help; where neither exposes the operation, read [T3 Code](https://github.com/pingdotgg/t3code)
   source for that release. Resolve environment, provider and hub account from native settings
   before asking the user.
2. Inspect the current values (helper locally or over SSH, or another native route to the same
   environment). The helper's values are environment-wide; never substitute another scope silently.
   A direct provider needs no hub account.
3. Take input only from the user's chosen source (file, pipe, given values, the app's environment
   editor). Values stay out of chat, arguments, Git, diagnostics and screenshots; a temporary file is
   mode `0600` and removed after the transfer.
4. Preview names and destination providers, then apply through the helper or T3's native settings
   mutation — never by editing settings files or provider credentials. Other providers' profiles and
   runtime settings stay attached to their own instances.
5. Read back through T3: changed names, sensitivity, preserved settings (and the Providers screen
   when the task involves it). Running sessions keep their old environment; start a new session
   rather than restarting unrelated work.
6. Other configuration follows the same inspect, apply, read-back loop through a native route,
   checking the schema first. Never invent a command or rewrite persisted settings to bypass secret
   handling.

Only the user's selected environments and providers change; importing to one profile authorizes no
other. Keep authentication profiles, provider enablement, model preferences, projects and chats
intact. Never reveal stored values for a preview; close only temporary sessions the helper opened.
Never call a credential exposed, or rotate it, just because authorized agent work read it.

## Remote environments

- **Find one:** Settings → Environments lists T3 Connect devices on the signed-in account and saved
  client pairings. `t3 environment list` shows only the source's server-side links, so check both
  before asking the user to add a device.
- **Open a terminal through T3 Connect** (no desktop control): in a task-owned tab of a signed-in
  browser at [T3 Code](https://app.t3.codes/), Settings → Environments → T3 Connect, choose **Add**
  for an online device marked **Not added**, read back **Connected**, open a project's terminal and
  confirm `hostname` and `pwd`. Keep credentials out of terminal input and captures.
- **Remove a desktop connection:** More actions → **Remove from this device** (forgets the pairing,
  credentials and cached threads there; switch it off instead to keep it). Read the confirmation
  first, then verify only that entry disappeared. A T3 Connect registration stays on the account.
- **Remove a server-side link:** from the owning source (`--base-dir` if needed),
  `t3 environment unlink <id>` and re-read the list. To end the pairing too, revoke it under the
  remote's Sharing & access → Authorized clients and verify; if unreachable, report it pending.
  Removing a connection never retires the host or changes its Tailscale registration.

## Provider cooldowns

When T3 rejects requests after a usage reset, trace the failing environment and provider instance to
the proxy serving them. For CLIProxyAPI follow [the cooldown procedure](references/cliproxyapi-cooldown.md).
Clear a credential only when every cooldown the reset would remove is stale, and verify with the
same model and provider in a separate T3 chat on that environment.

## Replacing a node

1. Keep the intended name; identify the old node by its provider, Tailscale and T3 IDs. Apply
   `tailscale-config` before the cutover.
2. Validate the new node's T3 connection, setup and configuration, then remove the old node through
   the authorized provider and T3 lifecycle.
3. Strip a Tailscale collision suffix (`-1`) the overlap added, keeping numbers that belong to the
   name. Align system hostname, Tailscale hostname, T3 label and provider display name; keep IDs,
   credentials, projects and chats.
4. Read Tailscale's assigned DNS name (never assume it), update Serve routes, setup links and other
   hostname consumers, and verify HTTPS and the T3 connection there. Provisioning isn't done until
   this read-back passes.

## Report

Environment, provider IDs, changed variable names, preserved configuration, verified result and any
new-session step — never values or session tokens.
