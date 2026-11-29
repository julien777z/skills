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
from typing import Final

from codex_hook_trust import HookSlot, reconcile_codex_hook_state

NEW_SETTINGS_MODE: Final[int] = 0o600
SOURCE_COMMAND_PATTERN: Final[re.Pattern[str]] = re.compile(
    r'python3 "\$\(git rev-parse --show-toplevel\)/\.agents/hooks/([\w-]+)/main\.py"((?: [\w-]+)*)'
)

HOOK_NAME_PATTERN: Final[re.Pattern[str]] = re.compile(r"[\w-]+")
HOOK_ENTRY_POINT: Final[str] = "main.py"
STARTUP_REFRESH_HOOK: Final[str] = "skills-refresh"
CONFLICT_EXIT: Final[int] = 1
# Agent Sync's own notes and the hooks, which are reconciled separately, are never merged as settings.
UNMERGED_KEYS: Final[frozenset[str]] = frozenset({"$comment", "hooks"})
RECORD_KEYS: Final[str] = "keys"
RECORD_WRITTEN: Final[str] = "written"
RECORD_PREVIOUS: Final[str] = "previous"
RECORD_EARLIER: Final[str] = "earlier"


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

    match = SOURCE_COMMAND_PATTERN.fullmatch(command) if isinstance(command, str) else None

    if match is None:
        raise SettingsConflict(f"{path} has a hook command that is not a generated hook command")

    name = match.group(1)
    arguments = match.group(2).split()

    if name == STARTUP_REFRESH_HOOK:
        arguments = ["--installation-root", str(hooks_dir.parent)]
        hooks_dir = startup_hooks_dir(startup_installer)

    return installer_command(hooks_dir, name, arguments)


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


def is_installer_handler(
    handler: dict[str, object], hooks_dir: Path, event: str, managed_names: set[str]
) -> bool:
    """Tell whether a handler's command is one the installer writes for this hooks folder."""

    command = handler.get("command")

    if not isinstance(command, str):
        return False

    try:
        words = shlex.split(command)
    except ValueError:
        return False

    if event == "SessionStart" and is_retired_refresh(words, hooks_dir):
        return True

    if len(words) < 2:
        return False

    hook = Path(words[1])
    name = hook.parent.name
    arguments = words[2:]

    # Match the profile marker even if this registration points to a previous checkout.
    if (
        hook.is_absolute()
        and hook.parts[-4:] == (".agents", "hooks", STARTUP_REFRESH_HOOK, HOOK_ENTRY_POINT)
        and arguments == ["--installation-root", str(hooks_dir.parent)]
    ):
        return command == installer_command(hook.parent.parent, name, arguments)

    valid_arguments = all(HOOK_NAME_PATTERN.fullmatch(word) is not None for word in arguments)

    if name == STARTUP_REFRESH_HOOK and len(arguments) == 2 and arguments[0] == "--installer":
        installer = Path(arguments[1])
        valid_arguments = installer.is_absolute() and installer.parts[-2:] == ("bootstrap", "install.sh")

    return (
        hook.name == HOOK_ENTRY_POINT
        and hook.parent.parent == hooks_dir
        and name in managed_names
        and valid_arguments
        and command == installer_command(hooks_dir, name, arguments)
    )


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
    hooks_dir: Path,
    event: str,
    managed_names: set[str],
) -> list[dict[str, object]]:
    """Update managed registrations in place and append new registrations."""

    remaining = generated.copy()
    result: list[dict[str, object]] = []

    for entry in entries:
        handlers = entry_handlers(entry)
        actual = hook_handlers(entry)
        managed = [is_installer_handler(handler, hooks_dir, event, managed_names) for handler in actual]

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
    startup_installer: Path,
    managed_names: set[str],
) -> dict[str, object]:
    """Return the target settings with exactly the source's hooks registered for the installer."""

    target_hooks = event_entries(target, target_path)
    source_hooks = event_entries(source, source_path)
    hooks: dict[str, list[dict[str, object]]] = {}

    for event in dict.fromkeys((*target_hooks, *source_hooks)):
        entries = target_hooks.get(event, [])
        generated = [
            relocated_entry(entry, hooks_dir, source_path, startup_installer)
            for entry in source_hooks.get(event, [])
        ]

        updated = reconcile_hook_entries(entries, generated, hooks_dir, event, managed_names)

        if updated or not entries:
            hooks[event] = updated

    result = dict(target)

    if hooks or "hooks" in target:
        result["hooks"] = hooks

    if source_hooks and "version" in source:
        result.setdefault("version", source["version"])

    return result


