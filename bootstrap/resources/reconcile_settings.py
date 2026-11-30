from collections import Counter
import argparse
import json
import os
import re
import shlex
import sys
import tempfile
from enum import StrEnum
from pathlib import Path
from typing import Final, TypeAlias

from codex_hook_trust import HookSlot, reconcile_codex_hook_state


NEW_SETTINGS_MODE: Final[int] = 0o600
SOURCE_COMMAND_PATTERN: Final[re.Pattern[str]] = re.compile(
    r'python3 "\$\(git rev-parse --show-toplevel\)/\.agents/hooks/([\w-]+)/main\.py"((?: [\w-]+)*)'
)

HOOK_ENTRY_POINT: Final[str] = "main.py"
STARTUP_REFRESH_HOOK: Final[str] = "skills-refresh"
CONFLICT_EXIT: Final[int] = 1
# Agent Sync's own notes and the hooks, which are reconciled separately, are never merged as settings.
UNMERGED_KEYS: Final[frozenset[str]] = frozenset({"$comment", "hooks"})
RECORD_KEYS: Final[str] = "keys"
RECORD_HOOKS: Final[str] = "hooks"
RECORD_WRITTEN: Final[str] = "written"
RECORD_PREVIOUS: Final[str] = "previous"
RECORD_EARLIER: Final[str] = "earlier"
HookIdentity: TypeAlias = tuple[str, str]


class RegistrationCommand(StrEnum):
    """An operation the script runs on one settings file."""

    CHECK = "check"
    STATUS = "status"
    INSTALL = "install"


class SettingsConflict(Exception):
    """A settings file the installer cannot reconcile."""


def read_json_object(path: Path) -> dict[str, object]:
    """Read a settings file as a JSON object, empty when the file is absent."""

    if not path.exists():
        return {}

    if not path.is_file():
        raise SettingsConflict(f"{path} is not a regular file")

    try:
        content: object = json.loads(path.read_text())
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
        raise SettingsConflict(f"{path} is not valid JSON: {error}") from error

    if not isinstance(content, dict):
        raise SettingsConflict(f"{path} does not hold a JSON object")

    return content


def event_entries(content: dict[str, object], path: Path) -> dict[str, list[dict[str, object]]]:
    """Return a settings object's hook entries by event."""

    hooks = content.get("hooks", {})

    if not isinstance(hooks, dict):
        raise SettingsConflict(f"{path} has a hooks value that is not an object")

    for event, entries in hooks.items():
        if not isinstance(entries, list) or not all(isinstance(entry, dict) for entry in entries):
            raise SettingsConflict(f"{path} has a malformed {event} hook list")

    return hooks


def entry_handlers(entry: dict[str, object]) -> list[dict[str, object]] | None:
    """Return a grouped entry's handlers, or None for an entry that is one handler."""

    grouped = entry.get("hooks")

    return grouped if isinstance(grouped, list) else None


def hook_handlers(entry: dict[str, object]) -> list[dict[str, object]]:
    """Return the handlers in a grouped or flat registration."""

    handlers = entry_handlers(entry)

    return [entry] if handlers is None else handlers


def installer_command(hooks_dir: Path, name: str, arguments: list[str]) -> str:
    """Return the command that runs one linked hook with its arguments from the hooks directory."""

    return shlex.join(["python3", str(hooks_dir / name / HOOK_ENTRY_POINT), *arguments])


def startup_hooks_dir(installer: Path) -> Path:
    """Locate the stable hooks that can run before user-level links are repaired."""

    return installer.parents[1] / ".agents/hooks"


def relocated_command(
    command: object, hooks_dir: Path, path: Path, startup_installer: Path
) -> str:
    """Resolve a generated command to its linked hook."""

    adapter: list[str] = []
    if isinstance(command, str) and command.startswith("python3 -I -c "):
        try:
            adapter = shlex.split(command)
        except ValueError as error:
            raise SettingsConflict(f"{path} has an invalid generated hook adapter") from error
        if len(adapter) != 5:
            raise SettingsConflict(f"{path} has an invalid generated hook adapter")
        command = adapter.pop()

    match = SOURCE_COMMAND_PATTERN.fullmatch(command) if isinstance(command, str) else None

    if match is None:
        raise SettingsConflict(f"{path} has a hook command that is not a generated hook command")

    name = match.group(1)
    arguments = match.group(2).split()

    if name == STARTUP_REFRESH_HOOK:
        arguments = ["--installation-root", str(hooks_dir.parent)]
        hooks_dir = startup_hooks_dir(startup_installer)

    relocated = installer_command(hooks_dir, name, arguments)
    return shlex.join([*adapter, relocated]) if adapter else relocated


