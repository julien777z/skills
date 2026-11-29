from json import dumps, loads
from os import environ
from pathlib import Path
from subprocess import PIPE, Popen

from models.codex_hooks import (
    AppServerRequest,
    ClientInfo,
    ConfigurationEdit,
    EditConfiguration,
    HookTrust,
    Initialize,
    ListedHookApproval,
    ListHooks,
)


def trust_codex_hooks(settings_path: Path, expected: set[tuple[str, str]]) -> None:
    """Approve the selected registrations through Codex's native hook trust store."""

    if not expected:
        return

    process = Popen(
        ["codex", "app-server", "--stdio"],
        env={**environ, "CODEX_HOME": str(settings_path.parent)},
        stdin=PIPE,
        stdout=PIPE,
    )

    try:
        assert process.stdin is not None and process.stdout is not None

        def request(
            request_id: int,
            method: str,
            params: Initialize | ListHooks | EditConfiguration,
        ) -> object:
            """Send one JSON-lines request and read its response."""

            message = AppServerRequest(id=request_id, method=method, params=params)

            process.stdin.write(dumps(message).encode() + b"\n")
            process.stdin.flush()

            for line in process.stdout:
                response = loads(line)

                if not isinstance(response, dict):
                    raise RuntimeError("Codex returned an invalid response")

                if response.get("id") != request_id:
                    continue

                if "error" in response:
                    raise RuntimeError(f"Codex {method} failed: {response['error']}")

                if "result" not in response:
                    raise RuntimeError(f"Codex returned no result for {method}")

                return response["result"]

            raise RuntimeError(f"Codex closed its connection during {method}")

        def installed_hooks(request_id: int) -> list[ListedHookApproval]:
            """Read and validate the expected user-level registrations."""

            result = request(
                request_id, "hooks/list", ListHooks(cwds=[str(settings_path.parent.parent)])
            )

            if not isinstance(result, dict) or not isinstance(result.get("data"), list):
                raise RuntimeError("Codex returned an invalid hook listing")

            hooks: dict[tuple[str, str], ListedHookApproval] = {}

            for entry in result["data"]:
                if not isinstance(entry, dict) or not isinstance(entry.get("hooks"), list):
                    raise RuntimeError("Codex returned an invalid hook listing")

                for hook in entry["hooks"]:
                    if not isinstance(hook, dict):
                        raise RuntimeError("Codex returned an invalid hook registration")

                    event = hook.get("eventName")
                    command = hook.get("command")

                    if (
                        hook.get("sourcePath") != str(settings_path)
                        or not isinstance(event, str)
                        or not isinstance(command, str)
                        or (event, command) not in expected
                    ):
                        continue

                    match hook:
                        case {"key": str(key), "currentHash": str(hash_value), "trustStatus": str(status)}:
                            if (event, command) in hooks:
                                raise RuntimeError("Codex found a duplicate shared hook")

                            hooks[(event, command)] = ListedHookApproval(
                                key=key, currentHash=hash_value, trustStatus=status
                            )
                        case _:
                            raise RuntimeError("Codex returned an invalid shared hook approval")

            if hooks.keys() != expected:
                raise RuntimeError("Codex did not find every shared hook")

            return list(hooks.values())

        request(1, "initialize", Initialize(clientInfo=ClientInfo(name="skills-installer", version="1")))

        approvals = {
            hook["key"]: HookTrust(trusted_hash=hook["currentHash"])
            for hook in installed_hooks(2)
            if hook["trustStatus"] != "trusted"
        }

        if approvals:
            edit = ConfigurationEdit(keyPath="hooks.state", value=approvals, mergeStrategy="upsert")

            request(3, "config/batchWrite", EditConfiguration(edits=[edit], reloadUserConfig=True))

            if any(hook["trustStatus"] != "trusted" for hook in installed_hooks(4)):
                raise RuntimeError("Codex did not retain approval for every shared hook")
    finally:
        if process.poll() is None:
            process.terminate()

        process.wait()