def personal_hook_moves(
    target: dict[str, object],
    content: dict[str, object],
    path: Path,
    hooks_dir: Path,
    managed_names: set[str],
) -> dict[HookSlot, HookSlot]:
    """Identify personal hooks whose native positions shift during reconciliation."""

    def slots(entries: list[dict[str, object]], event: str) -> list[HookSlot]:
        native_event = event[:1].lower() + event[1:]

        return [
            (native_event, group, index)
            for group, entry in enumerate(entries)
            for index, handler in enumerate(hook_handlers(entry))
            if not is_installer_handler(handler, hooks_dir, event, managed_names)
        ]

    target_events = event_entries(target, path)
    result_events = event_entries(content, path)

    return {
        old: new
        for event, entries in target_events.items()
        for old, new in zip(slots(entries, event), slots(result_events.get(event, []), event), strict=True)
        if old != new
    }



def read_settings_record(path: Path) -> dict[str, dict[str, object]]:
    """Read the settings the installer wrote, with any value each replaced, by key."""

    entries = read_json_object(path).get(RECORD_KEYS, {})

    if not isinstance(entries, dict) or not all(
        isinstance(entry, dict) and RECORD_WRITTEN in entry for entry in entries.values()
    ):
        raise SettingsConflict(f"{path} does not hold the installer's settings record")

    return entries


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
        "--managed-hook", action="append", default=[],
        help="Name of an existing hook linked to the shared skills checkout.",
    )
    files.add_argument(
        "--settings-record",
        type=Path,
        help="File recording the settings the installer merged and the values they replaced.",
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

    try:
        target = read_json_object(target_path)

        if not source_path.is_file():
            raise SettingsConflict(f"generated hook settings are missing: {source_path}")

        source = read_json_object(source_path)
        managed_names = set(arguments.managed_hook)

        for entries in event_entries(source, source_path).values():
            for entry in entries:
                for handler in hook_handlers(entry):
                    generated_command = handler.get("command")

                    if isinstance(generated_command, str):
                        match = SOURCE_COMMAND_PATTERN.fullmatch(generated_command)

                        if match is not None:
                            managed_names.add(match.group(1))

        content = reconciled(
            target,
            target_path,
            source,
            source_path,
            hooks_dir,
            arguments.startup_installer,
            managed_names,
        )

        if record_path is not None:
            record = read_settings_record(record_path)
            content, written, pending = merged_settings(content, source, record)
    except SettingsConflict as error:
        print(f"conflict: {error}", file=sys.stderr)

        return CONFLICT_EXIT

    if command is RegistrationCommand.STATUS:
        return 3 if content != target or written != record else 0

    if command is not RegistrationCommand.INSTALL:
        return 0

    if arguments.approve_owned_hooks and (
        registration_path.name != "hooks.json"
        or registration_path.parent != hooks_dir.parent.resolve()
        or source_path.parent.name != ".codex"
    ):
        print("conflict: hook trust requires generated Codex hooks", file=sys.stderr)

        return CONFLICT_EXIT

    if record_path is not None and pending != record:
        write_json_object(record_path, {RECORD_KEYS: pending})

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
        expected = Counter()

        if arguments.approve_owned_hooks:
            expected.update(
                (
                    event[:1].lower() + event[1:],
                    relocated_command(
                        handler.get("command"), hooks_dir, source_path, arguments.startup_installer
                    ),
                )
                for event, entries in event_entries(source, source_path).items()
                for entry in entries
                for handler in hook_handlers(entry)
            )

        try:
            moves = personal_hook_moves(target, content, target_path, hooks_dir, managed_names)
            reconcile_codex_hook_state(registration_path, expected, moves, apply_settings, restore_settings)
        except (OSError, RuntimeError, SettingsConflict, ValueError) as error:
            print(f"could not reconcile Codex hook approval: {error}", file=sys.stderr)

            return CONFLICT_EXIT
    else:
        apply_settings()

    if record_path is not None and written != pending:
        write_json_object(record_path, {RECORD_KEYS: written})

    return 0


if __name__ == "__main__":
    sys.exit(main())