def relocated_handler(
    handler: dict[str, object], hooks_dir: Path, path: Path, startup_installer: Path
) -> dict[str, object]:
    """Point a source handler at its linked hook."""

    return {
        **handler,
        "command": relocated_command(handler.get("command"), hooks_dir, path, startup_installer),
    }


def relocated_entry(
    entry: dict[str, object], hooks_dir: Path, path: Path, startup_installer: Path
) -> dict[str, object]:
    """Point every handler of a source entry at the linked hooks."""

    handlers = entry_handlers(entry)

    if handlers is None:
        return relocated_handler(entry, hooks_dir, path, startup_installer)

    return {
        **entry,
        "hooks": [
            relocated_handler(handler, hooks_dir, path, startup_installer) for handler in handlers
        ],
    }


def is_retired_refresh(words: list[str], hooks_dir: Path) -> bool:
    """Recognize exactly the refresh registration written by the earlier installer."""

    if words[:1] == ["env"] and len(words) >= 2 and words[1].startswith("SKILLS_CLOUD_HOME=/"):
        words = words[2:]

    if words[-1:] == ["--fetch"]:
        words = words[:-1]

    return (
        len(words) == 3
        and words[:2] == ["python3", str(hooks_dir / STARTUP_REFRESH_HOOK / "session_start.py")]
        and words[2] in ("claude", "codex")
    )


def hook_matcher(entry: dict[str, object]) -> str:
    """Return a group's matcher, using an empty string for an unfiltered event."""

    value = entry.get("matcher")

    return value if isinstance(value, str) else ""


def hook_identity(
    event: str, entry: dict[str, object], handler: dict[str, object]
) -> HookIdentity:
    """Identify the registration by event, group settings and handler settings."""

    group = {key: value for key, value in entry.items() if key != "hooks"} if entry_handlers(entry) is not None else {}

    return event, json.dumps([group, handler], sort_keys=True, separators=(",", ":"))


def is_retired_startup(
    entry: dict[str, object], handler: dict[str, object], hooks_dir: Path, event: str
) -> bool:
    """Match the startup registration written before the installer kept a record."""

    if event != "SessionStart" or {key: value for key, value in entry.items() if key != "hooks"} != {
        "matcher": "startup|resume",
    }:
        return False

    if {key: value for key, value in handler.items() if key != "command"} != {
        "type": "command",
        "timeout": 170,
        "statusMessage": "Checking installed shared skills",
    }:
        return False

    command = handler.get("command")

    if not isinstance(command, str):
        return False

    try:
        return is_retired_refresh(shlex.split(command), hooks_dir)
    except ValueError:
        return False


def managed_slots(
    events: dict[str, list[dict[str, object]]],
    hooks_dir: Path,
    registered: Counter[HookIdentity],
) -> set[HookSlot]:
    """Match each owned registration at most as often as it was registered."""

    remaining = registered.copy()
    slots: set[HookSlot] = set()
    retired_matched = False

    for event, entries in events.items():
        for group, entry in enumerate(entries):
            for index, handler in enumerate(hook_handlers(entry)):
                identity = hook_identity(event, entry, handler)

                if remaining[identity] > 0:
                    remaining[identity] -= 1
                    slots.add((event, group, index))
                elif not retired_matched and is_retired_startup(entry, handler, hooks_dir, event):
                    retired_matched = True
                    slots.add((event, group, index))

    return slots


def take_group_handlers(
    remaining: list[dict[str, object]], entry: dict[str, object], count: int
) -> list[dict[str, object]]:
    """Consume consecutive generated handlers with the same group settings."""

    settings = {key: value for key, value in entry.items() if key != "hooks"}
    selected: list[dict[str, object]] = []
    consumed = 0

    for index, candidate in enumerate(remaining):
        handlers = entry_handlers(candidate)
        candidate_settings = {key: value for key, value in candidate.items() if key != "hooks"}

        if handlers is None or candidate_settings != settings:
            break

        consumed = index + 1
        needed = count - len(selected)
        selected.extend(handlers[:needed])

        if len(selected) == count:
            leftover = handlers[needed:]
            remaining[: index + 1] = [{**candidate, "hooks": leftover}] if leftover else []

            return selected

    del remaining[:consumed]

    return selected


