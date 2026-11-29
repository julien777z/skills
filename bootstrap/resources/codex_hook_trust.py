from collections.abc import Callable
from json import dumps, loads
from os import environ
from pathlib import Path
from subprocess import PIPE, Popen
from tomllib import load
from typing import TypeAlias

from models.codex_hooks import (
    AppServerRequest,
    ClientInfo,
    ConfigurationEdit,
    EditConfiguration,
    HookTrust,
    Initialize,
    ListedHookApproval,
    ListHooks,
    ReadConfiguration,
)


HookSlot: TypeAlias = tuple[str, int, int]


def read_local_hook_state(config_path: Path) -> dict[str, object]:
    """Read stored approval records from this Codex home."""

    if not config_path.is_file():
        return {}

    with config_path.open("rb") as handle:
        config = load(handle)

    hooks = config.get("hooks", {})
    state = hooks.get("state", {}) if isinstance(hooks, dict) else {}

    return state if isinstance(state, dict) else {}


def reconcile_codex_hook_state(
    settings_path: Path,
    expected: dict[HookSlot, tuple[str, str]],
    moves: dict[HookSlot, HookSlot],
    write_settings: Callable[[], None],
    restore_settings: Callable[[], None],
) -> None:
    """Preserve personal hook state and optionally approve the shared registrations."""

    config_path = settings_path.parent / "config.toml"

    if moves and not any(key.startswith(f"{settings_path}:") for key in read_local_hook_state(config_path)):
        moves = {}

    if not expected and not moves:
        write_settings()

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
            params: Initialize | ListHooks | EditConfiguration | ReadConfiguration,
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

        def installed_hooks(request_id: int) -> dict[HookSlot, ListedHookApproval]:
            """Read the native keys and hashes for this settings file."""

            result = request(
                request_id, "hooks/list", ListHooks(cwds=[str(settings_path.parent.parent)])
            )

            if not isinstance(result, dict) or not isinstance(result.get("data"), list):
                raise RuntimeError("Codex returned an invalid hook listing")

            hooks: dict[HookSlot, ListedHookApproval] = {}

            for entry in result["data"]:
                if not isinstance(entry, dict) or not isinstance(entry.get("hooks"), list):
                    raise RuntimeError("Codex returned an invalid hook listing")

                for hook in entry["hooks"]:
                    if not isinstance(hook, dict):
                        raise RuntimeError("Codex returned an invalid hook registration")

                    if hook.get("sourcePath") != str(settings_path):
                        continue

                    match hook:
                        case {
                            "key": str(key), "eventName": str(event),
                            "currentHash": str(hash_value), "trustStatus": str(status),
                        }:
                            prefix, group, handler = key.rsplit(":", 2)
                            slot = (event, int(group), int(handler))

                            if not prefix.startswith(f"{settings_path}:") or slot in hooks:
                                raise RuntimeError("Codex returned an invalid hook position")

                            command = hook.get("command")
                            matcher = hook.get("matcher")

                            hooks[slot] = ListedHookApproval(
                                key=key, currentHash=hash_value, trustStatus=status,
                                command=command if isinstance(command, str) else None,
                                matcher=matcher if isinstance(matcher, str) else "",
                            )
                        case _:
                            raise RuntimeError("Codex returned an invalid hook approval")

            return hooks

        def select_owned(
            hooks: dict[HookSlot, ListedHookApproval],
        ) -> list[ListedHookApproval]:
            """Find each generated registration, including repeated commands in different groups."""

            selected: list[ListedHookApproval] = []

            for slot, identity in expected.items():
                hook = hooks.get(slot)

                if hook is None or (hook["command"], hook["matcher"]) != identity:
                    raise RuntimeError("Codex did not find the expected shared hook registration")

                selected.append(hook)

            return selected

        request(1, "initialize", Initialize(clientInfo=ClientInfo(name="skills-installer", version="1")))

        before: dict[HookSlot, ListedHookApproval] = {}
        state: dict[str, object] = {}
        version = None

        if moves:
            configuration = request(2, "config/read", ReadConfiguration(includeLayers=True))
            state, version = user_hook_state(configuration, config_path)
            before = installed_hooks(3)

        write_settings()

        proposed_state = None

        try:
            after = installed_hooks(4)
            owned = select_owned(after)
            updated_state = moved_hook_state(state, before, after, moves)
            approvals: dict[str, object] = {}

            for hook in owned:
                key = hook["key"]

                if hook["trustStatus"] == "trusted" and updated_state.get(key) == state.get(key):
                    continue

                existing = updated_state.get(key)
                approval = HookTrust(trusted_hash=hook["currentHash"])
                approvals[key] = {**existing, **approval} if isinstance(existing, dict) else approval

            if moves:
                updated_state.update(approvals)

                edit = ConfigurationEdit(
                    keyPath="hooks.state", value=updated_state, mergeStrategy="replace",
                )
            else:
                edit = ConfigurationEdit(
                    keyPath="hooks.state", value=approvals, mergeStrategy="upsert",
                )

            if approvals or updated_state != state:
                options = EditConfiguration(edits=[edit], reloadUserConfig=True)

                if version is not None:
                    options["expectedVersion"] = version

                if moves:
                    proposed_state = updated_state

                request(5, "config/batchWrite", options)
        except (OSError, RuntimeError, ValueError):
            if moves and (
                proposed_state is None or read_local_hook_state(config_path) != proposed_state
            ):
                restore_settings()

            raise

        if approvals or updated_state != state:
            final = installed_hooks(6)

            if any(hook["trustStatus"] != "trusted" for hook in select_owned(final)):
                raise RuntimeError("Codex did not retain approval for every shared hook")

            for old_slot, new_slot in moves.items():
                was_trusted = before[old_slot]["trustStatus"] == "trusted"

                if was_trusted and final[new_slot]["trustStatus"] != "trusted":
                    raise RuntimeError("Codex did not retain approval for a personal hook")
    finally:
        if process.poll() is None:
            process.terminate()

        process.wait()


def user_hook_state(result: object, config_path: Path) -> tuple[dict[str, object], str]:
    """Read the actual user layer and its compare-and-write version."""

    if isinstance(result, dict) and isinstance(result.get("layers"), list):
        for layer in result["layers"]:
            match layer:
                case {"name": {"type": "user", "file": str(file)}, "version": str(version), "config": dict(config)}:
                    if Path(file) == config_path:
                        hooks = config.get("hooks", {})
                        state = hooks.get("state", {}) if isinstance(hooks, dict) else None

                        if isinstance(state, dict):
                            return state, version

    raise RuntimeError("Codex did not return its user hook state")


def moved_hook_state(
    state: dict[str, object],
    before: dict[HookSlot, ListedHookApproval],
    after: dict[HookSlot, ListedHookApproval],
    moves: dict[HookSlot, HookSlot],
) -> dict[str, object]:
    """Move existing records only when the native hash still identifies the same hook."""

    updated = state.copy()
    translated: dict[str, object] = {}

    for old_slot, new_slot in moves.items():
        old = before.get(old_slot)
        new = after.get(new_slot)

        if old is None or new is None or old["currentHash"] != new["currentHash"]:
            raise RuntimeError("Could not verify a moved personal hook in Codex")

        old_key, new_key = old["key"], new["key"]
        updated.pop(old_key, None)
        updated.pop(new_key, None)

        if old_key in state:
            translated[new_key] = state[old_key]

    return {**updated, **translated}
