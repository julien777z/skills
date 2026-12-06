from collections.abc import Callable
from enum import StrEnum
from typing import NotRequired, TypedDict


class Tone(StrEnum):
    """Colors a status, pill, column or progress segment."""

    GOOD = "good"
    WARNING = "warning"
    CRITICAL = "critical"
    ACCENT = "accent"
    NEXT = "next"


class PullRequestState(StrEnum):
    """States of the pull request a `links` item or a pull-request source link stands for."""

    OPEN = "open"
    DRAFT = "draft"
    MERGED = "merged"
    CLOSED = "closed"


class QuestionStatus(StrEnum):
    """States of one question in a `questions` section."""

    OPEN = "open"
    ANSWERED = "answered"


class SectionType(StrEnum):
    """Kinds of section a dashboard renders."""

    BOARD = "board"
    QUESTIONS = "questions"
    LINKS = "links"
    TABLE = "table"
    NOTES = "notes"
    DIAGRAM = "diagram"
    OUTLINE = "outline"
    CHANGES = "changes"
    TREE = "tree"
    TABS = "tabs"
    FIGURES = "figures"
    TIMELINE = "timeline"
    CHART = "chart"


class ChartKind(StrEnum):
    """Ways a `chart` section draws its values."""

    PIE = "pie"
    BAR = "bar"


class PageLayout(StrEnum):
    """How a dashboard page arranges its sections."""

    COLUMNS = "columns"
    ROWS = "rows"


class IconName(StrEnum):
    """Icons the navbar shows for a dashboard and for each of its pages."""

    OVERVIEW = "overview"
    PROPOSALS = "proposals"
    PROGRESS = "progress"
    BOARD = "board"
    CHECKLIST = "checklist"
    LIST = "list"
    CHART = "chart"
    ACTIVITY = "activity"
    COMPARE = "compare"
    DIAGRAM = "diagram"
    DOCUMENT = "document"
    GUIDE = "guide"
    LEGAL = "legal"
    SHIELD = "shield"
    PEOPLE = "people"
    DATA = "data"
    PACKAGE = "package"
    RELEASE = "release"
    PULL_REQUEST = "pull-request"
    SETTINGS = "settings"
    ALERT = "alert"
    CHECK = "check"
    CALENDAR = "calendar"


class SourceKind(StrEnum):
    """What a source link opens, shown at the start of its pill."""

    DOC = "doc"
    CODE = "code"
    DIFF = "diff"
    SPEC = "spec"
    PULL_REQUEST = "pull-request"
    CONFIG = "config"
    TEST = "test"
    PAGE = "page"
    DATA = "data"


class Change(StrEnum):
    """What a pull request does to one part of the system."""

    ADDED = "added"
    CHANGED = "changed"
    REMOVED = "removed"


class Field(TypedDict):
    """One spec field: how it is checked and the TypeScript type it declares."""

    check: Callable[[object, str], object]
    typescript: str
    shape: NotRequired["ObjectShape"]
    choices: NotRequired[type[StrEnum]]


class ObjectShape(TypedDict):
    """Validation rules for one spec object."""

    name: str
    fields: dict[str, Field]
    required: frozenset[str]
    relations: NotRequired[Callable[[dict[str, object], str], None]]


class RenderedPage(TypedDict):
    """A rendered dashboard page and the update script an open copy of it reads."""

    page: str
    update: str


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
    tone: Tone
    text: NotRequired[str]


class ListItem(TypedDict):
    """One bullet with a bold lead."""

    lead: str
    text: str


class SummarySection(TypedDict):
    """One section of a summary page; the fields it uses depend on its type."""

    type: SummarySectionType
    title: str
    description: NotRequired[str]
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
