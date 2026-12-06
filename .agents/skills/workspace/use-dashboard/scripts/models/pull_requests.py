import re
from enum import StrEnum
from typing import TypedDict

from scripts.models.validation import FieldCheck, ObjectShape


class PullRequestState(StrEnum):
    """States of the pull request a heading, subject, `links` item or badge stands for."""

    OPEN = "open"
    DRAFT = "draft"
    MERGED = "merged"
    CLOSED = "closed"


class PullRequestShapes(TypedDict):
    """Validation rules for the spec objects that describe pull requests."""

    state: FieldCheck
    mark: ObjectShape
    frame: ObjectShape
    badge: ObjectShape


class PullRequestMentions(TypedDict):
    """Which spec fields hold pull request data rather than text, and how a pull request mention is found."""

    data_fields: frozenset[str]
    reference: re.Pattern[str]
