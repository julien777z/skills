# Saved Agent Access On macOS

The agent token lives in the Keychain under service `codex.proton-pass.agent`, account
`codex-agent` (lookup identifiers, not secrets; any harness on that Mac uses the same entry). If the
user's setup names other identifiers, use those — never create another credential.

With the task's `PROTON_PASS_SESSION_DIR` exported, recover an inactive session in one shell, with
tracing off throughout:

```sh
set +x

PROTON_PASS_PERSONAL_ACCESS_TOKEN="$(security find-generic-password \
  -s codex.proton-pass.agent -a codex-agent -w)" || exit

if [ -z "$PROTON_PASS_PERSONAL_ACCESS_TOKEN" ]; then
  printf '%s\n' 'The designated Keychain entry returned no token.' >&2
  exit 1
fi

export PROTON_PASS_PERSONAL_ACCESS_TOKEN

pass-cli logout --force
pass-cli login
login_status=$?

unset PROTON_PASS_PERSONAL_ACCESS_TOKEN

if [ "$login_status" -ne 0 ]; then
  exit "$login_status"
fi

pass-cli info
```

- Keep `security`'s exit status and message: a missing entry, a locked Keychain and denied access
  need different remedies.
- Never enumerate or dump unrelated Keychain entries. A Keychain approval prompt is handled there;
  never ask for the token in chat or recreate the agent because a shell lacks the variable.
- [Agent access](https://protonpass.github.io/pass-cli/commands/agent/) uses a scoped personal
  access token and audits the reasons given.