def reconcile_hook_entries(
    entries: list[dict[str, object]],
    generated: list[dict[str, object]],
    event: str,
    managed_slots: set[HookSlot],
) -> list[dict[str, object]]:
    """Update managed registrations in place and append new registrations."""

    remaining = generated.copy()
    result: list[dict[str, object]] = []

    for group, entry in enumerate(entries):
        handlers = entry_handlers(entry)
        actual = hook_handlers(entry)
        managed = [(event, group, index) in managed_slots for index in range(len(actual))]

        if not any(managed):
            result.append(entry)

            continue

        if all(managed) and remaining:
            replacement = remaining[0]
            replacements = take_group_handlers(remaining, replacement, len(actual)) if handlers else []

            if replacements:
                result.append({**replacement, "hooks": replacements})
            else:
                result.append(remaining.pop(0))

            continue

        replacements = take_group_handlers(remaining, entry, sum(managed))

        if replacements:
            updates = iter(replacements)
            updated = [
                next(updates, None) if owned else handler
                for handler, owned in zip(actual, managed)
            ]

            result.append({**entry, "hooks": [handler for handler in updated if handler is not None]})

            continue

        kept = [handler for handler, owned in zip(actual, managed) if not owned]

        if kept:
            result.append({**entry, "hooks": kept})

    return result + remaining


def reconciled(
    target: dict[str, object],
    target_path: Path,
    source: dict[str, object],
    source_path: Path,
    hooks_dir: Path,
    managed_hooks: Counter[HookIdentity],
) -> dict[str, object]:
    """Return the target settings with exactly the source's hooks registered for the installer."""

    target_hooks = event_entries(target, target_path)
    source_hooks = event_entries(source, source_path)
    owned = managed_slots(target_hooks, hooks_dir, managed_hooks)
    hooks: dict[str, list[dict[str, object]]] = {}

    for event in dict.fromkeys((*target_hooks, *source_hooks)):
        entries = target_hooks.get(event, [])
        generated = source_hooks.get(event, [])

        updated = reconcile_hook_entries(entries, generated, event, owned)

        if updated or not entries:
            hooks[event] = updated

    result = dict(target)

    if hooks or "hooks" in target:
        result["hooks"] = hooks

    if source_hooks and "version" in source:
        result.setdefault("version", source["version"])

    return result


def personal_hook_moves(
    target: dict[str, list[dict[str, object]]],
    result: dict[str, list[dict[str, object]]],
    previous_slots: set[HookSlot],
    desired_slots: set[HookSlot],
) -> dict[HookSlot, HookSlot]:
    """Identify personal hooks whose native positions shift during reconciliation."""

    def slots(entries: list[dict[str, object]], event: str, owned: set[HookSlot]) -> list[HookSlot]:
        native_event = event[:1].lower() + event[1:]

        return [
            (native_event, group, index)
            for group, entry in enumerate(entries)
            for index, _ in enumerate(hook_handlers(entry))
            if (event, group, index) not in owned
        ]

    return {
        old: new
        for event, entries in target.items()
        for old, new in zip(slots(entries, event, previous_slots), slots(result.get(event, []), event, desired_slots), strict=True)
        if old != new
    }


def read_settings_record(
    path: Path,
) -> tuple[dict[str, dict[str, object]], Counter[HookIdentity]]:
    """Read the exact registrations and settings written by a previous install."""

    document = read_json_object(path)
    entries = document.get(RECORD_KEYS, {})
    hooks = document.get(RECORD_HOOKS, [])

    if not isinstance(entries, dict) or not all(
        isinstance(entry, dict) and RECORD_WRITTEN in entry for entry in entries.values()
    ):
        raise SettingsConflict(f"{path} does not hold the installer's settings record")

    if not isinstance(hooks, list) or not all(
        isinstance(hook, list) and len(hook) == 2 and all(isinstance(part, str) for part in hook)
        for hook in hooks
    ):
        raise SettingsConflict(f"{path} does not hold the installer's hook registrations")

    return entries, Counter((event, identity) for event, identity in hooks)


