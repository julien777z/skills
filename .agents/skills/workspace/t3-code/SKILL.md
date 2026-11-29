---
name: t3-code
description: Inspect and configure T3 Code environments, providers, and settings. Use to reach a remote T3 terminal, manage provider environment variables, disconnect or remove a remote environment, or diagnose provider quota and cooldown errors.
short_description: 'Manage T3 Code configuration and provider environment variables.'
---

# T3 Code

Configure the selected T3 execution environment through its native interfaces. Discover actual
provider instance IDs; a display name, model name, or local checkout does not identify the target.

Use SSH only after confirming the target is a cloud server. For a personal computer, use T3 Code's
existing connection, including T3 Connect for a registered device.

## Dependencies
- `tailscale-config`
- `security-audit`
- `proton-pass`

## Environment variables

Use `scripts/env.mjs` from this skill's resolved directory with Node.js 22 or newer. The helper
accepts supplied data; it does not depend on an application, clipboard, or credential source.

- `list` shows provider IDs, names, drivers, and variable names without values.
- `merge` accepts `.env` text or a JSON object of string values through stdin or `--file`.
  `--format auto` selects JSON when the input begins with `{`; otherwise it uses Node's dotenv
  parser. Explicit `--format dotenv` and `--format json` select the parser directly.
- `set NAME` reads one literal value through stdin or `--file`, including an empty or multiline
  value. Values never belong in command arguments.
- `unset NAME ...` removes only the named variables.
- Repeat `--provider ID` for several instances. Changes are previews until `--apply` is supplied.
  An authorized request covers applying its disclosed batch; do not ask the user to approve it again.

Merges replace matching variable names and preserve every unrelated variable and provider field.
An empty value is a value, never a removal. New variable names are non-sensitive by default.
Updates keep each existing variable's sensitivity. Preserve redaction markers for untouched
variables and let T3 store sensitive values. An update stops if the same variable name has both
sensitive and non-sensitive entries.

For a confirmed cloud server, with the resolved helper path in `T3_ENV_SCRIPT`, the verified execution
environment's ID in `T3_ENVIRONMENT_ID`, and the provider ID from `list` in `T3_PROVIDER_ID`:

```sh
node "$T3_ENV_SCRIPT" list --ssh user@node.example --expect-environment "$T3_ENVIRONMENT_ID"
cat ./provider.env | node "$T3_ENV_SCRIPT" merge --ssh user@node.example --expect-environment "$T3_ENVIRONMENT_ID" --provider "$T3_PROVIDER_ID"
cat ./provider.env | node "$T3_ENV_SCRIPT" merge --ssh user@node.example --expect-environment "$T3_ENVIRONMENT_ID" --provider "$T3_PROVIDER_ID" --apply
```

`--ssh` uses the existing SSH configuration and authentication. `--identity` and `--known-hosts`
select existing SSH files when needed. Omit `--ssh` to manage the local T3 environment. `--base-dir`
selects a non-default T3 data directory, and `--t3` selects its installed CLI executable.

## Configuration workflow

Apply `security-audit` to configuration changes. Use `proton-pass` for an existing credential only when it was not supplied and is not already available through authorized authentication.

