import math
import re
from collections.abc import Callable
from datetime import datetime
from enum import StrEnum
from functools import partial
from typing import Final, cast

from models import Change, Field, IconName, ObjectShape, PullRequestState, Tone

BROWSER_MOMENT: Final[re.Pattern[str]] = re.compile(
    r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})"
)


class DashboardSpecError(ValueError):
    """Raised when a dashboard spec does not match the documented shape."""


def check_text(value: object, path: str) -> None:
    """Require a non-empty string."""

    if not isinstance(value, str) or not value.strip():
        raise DashboardSpecError(f"{path} must be a non-empty string")


def check_list(
    value: object, path: str, allow_empty: bool = False, max_entries: int | None = None
) -> list[object]:
    """Return a JSON array."""

    if not isinstance(value, list):
        raise DashboardSpecError(f"{path} must be a list")

    if not value and not allow_empty:
        raise DashboardSpecError(f"{path} must hold at least one entry")

    if max_entries is not None and len(value) > max_entries:
        raise DashboardSpecError(f"{path} must hold at most {max_entries} entries")

    return value


def check_texts(value: object, path: str) -> None:
    """Require a list of non-empty strings."""

    for index, entry in enumerate(check_list(value, path)):
        check_text(entry, f"{path}[{index}]")


def check_rows(value: object, path: str) -> None:
    """Require a list of rows, each a list of non-empty strings."""

    for index, row in enumerate(check_list(value, path)):
        check_texts(row, f"{path}[{index}]")


def check_choice[E: StrEnum](value: object, path: str, choices: type[E]) -> E:
    """Require one member of a string enum and return it."""

    if not isinstance(value, str) or value not in {choice.value for choice in choices}:
        raise DashboardSpecError(
            f"{path} must be one of: {', '.join(choice.value for choice in choices)}"
        )

    return choices(value)


def check_number(value: object, path: str, maximum: float | None = None) -> None:
    """Require a number of at least 0, and at most `maximum` when one is given."""

    if (
        isinstance(value, bool)
        or not isinstance(value, int | float)
        or not math.isfinite(value)
        or value < 0
        or (maximum is not None and value > maximum)
    ):
        bounds = f"from 0 to {maximum:g}" if maximum is not None else "of at least 0"

        raise DashboardSpecError(f"{path} must be a number {bounds}")


def check_whole_number(value: object, path: str) -> None:
    """Require a positive whole number."""

    if isinstance(value, bool) or not isinstance(value, int) or value < 1:
        raise DashboardSpecError(f"{path} must be a whole number from 1")


def check_flag(value: object, path: str) -> None:
    """Require true or false."""

    if not isinstance(value, bool):
        raise DashboardSpecError(f"{path} must be true or false")


def check_timestamp(value: object, path: str) -> None:
    """Require an ISO 8601 timestamp."""

    check_text(value, path)

    try:
        datetime.fromisoformat(str(value))
    except ValueError as error:
        raise DashboardSpecError(f"{path} must be an ISO 8601 timestamp") from error


def check_moment(value: object, path: str) -> None:
    """Require an ISO 8601 timestamp with its UTC offset, in the extended form browsers parse."""

    check_timestamp(value, path)

    if not BROWSER_MOMENT.fullmatch(str(value)):
        raise DashboardSpecError(f"{path} must read like 2026-11-10T10:00:00+00:00")


def check_object(value: object, path: str, shape: ObjectShape) -> dict[str, object]:
    """Return a JSON object after validating it."""

    if not isinstance(value, dict):
        raise DashboardSpecError(f"{path} must be an object")

    unknown = sorted(set(value) - set(shape["fields"]))

    if unknown:
        raise DashboardSpecError(f"{path} has unknown fields: {', '.join(unknown)}")

    missing = sorted(shape["required"] - set(value))

    if missing:
        raise DashboardSpecError(f"{path} is missing: {', '.join(missing)}")

    for key, field_value in value.items():
        shape["fields"][key]["check"](field_value, f"{path}.{key}")

    if "relations" in shape:
        shape["relations"](value, path)

    return value


def check_objects(
    value: object,
    path: str,
    shape: ObjectShape,
    allow_empty: bool = False,
    unique: str | None = None,
    max_entries: int | None = None,
) -> None:
    """Require a list of objects of one shape."""

    entries = [
        check_object(entry, f"{path}[{index}]", shape)
        for index, entry in enumerate(check_list(value, path, allow_empty, max_entries))
    ]

    if unique:
        keys = [entry[unique] for entry in entries]

        if len(set(keys)) != len(keys):
            raise DashboardSpecError(f"{path} must not repeat the same {unique}")


def check_table_rows(table: dict[str, object], path: str) -> None:
    """Require every table row to hold one cell per column and, with details, one section per row."""

    width = len(cast(list[str], table["columns"]))
    rows = cast(list[list[str]], table["rows"])

    if "details" in table and len(cast(list[object], table["details"])) != len(rows):
        raise DashboardSpecError(f"{path}.details must hold one entry per row")

    for index, row in enumerate(rows):
        if len(row) != width:
            raise DashboardSpecError(f"{path}.rows[{index}] must hold {width} cells")


TEXT: Final[Field] = Field(check=check_text, typescript="string")
TEXTS: Final[Field] = Field(check=check_texts, typescript="string[]")
ROWS: Final[Field] = Field(check=check_rows, typescript="string[][]")
TIMESTAMP: Final[Field] = Field(check=check_timestamp, typescript="string")
FRACTION: Final[Field] = Field(check=partial(check_number, maximum=1), typescript="number")
WHOLE_NUMBER: Final[Field] = Field(check=check_whole_number, typescript="number")
FLAG: Final[Field] = Field(check=check_flag, typescript="boolean")
MOMENT: Final[Field] = Field(check=check_moment, typescript="string")
AMOUNT: Final[Field] = Field(check=check_number, typescript="number")
TONE: Final[Field] = Field(
    check=partial(check_choice, choices=Tone), typescript=Tone.__name__, choices=Tone
)

CHANGE: Final[Field] = Field(
    check=partial(check_choice, choices=Change),
    typescript=Change.__name__,
    choices=Change,
)

ICON: Final[Field] = Field(
    check=partial(check_choice, choices=IconName),
    typescript=IconName.__name__,
    choices=IconName,
)

PULL_REQUEST_STATE: Final[Field] = Field(
    check=partial(check_choice, choices=PullRequestState),
    typescript=PullRequestState.__name__,
    choices=PullRequestState,
)


def objects_field(shape: ObjectShape) -> Field:
    """Return a field holding a list of objects of one shape."""

    return Field(check=partial(check_objects, shape=shape), typescript=f"{shape['name']}[]", shape=shape)


def section_shape(
    section_type: StrEnum,
    suffix: str,
    fields: dict[str, Field],
    required: frozenset[str],
    relations: Callable[[dict[str, object], str], None] | None = None,
) -> ObjectShape:
    """Return the shape of a section type."""

    name = f"{section_type.value.capitalize()}{suffix}"
    section_fields: dict[str, Field] = {
        "type": Field(
            check=check_text,
            typescript=f"typeof {type(section_type).__name__}.{section_type.name}",
        ),
        "title": TEXT,
        "description": TEXT,
    } | fields

    section_required = frozenset({"type", "title"}) | required

    if relations is None:
        return ObjectShape(name=name, fields=section_fields, required=section_required)

    return ObjectShape(
        name=name, fields=section_fields, required=section_required, relations=relations
    )
