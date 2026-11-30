from enum import Enum, StrEnum, auto
from typing import TypedDict


class BackedUpKind(StrEnum):
    """A ledger entry kind backed up in a pull-request comment."""

    GUIDANCE_CORRECTION = "guidance_correction"
    PLAN = "plan"
    DECISION = "decision"
    QUESTION = "question"


class EntryStatus(StrEnum):
    """A ledger entry status the backup check acts on."""

    ANSWERED = "answered"
    COMPLETE = "complete"
    WITHDRAWN = "withdrawn"


class HookOutcome(Enum):
    """How the ledger hook leaves the turn."""

    END_TURN = auto()
    CONTINUE_TURN = auto()
    FAILED = auto()


class HookInput(TypedDict):
    """The hook-event payload fields the hook reads."""

    event: str
    transcript_path: str | None
    session_id: str | None
    first_stop_attempt: bool


class BackupRecord(TypedDict):
    """The backup facts of one backed-up ledger entry."""

    id: str
    kind: BackedUpKind
    status: str | None
    has_commit: bool
    comment_urls: tuple[str, ...]
    has_recovery_comment: bool


class LedgerFormatError(Exception):
    """A ledger that does not follow the session-ledger schema."""