1. Identify the requested environment, provider instances, and project scope. Read installed T3
   version and native CLI help; use source matching that release when the UI or CLI does not expose
   the needed operation. The authoritative source is [T3 Code](https://github.com/pingdotgg/t3code).
   Resolve the execution environment, provider instance, and hub account through native settings
   or management before asking about a target. For a remote host, use
   [Identify a remote environment connection](#identify-a-remote-environment-connection).
   Reuse the intended account and environment, and try the eligible management routes for that host.
2. Inspect current configuration. For variables, use the helper's local mode on the host or its
   SSH mode for an eligible cloud server. Pass `--expect-environment` with its ID and resolve requested
   provider names to actual IDs. When the helper cannot reach it, use a reachable native management
   route for that same environment and provider. A direct provider does not require a hub account.
   The helper manages environment-wide provider values, which apply across projects on that
   environment. Do not silently substitute another scope.
3. Obtain input from the user-authorized source: a file, pipe, provided values, or the selected
   application's environment editor through Computer Use. Copy that block as data. Keep values
   out of chat, command arguments, Git, diagnostics and screenshots. If a temporary input file is
   needed, create it privately with mode `0600`, use it only for the transfer, and remove it afterward.
4. Preview variable names and destination providers. Apply the authorized batch through the helper
   with the same `--expect-environment` ID for preview and apply, or through the reachable native route selected in step 2. Use
   T3's native settings mutation rather than editing settings files or provider account credentials.
   Existing Claude profiles and other provider runtime settings stay attached to their own instances.
5. Read the resulting configuration through T3 and verify the changed names, sensitivity and
   preserved settings. Confirm the selected environment's Providers screen when the task involves
   that UI. Existing running provider sessions may retain their original process environment;
   use a newly started session for the new values rather than restarting unrelated work.
6. For other configuration, use the same target, inspection, authorized mutation and readback
   procedure through a current native management route. Inspect the current schema before using an
   operation not implemented by the variable helper; never invent a command or directly rewrite
   T3's persisted settings to bypass its secret handling.

## Identify a remote environment connection

In Settings → Environments, check **T3 Connect** for devices registered to the signed-in account
and the saved environments list for client-side pairings. `t3 environment list` reports only
server-side peer links for the selected source environment. If it returns an empty list, check
the client's T3 Connect and saved connections before asking the user to add a device.

### Open a terminal through T3 Connect

If desktop control is unavailable, use automation that controls a task-owned browser tab without
foreground desktop input. Open [T3 Code](https://app.t3.codes/) in an existing signed-in browser
session. A target that is online through T3 Connect can have its screen locked. Under
**Settings → Environments**, select the target under
**T3 Connect**. If the device is online and marked **Not added** in this browser, choose **Add**
from its existing registration. Read back **Connected** before opening its workspace.

Open the terminal drawer in a project on that environment. Verify the run context, then run
`hostname` and `pwd` to confirm the host and checkout from the terminal output. Keep credentials
out of terminal input and captures. Use the service's sign-in flow if the browser has no
authenticated session.

## Remove a remote environment connection

Follow [Identify a remote environment connection](#identify-a-remote-environment-connection).

For a desktop connection, open **More actions** for the matching entry and select **Remove from
this device**. Read the confirmation before applying it: this forgets the pairing, credentials,
and cached threads on that device. Switch it off to keep the connection saved. A device
registered with T3 Connect stays on the account and keeps its host space. Verify the target
disappears from the **Environments** page and that the other entries are still present.

For a server-side link, use the source environment that owns it, selecting its `--base-dir` when
needed. Match the ID in `t3 environment list`, use `t3 environment unlink <environment-id>`, and
read the same source's list again. When the request also includes ending the pairing session,
revoke the matching entry under **Authorized clients** on the remote environment's **Sharing &
access** page and verify its removal there. If the server is unreachable, report that revocation
is pending. Removing a connection does not retire its host or change its Tailscale registration.

## Provider cooldown recovery

When T3 rejects a request after a usage reset, trace the failing execution environment and provider
instance to the proxy that serves that request. If it uses CLIProxyAPI, follow the
[CLIProxyAPI cooldown recovery procedure](references/cliproxyapi-cooldown.md) before clearing
routing state. Clear the matched credential only when all cooldowns the operation would remove are
stale. Verify recovery with the same model and provider instance in a separate T3 chat on the
affected environment.

## Node provisioning

When replacing an existing node, retain the intended node name and identify the old node by its
stable provider, Tailscale and T3 IDs before creating the replacement. Validate the new node's T3
connection, setup and requested configuration before removing the old node through the authorized
provider and T3 lifecycle.

After the old node is removed, reconcile the replacement's name. Tailscale may have assigned a
collision suffix such as `-1` while both machines existed. Remove that automatically added suffix
so the replacement uses the intended hostname; preserve numbers that belong to the intended name.
Keep its system hostname, Tailscale hostname, T3 environment label and provider display name
consistent, using their native interfaces. Preserve the replacement's IDs, credentials, projects
and chats.

Apply `tailscale-config` before this cutover. Read Tailscale's assigned DNS name after renaming;
never assume the requested hostname determines the final address. Update affected Serve routes,
setup links and other discovered hostname consumers, then verify HTTPS and the T3 connection at
the assigned address. Provisioning is incomplete until this post-removal name cleanup and
readback succeed.

## Output

Report the environment, provider IDs, affected variable names, preserved configuration, and verified
result. State any work still needed for a new provider session. Never include variable values or
session tokens.

## Guardrails

- Never infer exposure or rotate credentials merely because authorized agent work read them.
- Use only the user's selected destinations and providers; importing to one profile does not authorize others.
- Keep authentication profiles, provider enablement, model preferences, projects and chats intact during a variable change.
- Do not reveal stored values to produce a preview. Preserve T3's native secret storage and close only temporary sessions created by the helper.
