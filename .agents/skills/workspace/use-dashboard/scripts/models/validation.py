import re
from collections.abc import Callable
from typing import NotRequired, TypeAlias, TypedDict

JsonValue: TypeAlias = (
    "str | int | float | bool | None | list[JsonValue] | dict[str, JsonValue]"
)

JsonObject: TypeAlias = dict[str, JsonValue]
FieldCheck: TypeAlias = Callable[[JsonValue, str], "JsonValue | list[JsonObject]"]
RelationCheck: TypeAlias = Callable[[JsonObject, str], None]


class ObjectShape(TypedDict):
    """Validation rules for one spec object."""

    fields: dict[str, FieldCheck]
    required: frozenset[str]
    relations: NotRequired[RelationCheck]


class TextScan(TypedDict):
    """Which spec fields hold displayed text, which render inline badges or as controls, and the web links they drop."""

    unscanned_fields: frozenset[str]
    linked_text_fields: frozenset[str]
    diagram_parts: frozenset[str]
    markdown_link: re.Pattern[str]
    web_url: re.Pattern[str]
    titled_containers: frozenset[str]
    badge_fields: frozenset[str]


class FileMentions(TypedDict):
    """How a file mention, with any directory or line range, is found in displayed text, and which text it may sit in."""

    reference: re.Pattern[str]
    product_name: re.Pattern[str]
    inline_code: re.Pattern[str]
    unresolved: re.Pattern[str]
    clause_end: re.Pattern[str]
    table_cell: re.Pattern[str]
    whole_link: re.Pattern[str]


class DisplayedText(TypedDict):
    """One displayed text field: its spec path, the text a reader sees, and whether inline badges and references render in it."""

    path: str
    text: str
    badged: bool
    linked: bool


class ReferenceScope(TypedDict):
    """One part of a dashboard with its spec path and the `references` texts that link its text."""

    value: JsonObject
    path: str
    known: set[str]


class PageRules(TypedDict):
    """Limits, field sets and patterns the spec validator applies to a dashboard's pages and layout."""

    max_metrics: int
    max_timeline_gaps: int
    max_pie_items: int
    sidebar_exclusive_fields: frozenset[str]
    page_slug_separator: re.Pattern[str]


class ChoiceChecks(TypedDict):
    """Checks that require a field to be one member of a string enum."""

    tone: FieldCheck
    change: FieldCheck
    layout: FieldCheck
    marker: FieldCheck
    collapsed: FieldCheck
    status: FieldCheck
    chart_kind: FieldCheck


class SpecShapes(TypedDict):
    """Validation rules for the spec objects that hold no other object shape."""

    label: ObjectShape
    metric: ObjectShape
    segment: ObjectShape
    card: ObjectShape
    markdown_fold: ObjectShape
    question_link: ObjectShape
    copy: ObjectShape
    link: ObjectShape
    change_item: ObjectShape
    node: ObjectShape
    edge: ObjectShape
    outline_item: ObjectShape
    gap_line: ObjectShape
    numbered_line: ObjectShape
    reference: ObjectShape
