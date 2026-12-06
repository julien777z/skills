from enum import StrEnum
from typing import NotRequired, TypedDict


class SummarySectionType(StrEnum):
    """Kinds of section a summary page renders."""

    STATS = "stats"
    BARS = "bars"
    FLOWS = "flows"
    TABLE = "table"
    LIST = "list"


class StepState(StrEnum):
    """How a step reads in a before-and-after flow."""

    KEPT = "kept"
    REMOVED = "removed"
    CONDITIONAL = "conditional"


class PillTone(StrEnum):
    """Colors of a status pill in a table cell."""

    GOOD = "good"
    WARNING = "warning"
    CRITICAL = "critical"


class Stat(TypedDict):
    """One headline figure with what it measures."""

    value: str
    label: str
    detail: NotRequired[str]


class BarRow(TypedDict):
    """One area measured before and after."""

    label: str
    before: float
    after: float


class FlowStep(TypedDict):
    """One step of a flow column."""

    text: str
    note: NotRequired[str]
    state: NotRequired[StepState]


class FlowColumn(TypedDict):
    """One flow drawn as its steps in order."""

    label: str
    steps: list[FlowStep]


class Pill(TypedDict):
    """A table cell drawn as a status pill followed by text."""

    pill: str
    tone: PillTone
    text: NotRequired[str]


class ListItem(TypedDict):
    """One bullet with a bold lead."""

    lead: str
    text: str


class SummarySection(TypedDict):
    """One section of a summary page; the fields it uses depend on its type."""

    type: SummarySectionType
    heading: str
    text: NotRequired[str]
    note: NotRequired[str]
    stats: NotRequired[list[Stat]]
    before_label: NotRequired[str]
    after_label: NotRequired[str]
    rows: NotRequired[list[BarRow] | list[list[str | Pill]]]
    columns: NotRequired[list[FlowColumn] | list[str]]
    items: NotRequired[list[ListItem]]


class SummarySpec(TypedDict):
    """A single-scroll summary page."""

    title: str
    eyebrow: NotRequired[str]
    lede: NotRequired[str]
    sections: list[SummarySection]