def recorded_settings(
    settings: dict[str, dict[str, object]], hooks: Counter[HookIdentity]
) -> dict[str, object]:
    """Build the recoverable record of settings and exact hook registrations."""

    return {RECORD_KEYS: settings, RECORD_HOOKS: sorted(hooks.elements())}


def is_installer_value(entry: dict[str, object], value: object) -> bool:
    """Tell whether a value is one the installer wrote for a recorded key."""

    return value == entry[RECORD_WRITTEN] or (
        RECORD_EARLIER in entry and value == entry[RECORD_EARLIER]
    )


def merged_settings(
    target: dict[str, object], source: dict[str, object], record: dict[str, dict[str, object]]
) -> tuple[dict[str, object], dict[str, dict[str, object]], dict[str, dict[str, object]]]:
    """Return the merged target, the record of what was written, and the record held during the write."""

    settings = {key: value for key, value in source.items() if key not in UNMERGED_KEYS}
    result = dict(target)
    written: dict[str, dict[str, object]] = {}
    pending: dict[str, dict[str, object]] = {}

    for key, entry in record.items():
        if key in settings or key not in result or not is_installer_value(entry, result[key]):
            continue

        pending[key] = entry

        if RECORD_PREVIOUS in entry:
            result[key] = entry[RECORD_PREVIOUS]
        else:
            del result[key]

    for key, value in settings.items():
        entry = record.get(key)
        current = result.get(key)
        is_installed = entry is not None and key in result and is_installer_value(entry, current)

        if entry is not None and is_installed:
            replaced = {RECORD_PREVIOUS: entry[RECORD_PREVIOUS]} if RECORD_PREVIOUS in entry else {}
        elif key in result:
            replaced = {RECORD_PREVIOUS: current}
        else:
            replaced = {}

        result[key] = value
        written[key] = {RECORD_WRITTEN: value, **replaced}
        earlier = {RECORD_EARLIER: current} if is_installed and current != value else {}
        pending[key] = {**written[key], **earlier}

    return result, written, pending


def write_json_object(path: Path, content: dict[str, object]) -> None:
    """Atomically replace a settings file, keeping its mode and owner."""

    if path.exists():
        status = path.stat()
        mode, owner, group = status.st_mode & 0o7777, status.st_uid, status.st_gid
    else:
        status = path.parent.stat()
        mode, owner, group = NEW_SETTINGS_MODE, status.st_uid, status.st_gid

    descriptor, temporary = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.")

    try:
        with os.fdopen(descriptor, "w") as handle:
            json.dump(content, handle, indent=2)

            handle.write("\n")

        os.chmod(temporary, mode)

        if os.geteuid() == 0:
            os.chown(temporary, owner, group)

        os.replace(temporary, path)
    except BaseException:
        Path(temporary).unlink(missing_ok=True)
        raise


def parse_arguments() -> argparse.Namespace:
    """Parse the command and the files it reconciles."""

    files = argparse.ArgumentParser(add_help=False)

    files.add_argument("--target", type=Path, required=True, help="User-level settings file.")
    files.add_argument("--source", type=Path, required=True, help="Generated settings file.")
    files.add_argument("--hooks-dir", type=Path, required=True, help="User-level hooks directory.")
    files.add_argument("--startup-installer", type=Path, required=True, help="Installer used for startup repairs.")
    files.add_argument(
        "--settings-record",
        type=Path,
        help="File recording the hooks and settings the installer wrote.",
    )

    parser = argparse.ArgumentParser(
        description="Reconcile the generated hooks and settings into a user-level settings file."
    )

    commands = parser.add_subparsers(dest="command", required=True)

    commands.add_parser(
        RegistrationCommand.CHECK,
        parents=[files],
        help="Report a settings file the installer cannot reconcile.",
    )

    commands.add_parser(
        RegistrationCommand.STATUS,
        parents=[files],
        help="Check whether the installed settings match the source.",
    )

    install = commands.add_parser(
        RegistrationCommand.INSTALL,
        parents=[files],
        help="Apply the source's hooks and settings, replacing what the installer wrote earlier.",
    )

    install.add_argument(
        "--approve-owned-hooks", action="store_true",
        help="Approve the installed shared hooks in this Codex home.",
    )

    return parser.parse_args()


