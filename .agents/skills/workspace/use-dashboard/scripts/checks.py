import re
from collections.abc import Iterator
from datetime import datetime
from enum import StrEnum
from json import dumps
from math import isfinite
from typing import Final

from models import JsonObject, JsonValue, ObjectShape, SectionType

TIMESTAMP: Final[re.Pattern[str]] = re.compile(
    r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})"
)

IMAGE_SOURCE: Final[re.Pattern[str]] = re.compile(
    r"data:image/(?:png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}"
)


class DashboardSpecError(ValueError):
    """Raised when a dashboard spec does not match the documented shape."""


def check_text(value: JsonValue, path: str) -> None:
    """Require a non-empty string."""

    if not isinstance(value, str) or not value.strip():
        raise DashboardSpecError(f"{path} must be a non-empty string")


def check_image_source(value: JsonValue, path: str) -> None:
    """Require a base64 data URI of a PNG, JPEG, GIF, WebP or SVG image."""

    if not isinstance(value, str) or IMAGE_SOURCE.fullmatch(value) is None:
        raise DashboardSpecError(
            f"{path} must be a base64 data URI of a PNG, JPEG, GIF, WebP or SVG image"
        )


def check_string(value: JsonValue, path: str) -> None:
    """Require a string, which may be empty."""

    if not isinstance(value, str):
        raise DashboardSpecError(f"{path} must be a string")


def check_flag(value: JsonValue, path: str) -> None:
    """Require `true`, the only value a flag field takes."""

    if value is not True:
        raise DashboardSpecError(f"{path} must be true when present")


def check_list(
    value: JsonValue, path: str, allow_empty: bool = False
) -> list[JsonValue]:
    """Return a JSON array."""

    if not isinstance(value, list):
        raise DashboardSpecError(f"{path} must be a list")

    if not value and not allow_empty:
        raise DashboardSpecError(f"{path} must hold at least one entry")

    return value


def check_texts(value: JsonValue, path: str) -> None:
    """Require a list of non-empty strings."""

    for index, entry in enumerate(check_list(value, path)):
        check_text(entry, f"{path}[{index}]")


def check_points(value: JsonValue, path: str) -> None:
    """Require one non-empty string, or a list of them shown as bullets."""

    if isinstance(value, list):
        check_texts(value, path)
    else:
        check_text(value, path)


def check_rows(value: JsonValue, path: str) -> None:
    """Require a list of rows, each a list of non-empty strings."""

    for index, row in enumerate(check_list(value, path)):
        check_texts(row, f"{path}[{index}]")


def check_choice(value: JsonValue, path: str, choices: type[StrEnum]) -> str:
    """Require one member of a string enum."""

    if not isinstance(value, str) or value not in {choice.value for choice in choices}:
        raise DashboardSpecError(
            f"{path} must be one of: {', '.join(dumps(choice.value) for choice in choices)}"
        )

    return value


def check_fraction(value: JsonValue, path: str) -> None:
    """Require a number from 0 to 1."""

    if (
        isinstance(value, bool)
        or not isinstance(value, int | float)
        or not 0 <= value <= 1
    ):
        raise DashboardSpecError(f"{path} must be a number from 0 to 1")


def check_whole_number(value: JsonValue, path: str) -> None:
    """Require a positive whole number."""

    if isinstance(value, bool) or not isinstance(value, int) or value < 1:
        raise DashboardSpecError(f"{path} must be a whole number from 1")


def check_amount(value: JsonValue, path: str) -> None:
    """Require a number of at least 0."""

    if (
        isinstance(value, bool)
        or not isinstance(value, int | float)
        or not isfinite(value)
        or value < 0
    ):
        raise DashboardSpecError(f"{path} must be a finite number of at least 0")


def check_timestamp(value: JsonValue, path: str) -> None:
    """Require an ISO 8601 date and time with its offset, in the extended form browsers also parse."""

    if not isinstance(value, str) or not TIMESTAMP.fullmatch(value):
        raise DashboardSpecError(
            f"{path} must be an ISO 8601 date and time with an offset, such as 2026-01-05T14:20:00Z"
        )

    try:
        datetime.fromisoformat(value)
    except ValueError as error:
        raise DashboardSpecError(f"{path} must be a valid date and time") from error


def check_object(value: JsonValue, path: str, shape: ObjectShape) -> JsonObject:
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
        shape["fields"][key](field_value, f"{path}.{key}")

    if "relations" in shape:
        shape["relations"](value, path)

    return value


def check_objects(
    value: JsonValue,
    path: str,
    shape: ObjectShape,
    allow_empty: bool = False,
    unique: str | None = None,
) -> list[JsonObject]:
    """Return a list of objects of one shape after validating it."""

    entries = [
        check_object(entry, f"{path}[{index}]", shape)
        for index, entry in enumerate(check_list(value, path, allow_empty))
    ]

    if unique:
        keys = [entry[unique] for entry in entries]

        if len(set(keys)) != len(keys):
            raise DashboardSpecError(f"{path} must not repeat the same {unique}")

    return entries


def entries(value: JsonValue) -> list[JsonValue]:
    """Return the entries of a validated list field, or none when the field is absent."""

    return value if isinstance(value, list) else []


def objects(value: JsonValue) -> list[JsonObject]:
    """Return the objects of a validated list field, or none when the field is absent."""

    return [entry for entry in entries(value) if isinstance(entry, dict)]


def sections_of(
    value: JsonValue, path: str, types: frozenset[SectionType]
) -> Iterator[tuple[JsonObject, str]]:
    """Yield every section of the given types in a value, with its spec path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from sections_of(entry, f"{path}[{index}]", types)
    elif isinstance(value, dict):
        if value.get("type") in types and (
            value.get("type") != SectionType.TABLE or "rows" in value
        ):
            yield value, path

        for key, entry in value.items():
            yield from sections_of(entry, f"{path}.{key}", types)
