from enum import StrEnum


class Tone(StrEnum):
    """Colors a status, badge, column, metric, notice or progress segment."""

    GOOD = "good"
    WARNING = "warning"
    CRITICAL = "critical"
    ACCENT = "accent"
    DONE = "done"
    NEUTRAL = "neutral"
    SKY = "sky"
    FUCHSIA = "fuchsia"
    CYAN = "cyan"
    TEAL = "teal"
    LIME = "lime"
    YELLOW = "yellow"
    BROWN = "brown"
    OLIVE = "olive"
    INDIGO = "indigo"
    PLUM = "plum"
    FOREST = "forest"
    VIOLET = "violet"
    MAGENTA = "magenta"
    TAN = "tan"
    SLATE = "slate"


class QuestionStatus(StrEnum):
    """States of one question in a `questions` section."""

    OPEN = "open"
    ANSWERED = "answered"
    SETTLED = "settled"


class FilterKind(StrEnum):
    """How a filter slices a table's or tree's entries: by the values a field holds, or by a numeric or date range."""

    VALUES = "values"
    RANGE = "range"


class PageLayout(StrEnum):
    """How a dashboard page arranges its sections."""

    COLUMNS = "columns"
    ROWS = "rows"


class Change(StrEnum):
    """What a change does to one part of the system, such as a box or arrow in a diagram."""

    ADDED = "added"
    CHANGED = "changed"
    REMOVED = "removed"


class DiffMarker(StrEnum):
    """Kinds of line in a `diff` item."""

    ADDED = "+"
    REMOVED = "-"
    CONTEXT = " "
    GAP = "..."


class SectionType(StrEnum):
    """Kinds of section a dashboard renders."""

    BOARD = "board"
    QUESTIONS = "questions"
    FINDINGS = "findings"
    LINKS = "links"
    TABLE = "table"
    NOTES = "notes"
    DIAGRAM = "diagram"
    IMAGE = "image"
    OUTLINE = "outline"
    CHANGES = "changes"
    DIFF = "diff"
    MARKDOWN = "markdown"
    TABS = "tabs"
    TREE = "tree"
    TIMELINE = "timeline"
    CHART = "chart"
    FLOWS = "flows"


class ChartKind(StrEnum):
    """How a `chart` section draws its items: as slices of a ring, as bars, or as before-and-after pairs of bars."""

    PIE = "pie"
    BAR = "bar"
    PAIRED = "paired"


class StepState(StrEnum):
    """What one step in a `flows` column does: kept, removed by the change, or run only under a condition."""

    KEPT = "kept"
    REMOVED = "removed"
    CONDITIONAL = "conditional"
