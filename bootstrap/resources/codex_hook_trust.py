import asyncio
import json
import os
from asyncio.subprocess import PIPE
from pathlib import Path
from typing import TypedDict, cast


class CodexHook(TypedDict):
    """A hook registration returned by the app server."""

    key: str
    sourcePath: str
    eventName: str
    command: str
    currentHash: str
    trustStatus: str


class HookListing(TypedDict):
    """The hook registrations for one listed workspace."""

    hooks: list[CodexHook]


class HooksResult(TypedDict):
    """The result of a hook-list request."""

    data: list[HookListing]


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

                    if response.get("id") != request_id:
                        continue

                    if "error" in response:
                        raise RuntimeError(f"Codex {method} failed: {response['error']['message']}")

                    return response["result"]

            async def installed_hooks(request_id: int) -> list[CodexHook]:
                """Read the matching user-level registrations and check their identities."""

                result = await request(
                    request_id, "hooks/list", {"cwds": [str(settings_path.parent.parent)]}
                )

                if not isinstance(result, dict) or not isinstance(result.get("data"), list):
                    raise RuntimeError("Codex returned an invalid hook listing")

                listing = cast(HooksResult, result)
                hooks = [
                    hook for entry in listing["data"] for hook in entry["hooks"]
                    if hook.get("sourcePath") == str(settings_path)
                    and (hook.get("eventName"), hook.get("command")) in expected
                ]

                if len(hooks) != len(expected) or {
                    (hook["eventName"], hook["command"]) for hook in hooks
                } != expected:
                    raise RuntimeError("Codex did not find exactly one of each shared hook")

                return hooks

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
