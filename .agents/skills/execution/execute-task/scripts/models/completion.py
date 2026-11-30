from enum import IntEnum, StrEnum
from typing import NotRequired, TypedDict


class ExitStatus(IntEnum):
    """The completion check's process status."""

    ACCEPTED = 0
    BLOCKED = 1
    INVALID_INPUT = 2


class OutcomeState(StrEnum):
    """An outcome that can satisfy a required completion step."""

    DONE = "done"
    WAIVED = "waived"


class Outcome(TypedDict):
    """Evidence for one completion step on a work revision."""

    step: str
    revision: str
    state: OutcomeState
    evidence: str
    user_message: NotRequired[str]


class CompletionRequirements(TypedDict):
    """The recorded checks required for a particular task."""

    task: str
    changed_repositories: list[str]
    source_changed_repositories: list[str]
    source_pull_requests: list[str]
    agent_change_targets: list[str]
    held_self_improvement_pull_requests: list[str]
    additional_steps: list[str]


class CompletionReceipt(TypedDict):
    """The completion decision to record in the task ledger."""

    task: str
    revision: str
    steps: list[str]
    requirements_sha256: str
    receipt_sha256: str
