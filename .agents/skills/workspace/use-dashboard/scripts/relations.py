import re
from datetime import datetime
from typing import Final

from checks import DashboardSpecError, entries, objects
from models import ChartKind, JsonObject, PageRules

PAGE_RULES: Final[PageRules] = PageRules(
    max_metrics=4,
    max_timeline_gaps=10,
    max_pie_items=8,
    sidebar_exclusive_fields=frozenset({"heading", "metrics", "progress"}),
    page_slug_separator=re.compile(r"[\W_]+"),
)
AMOUNT_FIELDS: Final[tuple[str, ...]] = ("value", "before", "after")
PAIRED_LABELS: Final[frozenset[str]] = frozenset({"before_label", "after_label"})


def page_slug(title: str) -> str:
    """Return a page title as the name its address uses."""

    return PAGE_RULES["page_slug_separator"].sub("-", title.strip().lower()).strip("-")


def check_table_rows(table: JsonObject, path: str) -> None:
    """Require every table row to hold one cell per column, and its details one section per row."""

    width = len(entries(table["columns"]))
    rows = entries(table["rows"])

    for index, row in enumerate(rows):
        if len(entries(row)) != width:
            raise DashboardSpecError(f"{path}.rows[{index}] must hold {width} cells")

    if "details" in table and len(entries(table["details"])) != len(rows):
        raise DashboardSpecError(f"{path}.details must hold one section per row")


def check_diagram(diagram: JsonObject, path: str) -> None:
    """Require a diagram's arrows to join its boxes and number its steps."""

    node_ids = [node["id"] for node in objects(diagram["nodes"])]
    step_count = len(entries(diagram.get("steps")))

    for index, edge in enumerate(objects(diagram["edges"])):
        step = edge.get("step")

        for end in ("from", "to"):
            if edge[end] not in node_ids:
                raise DashboardSpecError(
                    f"{path}.edges[{index}].{end} must name a node id"
                )

        if isinstance(step, int) and step > step_count:
            raise DashboardSpecError(
                f"{path}.edges[{index}].step must number an entry in {path}.steps"
            )


def check_active_tab(section: JsonObject, path: str) -> None:
    """Require a tabs section's active tab to name one of its tabs."""

    if "active" in section and section["active"] not in [
        tab["title"] for tab in objects(section["tabs"])
    ]:
        raise DashboardSpecError(f"{path}.active must name one of its tabs")


def check_tree_node_target(node: JsonObject, path: str) -> None:
    """Refuse a dialog on a tree entry, which expands in place through its children."""

    if "details" in node:
        raise DashboardSpecError(
            f"{path}.details opens a dialog from a tree entry; put that content in the entry's children, "
            "which expand in place, and keep dialogs for table rows"
        )


def check_markdown_body(section: JsonObject, path: str) -> None:
    """Require a markdown section to hold its text, its folds, or both."""

    if "text" not in section and "folds" not in section:
        raise DashboardSpecError(f"{path} needs text or folds")


def check_span(span: JsonObject, path: str) -> None:
    """Require a timeline bar to end no earlier than it starts."""

    if datetime.fromisoformat(span["end"]) < datetime.fromisoformat(span["start"]):
        raise DashboardSpecError(f"{path}.end must be no earlier than {path}.start")


def check_timeline_gaps(timeline: JsonObject, path: str) -> None:
    """Require a timeline's gaps to last, never overlap, and number at most the limit."""

    gaps = objects(timeline.get("gaps"))

    if len(gaps) > PAGE_RULES["max_timeline_gaps"]:
        raise DashboardSpecError(
            f"{path}.gaps must hold at most {PAGE_RULES['max_timeline_gaps']} entries"
        )

    spans = sorted(
        (
            datetime.fromisoformat(gap["start"]),
            datetime.fromisoformat(gap["end"]),
            index,
        )
        for index, gap in enumerate(gaps)
    )

    for start, end, index in spans:
        if end <= start:
            raise DashboardSpecError(
                f"{path}.gaps[{index}].end must be later than its start"
            )

    for (_, end, index), (start, _, following) in zip(spans, spans[1:]):
        if start < end:
            raise DashboardSpecError(
                f"{path}.gaps[{index}] and {path}.gaps[{following}] overlap"
            )


def check_chart_items(chart: JsonObject, path: str) -> None:
    """Require each item to carry its kind's amounts, at least one above 0, and a pie to hold at most the limit."""

    items = objects(chart["items"])
    kind = chart["kind"]
    paired = kind == ChartKind.PAIRED
    required, forbidden = (
        (("before", "after"), ("value",))
        if paired
        else (("value", "figure"), ("before", "after"))
    )

    for index, item in enumerate(items):
        if missing := [field for field in required if field not in item]:
            raise DashboardSpecError(
                f"{path}.items[{index}].{missing[0]} is required in a {kind} chart"
            )

        if extra := [field for field in forbidden if field in item]:
            raise DashboardSpecError(
                f"{path}.items[{index}].{extra[0]} cannot be used in a {kind} chart"
            )

    if not paired and (labels := PAIRED_LABELS & set(chart)):
        raise DashboardSpecError(
            f"{path}.{sorted(labels)[0]} is used only in a paired chart"
        )

    if not any(
        item[field] > 0 for item in items for field in AMOUNT_FIELDS if field in item
    ):
        raise DashboardSpecError(f"{path}.items must hold a value above 0")

    if chart["kind"] == ChartKind.PIE and len(items) > PAGE_RULES["max_pie_items"]:
        raise DashboardSpecError(
            f"{path}.items must hold at most {PAGE_RULES['max_pie_items']} entries in a pie"
        )


def check_dashboard_layout(dashboard: JsonObject, path: str) -> None:
    """Require exactly one of pages and sidebar, and keep per-subject parts off a sidebar dashboard."""

    if ("pages" in dashboard) == ("sidebar" in dashboard):
        raise DashboardSpecError(f"{path} must hold exactly one of pages and sidebar")

    conflicting = (
        sorted(PAGE_RULES["sidebar_exclusive_fields"] & set(dashboard))
        if "sidebar" in dashboard
        else []
    )

    if conflicting:
        raise DashboardSpecError(
            f"{path}.{conflicting[0]} cannot be used with sidebar; give each sidebar item its own"
        )
