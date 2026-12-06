import re
from typing import Final

from checks import DashboardSpecError, check_list, check_whole_number
from models import (
    JsonObject,
    JsonValue,
    QuestionStatus,
    SectionType,
)

DECISION_TITLE: Final[re.Pattern[str]] = re.compile(
    r"\b(?:decision|verdict)s?\b", re.IGNORECASE
)
SENTENCE_END: Final[re.Pattern[str]] = re.compile(r"[.!?;](?=\s+[A-Z`(\[])")
OUTCOME_POINT: Final[re.Pattern[str]] = re.compile(
    r"^\s*(approved|recommended|decided)\b", re.IGNORECASE
)
WORD: Final[re.Pattern[str]] = re.compile(r"[\w`'-]+")


def words(text: str) -> set[str]:
    """Return a text's lowercased words, for telling whether one text restates another."""

    return {word.lower().strip("`'") for word in WORD.findall(text)}


def check_settled_outcome(section: JsonObject, path: str) -> None:
    """Require a resolved question to show its outcome once: the question, or one recommendation that adds to it,
    never restated as an option, a recommendation the question already says or an approval point in its context.
    """

    for index, item in enumerate(section["items"]):
        if item.get("status") == QuestionStatus.OPEN:
            continue

        where = f"{path}.items[{index}]"
        recommendation = item.get("recommendation")

        if recommendation and words(str(recommendation)) <= words(
            str(item["question"])
        ):
            raise DashboardSpecError(
                f"{where}.recommendation restates the question; a resolved question shows its outcome once"
            )

        if item.get("options"):
            raise DashboardSpecError(
                f"{where}.options lists choices on a resolved question; show only the outcome"
            )

        context = item.get("context")
        points = [context] if isinstance(context, str) else list(context or [])

        for point_index, point in enumerate(points):
            if OUTCOME_POINT.match(str(point)):
                raise DashboardSpecError(
                    f"{where}.context[{point_index}] restates the outcome ({str(point)[:40]!r}); "
                    "its status and recommendation already show it"
                )


def check_choice_points(section: JsonObject, path: str) -> None:
    """Require a question's context to give each point as its own bullet, never one paragraph."""

    for index, item in enumerate(section["items"]):
        context = item.get("context")

        if isinstance(context, str) and SENTENCE_END.search(context.strip()):
            raise DashboardSpecError(
                f"{path}.items[{index}].context makes "
                f"{len(SENTENCE_END.findall(context.strip())) + 1} points in one paragraph; "
                "give context as a list with one point per entry, shown as bullets"
            )


def open_items(section: JsonObject, path: str) -> int:
    """Return how many of a decisions section's items still wait on the reader."""

    if section["type"] == SectionType.QUESTIONS:
        return sum(
            1 for item in section["items"] if item.get("status") == QuestionStatus.OPEN
        )

    if "open_rows" not in section:
        return 0

    rows = check_list(section["open_rows"], f"{path}.open_rows", allow_empty=True)

    for index, row in enumerate(rows):
        check_whole_number(row, f"{path}.open_rows[{index}]")

        if row > len(section["rows"]):
            raise DashboardSpecError(
                f"{path}.open_rows[{index}] names row {row}, which the table does not have"
            )

    if len(set(rows)) != len(rows):
        raise DashboardSpecError(f"{path}.open_rows must not repeat a row")

    return len(rows)


def check_decision_section(section: JsonObject, path: str) -> None:
    """Require a decisions section to fold, closed when every item is resolved, its count shown."""

    is_table = section["type"] == SectionType.TABLE

    if not is_table:
        check_choice_points(section, path)
        check_settled_outcome(section, path)

    if is_table and not section.get("decisions"):
        if "open_rows" in section:
            raise DashboardSpecError(f"{path}.open_rows needs decisions: true")

        if not DECISION_TITLE.search(str(section["title"])):
            return

        raise DashboardSpecError(
            f"{path} lists decisions; set decisions: true and open_rows for the rows still open"
        )

    if section.get("hide_count"):
        raise DashboardSpecError(
            f"{path} is a decisions section, which always shows its count"
        )

    collapsed = not open_items(section, path)

    if section.setdefault("collapsed", collapsed) != collapsed:
        raise DashboardSpecError(
            f"{path}.collapsed must be {str(collapsed).lower()}: decisions start "
            + (
                "closed when all are resolved"
                if collapsed
                else "open while any is open"
            )
        )


def check_decisions(value: JsonValue, path: str) -> None:
    """Apply the decisions rule to every questions section and every table listing decisions, nested ones too."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            check_decisions(entry, f"{path}[{index}]")

        return

    if not isinstance(value, dict):
        return

    if (
        value.get("type") in {SectionType.QUESTIONS, SectionType.TABLE}
        and "title" in value
    ):
        check_decision_section(value, path)

    for key, entry in value.items():
        check_decisions(entry, f"{path}.{key}")
