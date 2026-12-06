#!/usr/bin/env python3
import json
import sys
from typing import Final

DELEGATE_TOOL_SUFFIXES: Final[tuple[str, ...]] = ("delegate_task", "t3_thread_launch")
AGENT_TOOL_NAMES: Final[frozenset[str]] = frozenset({"Agent", "Task"})
REMINDER: Final[str] = (
    "You just started work that can run past this turn ({what}). Unless a scheduled check-in "
    "already covers your running work, arm one now on the host's scheduler (Claude: CronCreate): "
    "one about 1 and 5 minutes from now, then every 30 minutes until it finishes. Each check reads "
    "its latest activity and judges whether it is doing the right thing, not only whether it is "
    "alive, and stops and fixes work that is stuck, looping or off track (`subagent-matrix`'s "
    "**Watch what you start**). Delete the check-in once nothing runs."
)


def started_background_work(tool_name: str, tool_input: dict[str, object]) -> str | None:
    """Return a label for a launch that keeps running after the tool returns, else None."""

    if tool_name == "Bash" and tool_input.get("run_in_background") is True:
        return f"background command: {tool_input.get('description') or 'shell command'}"
    if tool_name in AGENT_TOOL_NAMES and tool_input.get("run_in_background") is not False:
        return f"subagent: {tool_input.get('description') or 'agent'}"
    if tool_name.endswith(DELEGATE_TOOL_SUFFIXES):
        return "delegated task"

    return None


def main() -> None:
    """Remind the agent to schedule check-ins right after it starts background work."""

    try:
        event = json.load(sys.stdin)
    except json.JSONDecodeError:
        return
    tool_input = event.get("tool_input")
    label = started_background_work(
        str(event.get("tool_name", "")), tool_input if isinstance(tool_input, dict) else {}
    )
    if label is None:
        return
    output = {
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "additionalContext": REMINDER.format(what=label),
        }
    }
    sys.stdout.write(json.dumps(output))


if __name__ == "__main__":
    main()
