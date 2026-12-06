---
name: proton-pass
description: Retrieve credentials from Proton Pass with pass-cli. Apply naming and lifetime preferences whenever issuing, replacing, or changing the expiration of any provider credential, including from an authenticated session. Use every time a task needs to log in to an account, website, service, or tool, or needs a password, API key, token, SSH key, or other secret that neither the session environment nor the repository supplies, before asking the user for it. Vault availability is never a prerequisite for using an authenticated target service or completing its normal browser sign-in.
short_description: 'Retrieve credentials from Proton Pass with pass-cli.'
---

# Proton Pass

## Where a credential comes from

1. A credential the session environment or repository already supplies is used from there: an
   injected token, a password file the repository's configuration or README names, or the
   repository's helper for a local test identity. A test identity a local stack or dev container
   creates never takes its password from Proton Pass.
2. Otherwise try Proton Pass through `pass-cli` before asking the user.
3. An unavailable vault stops the lookup, not the task: use the service's existing session or its
   normal browser sign-in, ask the user only for the exact challenge the service raises (never for
   vault setup unless that is the task), and keep doing independent work. Never ask the user to
   paste a secret into chat.
4. Reuse or extend an existing provider credential. When its secret can't be retrieved and the task
   authorizes repair, create a replacement with the same role and access, update its consumers,
   verify the integration, and only then retire the old one.

## Issuing credentials

- Name a new token by the user's requested name or its durable consumer — `macOS` for a reusable
  token on the user's Mac, or the device, service or integration they recognize — and keep the
  convention on replacements. Never an agent, task or branch name.
- Lifetime: the requested one; for a duration preference, the closest supported finite lifetime (or
  the provider default with no finite option); "longest" means the longest offered, until-revoked
  included. Honor explicit limits and report the resulting lifetime.

## Access route

Pick by where commands run, not by whether a token variable is set. Only an inactive session needs
a token.

- **Cloud** (hosted environment): the injected `PROTON_PASS_PERSONAL_ACCESS_TOKEN`; check it is
  nonempty without printing it. Without one, report injection unavailable and use the service route
  above.
- **Local** (the user's computer): the existing agent token from the designated secure store — on
  macOS, [the Keychain entry](references/macos-agent-access.md). A shell without the variable is
  normal, not a missing credential. On another OS, use the configured secure-store integration and
  report precisely what is missing or inaccessible.

## Sign in

1. `pass-cli --version`; if missing, install with the official script from the
   [installation guide](https://protonpass.github.io/pass-cli/get-started/installation/) and add it
   to `PATH`.
2. Choose one session directory per task and export the same values in every shell (a new name
   per shell forces a fresh login):

   ```sh
   export PROTON_PASS_SESSION_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/pass-agent/<task-name>"
   mkdir -p -m 700 "$PROTON_PASS_SESSION_DIR"
   export PROTON_PASS_KEY_PROVIDER=fs  # only with no system keyring, e.g. headless containers
   ```

3. `pass-cli info` exits 0 for an active session: keep it and go to step 5.
4. Inactive: load the token straight into `pass-cli login`'s environment with tracing off — never
   printed, on a command line or in a file. Clear only this task's stale session with
   `pass-cli logout --force` first. A missing, locked or denied source is reported as exactly that.
5. Verify with `pass-cli info`, `pass-cli vault list --output json` and
   `pass-cli share list --output json` (shares include single items granted without a vault); report
   what is available or the exact error. Then read `pass-cli agent instructions`.

Sessions last about two hours: run `pass-cli info` before each command in a long task and sign in
again when it fails. Read a failed command's whole output first — only an authentication error
needs sign-in. `pass-cli test` checks the API connection.

## Items

```sh
pass-cli item list --vault-name "<vault>" --output json   # --output json whenever parsed
PROTON_PASS_AGENT_REASON="<why this task needs it>" pass-cli item view \
  --vault-name "<vault>" --item-title "<title>" --field password
PROTON_PASS_AGENT_REASON="<why>" pass-cli item view "pass://<share-id>/<item-id>"
```

- `item view`, every `item create`, `item update`, `item trash`, `item untrash`, `item move` and
  `vault update` need `PROTON_PASS_AGENT_REASON`: a nonempty reason of at most 300 characters.
- Read only the field needed (`--field`).
- Pass a secret to its consumer by environment variable or standard input, never as an argument
  (`--password "$secret"` is visible to other processes); item writes use the stdin or template
  mode `pass-cli item create --help` lists. Never echo, write, commit or repeat a secret.
- Create, update or trash an item only when the user asked for that change.

The [documentation](https://protonpass.github.io/pass-cli/) covers every command.
