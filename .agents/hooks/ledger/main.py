#!/usr/bin/env python3
import json
import logging
import os
import re
import sys
from pathlib import Path
from types import ModuleType
from typing import Final

from documents import completion_pending, is_untouched_session_ledger, ledger_findings, ledger_sessions
from ledgers import (
    create_session_ledger,
    session_ledger_path,
    session_ledger_text,
    session_ledgers,
)
from models import HookInput, HookOutcome, LedgerFormatError

try:
    import yaml
except ImportError:
    yaml: ModuleType | None = None
    YAML_ERRORS: tuple[type[Exception], ...] = ()
else:
    YAML_ERRORS = (yaml.YAMLError,)

    class UniqueKeyLoader(yaml.SafeLoader):
        """Load YAML safely, refusing a mapping that repeats a key."""

        def construct_mapping(self, node, deep=False):
            """Build a mapping, raising when one of its keys appears twice."""

            keys = [key.value for key, _ in node.value if isinstance(key, yaml.ScalarNode)]

            if len(keys) != len(set(keys)):
                raise yaml.constructor.ConstructorError(
                    None, None, "a mapping repeats a key", node.start_mark
                )

            return super().construct_mapping(node, deep=deep)

logger = logging.getLogger(__name__)

SESSION_ID_FIELDS: Final[tuple[str, ...]] = ("session_id", "conversation_id")
SESSION_ID_PATTERN: Final[re.Pattern[str]] = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}")
COMPLETION_PROMPT: Final[str] = (
    "The completion hook found an owned task without a current completion receipt or a recorded "
    "checkpoint. This reminder grants no new authorization. Re-enter execute-task and finish the "
    "outstanding work, including the self-improvement look-back and completion check. If the turn "
    "must end with the task open, run the unfinished-response look-back and record the reason and "
    "resume step before replying."
)


def session_identity(payload: dict[object, object]) -> str | None:
    """Read the session's file-name-safe ID from the harness payload."""

    value = next(
        (payload[field] for field in SESSION_ID_FIELDS if isinstance(payload.get(field), str)),
        None,
    )

    return value if isinstance(value, str) and SESSION_ID_PATTERN.fullmatch(value) else None


def read_hook_input() -> HookInput:
    """Read the lifecycle event from standard input."""

    payload: object = json.load(sys.stdin)

    if not isinstance(payload, dict):
        raise TypeError("The hook input is not a JSON object")

    transcript_path = payload.get("transcript_path")
    event = payload.get("hook_event_name")
    stop_response = None
    if payload.get("stop_hook_active") is False:
        stop_response = "block"
    elif payload.get("status") == "completed" and type(payload.get("loop_count")) is int:
        if payload["loop_count"] == 0:
            stop_response = "followup"

    return HookInput(
        event=event.casefold() if isinstance(event, str) else "",
        transcript_path=transcript_path if isinstance(transcript_path, str) else None,
        session_id=session_identity(payload),
        stop_response=stop_response,
    )


def create_ledger(hook_input: HookInput) -> HookOutcome:
    """Create the session's ledger in private state."""

    if hook_input["session_id"] is None:
        return HookOutcome.END_TURN

    try:
        create_session_ledger(hook_input["session_id"])
    except OSError:
        logger.exception("The session's ledger could not be created")

        return HookOutcome.FAILED

    return HookOutcome.END_TURN


def end_session(hook_input: HookInput) -> HookOutcome:
    """Remove the session's ledger when nothing was recorded in it."""

    session_id = hook_input["session_id"]

    if session_id is None:
        return HookOutcome.END_TURN

    path = session_ledger_path(session_id)

    try:
        before = path.stat()
        text = path.read_text()
    except FileNotFoundError:
        return HookOutcome.END_TURN
    except (OSError, UnicodeDecodeError):
        logger.exception("The session's ledger could not be read")

        return HookOutcome.FAILED

    is_template = text == session_ledger_text(session_id)

    if not is_template and yaml is None:
        logger.error("The session's ledger was kept: PyYAML is not installed")

        return HookOutcome.FAILED

    try:
        if not is_template and not is_untouched_session_ledger(
            yaml.load(text, UniqueKeyLoader), session_id
        ):
            return HookOutcome.END_TURN

        after = path.stat()

        if (after.st_ino, after.st_mtime_ns) == (before.st_ino, before.st_mtime_ns):
            path.unlink()
    except (OSError, *YAML_ERRORS):
        logger.exception("The session's ledger was kept")

        return HookOutcome.FAILED

    return HookOutcome.END_TURN


def main() -> HookOutcome:
    """Run the ledger hook for the event the harness reports."""

    hook_input = read_hook_input()

    if hook_input["event"] == "sessionend":
        return end_session(hook_input)

    if hook_input["event"] in ("sessionstart", "userpromptsubmit", "beforesubmitprompt"):
        named, mentioning = session_ledgers(hook_input)
        return HookOutcome.END_TURN if named or mentioning else create_ledger(hook_input)

    if hook_input["event"] != "stop":
        return HookOutcome.END_TURN

    session_id = hook_input["session_id"]
    named, mentioning = session_ledgers(hook_input)

    if not named and not mentioning:
        return create_ledger(hook_input)

    checked = False
    needs_completion = False
    reports: list[str] = []

    for ledger in sorted(named | mentioning):
        try:
            text = ledger.read_text()

            if session_id is not None and text == session_ledger_text(session_id):
                checked = True

                continue

            if yaml is None:
                logger.error("Ledger backups were not checked: PyYAML is not installed")

                return HookOutcome.FAILED

            document = yaml.load(text, UniqueKeyLoader)

            if ledger in mentioning and session_id not in ledger_sessions(document):
                continue

            findings = ledger_findings(document)
            if hook_input["stop_response"] and session_id is not None:
                needs_completion |= completion_pending(document, session_id)
        except (OSError, UnicodeDecodeError, *YAML_ERRORS, LedgerFormatError) as error:
            checked = True
            reports.append(f"{ledger} could not be read: {error}")

            continue

        checked = True

        if findings:
            reports.append(
                f"{ledger} has entries missing their backup comment:\n" + "\n".join(findings)
            )

    if not checked:
        return create_ledger(hook_input)


    for report in reports:
        logger.warning("%s", report)

    if needs_completion:
        response = (
            {"followup_message": COMPLETION_PROMPT}
            if hook_input["stop_response"] == "followup"
            else {"decision": "block", "reason": COMPLETION_PROMPT}
        )
        print(json.dumps(response))
        return HookOutcome.END_TURN

    return HookOutcome.FAILED if reports else HookOutcome.END_TURN


if __name__ == "__main__":
    sys.exit(main().value)
