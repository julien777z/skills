from enum import StrEnum
from typing import NotRequired, TypedDict


class SummarySectionType(StrEnum):
    """Kinds of section a summary page holds."""

    STATS = "stats"
    BARS = "bars"
    FLOWS = "flows"
    TABLE = "table"
    LIST = "list"


class StepState(StrEnum):
    """What a step in a summary flow does in the flow it sits in."""

    KEPT = "kept"
    REMOVED = "removed"
    CONDITIONAL = "conditional"


class SummaryTone(StrEnum):
    """State tones a summary pill takes, named as the dashboard spec names them."""

    GOOD = "good"
    WARNING = "warning"
    CRITICAL = "critical"
    ACCENT = "accent"
    DONE = "done"
    NEUTRAL = "neutral"


class Stat(TypedDict):
    """A headline figure."""

    value: str
    label: str
    detail: NotRequired[str]


class BarRow(TypedDict):
    """One quantity before and after a change."""

    label: str
    before: float
    after: float


class FlowStep(TypedDict):
    """One step of a flow."""

    text: str
    note: NotRequired[str]
    state: NotRequired[StepState]


class FlowColumn(TypedDict):
    """One flow, such as the current or the proposed one."""

    label: str
    steps: list[FlowStep]


class SummaryPill(TypedDict):
    """A table cell holding a toned pill and optional text after it."""

    pill: str
    tone: SummaryTone
    text: NotRequired[str]


class ListItem(TypedDict):
    """One list entry: a bold lead and its text."""

    lead: str
    text: str


class SummarySection(TypedDict):
    """The fields every summary section carries."""

    type: SummarySectionType
    title: str
    description: NotRequired[str]


class StatsSection(SummarySection):
    """Headline figures in tiles."""

    stats: list[Stat]


class BarsSection(SummarySection):
    """Paired before-and-after bars drawn to one scale."""

    rows: list[BarRow]
    before_label: NotRequired[str]
    after_label: NotRequired[str]
    note: NotRequired[str]


class FlowsSection(SummarySection):
    """Flows side by side."""

    columns: list[FlowColumn]


class TableSection(SummarySection):
    """A table whose cells are text or pills."""

    columns: list[str]
    rows: list[list[str | SummaryPill]]
    note: NotRequired[str]


class ListSection(SummarySection):
    """A list of lead-and-text entries."""

    items: list[ListItem]


class SummarySpec(TypedDict):
    """A single-scroll summary page."""

    title: str
    eyebrow: NotRequired[str]
    lede: NotRequired[str]
    sections: list[SummarySection]
