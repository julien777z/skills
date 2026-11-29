import asyncio
import json
import os
from asyncio.subprocess import PIPE
from pathlib import Path
from typing import TypedDict


class ListedHookApproval(TypedDict):
    """The approval fields for a selected native hook."""

    key: str
    currentHash: str
    trustStatus: str


class HookTrust(TypedDict):
    """Approval of a native registration hash."""

    trusted_hash: str


async def trust_codex_hooks(settings_path: Path, expected: set[tuple[str, str]]) -> None:
    """Approve the selected registrations through Codex's native hook trust store."""

    if not expected:
        return

    async with asyncio.timeout(30):
        process = await asyncio.create_subprocess_exec(
            "codex", "app-server", "--stdio",
            env={**os.environ, "CODEX_HOME": str(settings_path.parent)},
            stdin=PIPE,
            stdout=PIPE,
        )

        try:
            assert process.stdin is not None and process.stdout is not None

            async def request(request_id: int, method: str, params: dict[str, object]) -> object:
                """Send one request and read its response."""

                message = {"id": request_id, "method": method, "params": params}

                process.stdin.write(json.dumps(message).encode() + b"\n")
                await process.stdin.drain()

                line = bytearray()

                while True:
                    try:
                        line.extend(await process.stdout.readuntil())
                    except asyncio.LimitOverrunError as error:
                        line.extend(await process.stdout.readexactly(error.consumed))

                        continue
                    except asyncio.IncompleteReadError as error:
                        raise RuntimeError(f"Codex closed its connection during {method}") from error

                    response = json.loads(line)
                    line.clear()

                    if not isinstance(response, dict):
                        raise RuntimeError("Codex returned an invalid response")

                    if response.get("id") != request_id:
                        continue

                    if "error" in response:
                        raise RuntimeError(f"Codex {method} failed: {response['error']}")

                    if "result" not in response:
                        raise RuntimeError(f"Codex returned no result for {method}")

                    return response["result"]

            async def installed_hooks(request_id: int) -> list[ListedHookApproval]:
                """Read and validate the expected user-level registrations."""

                result = await request(
                    request_id, "hooks/list", {"cwds": [str(settings_path.parent.parent)]}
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

            await request(
                1, "initialize", {"clientInfo": {"name": "skills-installer", "version": "1"}}
            )

            approvals = {
                hook["key"]: HookTrust(trusted_hash=hook["currentHash"])
                for hook in await installed_hooks(2)
                if hook["trustStatus"] != "trusted"
            }

            if approvals:
                await request(
                    3,
                    "config/batchWrite",
                    {
                        "edits": [{"keyPath": "hooks.state", "value": approvals, "mergeStrategy": "upsert"}],
                        "reloadUserConfig": True,
                    },
                )

                if any(hook["trustStatus"] != "trusted" for hook in await installed_hooks(4)):
                    raise RuntimeError("Codex did not retain approval for every shared hook")
        finally:
            if process.returncode is None:
                process.terminate()

            await process.wait()