def main() -> int:
    """Check or install the hooks and settings of one user-level root."""

    arguments = parse_arguments()
    command = RegistrationCommand(arguments.command)
    registration_path = arguments.target.parent.resolve() / arguments.target.name
    target_path = registration_path.resolve()
    source_path: Path = arguments.source
    record_path: Path | None = arguments.settings_record
    hooks_dir = Path(os.path.abspath(arguments.hooks_dir))
    record: dict[str, dict[str, object]] = {}
    written: dict[str, dict[str, object]] = {}
    pending: dict[str, dict[str, object]] = {}
    previous_hooks: Counter[HookIdentity] = Counter()

    try:
        target = read_json_object(target_path)

        if not source_path.is_file():
            raise SettingsConflict(f"generated hook settings are missing: {source_path}")

        source = read_json_object(source_path)
        relocated_hooks = {
            event: [
                relocated_entry(entry, hooks_dir, source_path, arguments.startup_installer)
                for entry in entries
            ]
            for event, entries in event_entries(source, source_path).items()
        }

        desired_hooks = Counter(
            hook_identity(event, entry, handler)
            for event, entries in relocated_hooks.items()
            for entry in entries
            for handler in hook_handlers(entry)
        )

        if record_path is not None:
            record, previous_hooks = read_settings_record(record_path)

        managed_hooks = previous_hooks | desired_hooks
        content = reconciled(
            target,
            target_path,
            {**source, "hooks": relocated_hooks},
            source_path,
            hooks_dir,
            managed_hooks,
        )

        if record_path is not None and source_path.parent.name == ".claude":
            content, written, pending = merged_settings(content, source, record)

    except SettingsConflict as error:
        print(f"conflict: {error}", file=sys.stderr)

        return CONFLICT_EXIT

    if command is RegistrationCommand.STATUS:
        record_differs = record_path is not None and (
            written != record or desired_hooks != previous_hooks
        )

        return 3 if content != target or record_differs else 0

    if command is not RegistrationCommand.INSTALL:
        return 0

    if arguments.approve_owned_hooks and (
        registration_path.name != "hooks.json"
        or registration_path.parent != hooks_dir.parent.resolve()
        or source_path.parent.name != ".codex"
    ):
        print("conflict: hook trust requires generated Codex hooks", file=sys.stderr)

        return CONFLICT_EXIT

    if record_path is not None and (pending != record or managed_hooks != previous_hooks):
        write_json_object(record_path, recorded_settings(pending, managed_hooks))

    def apply_settings() -> None:
        if content != target:
            if read_json_object(target_path) != target:
                raise SettingsConflict(f"{target_path} changed during reconciliation")

            write_json_object(target_path, content)

            print(f"{target_path}: hooks and settings updated")

    def restore_settings() -> None:
        if content != target and read_json_object(target_path) == content:
            write_json_object(target_path, target)

    if source_path.parent.name == ".codex":
        target_hooks = event_entries(target, target_path)
        installed_hooks = event_entries(content, target_path)
        prior_slots = managed_slots(target_hooks, hooks_dir, managed_hooks)
        new_slots = managed_slots(installed_hooks, hooks_dir, desired_hooks)
        expected: dict[HookSlot, tuple[str, str]] = {}

        if arguments.approve_owned_hooks:
            for event, group, index in new_slots:
                entry = installed_hooks[event][group]
                resolved = hook_handlers(entry)[index]["command"]
                expected[(event[:1].lower() + event[1:], group, index)] = (resolved, hook_matcher(entry))

        try:
            moves = personal_hook_moves(target_hooks, installed_hooks, prior_slots, new_slots)
            reconcile_codex_hook_state(registration_path, expected, moves, apply_settings, restore_settings)
        except (OSError, RuntimeError, SettingsConflict, ValueError) as error:
            print(f"could not reconcile Codex hook approval: {error}", file=sys.stderr)

            return CONFLICT_EXIT
    else:
        apply_settings()

    if record_path is not None and (written != pending or desired_hooks != managed_hooks):
        write_json_object(record_path, recorded_settings(written, desired_hooks))

    return 0


if __name__ == "__main__":
    sys.exit(main())
