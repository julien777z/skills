from functools import partial
from typing import Final

from checks import (
    DashboardSpecError,
    check_amount,
    check_choice,
    check_flag,
    check_fraction,
    check_image_source,
    check_list,
    check_object,
    check_objects,
    check_points,
    check_rows,
    check_string,
    check_text,
    check_texts,
    check_timestamp,
    check_whole_number,
    objects,
)
from decisions import check_decisions
from file_mentions import check_linked_files
from filters import (
    check_facets,
    check_filters,
    check_implies,
    check_section_filters,
)
from models import (
    Change,
    ChartKind,
    ChoiceChecks,
    DiffMarker,
    FieldCheck,
    JsonObject,
    JsonValue,
    ObjectShape,
    PageLayout,
    QuestionStatus,
    RelationCheck,
    SectionType,
    SpecShapes,
    StepState,
    Tone,
)
from pill_colors import check_pill_colors
from pull_requests import (
    PULL_REQUEST_SHAPES,
    check_diagram_frames,
    check_linked_pull_requests,
)
from relations import (
    PAGE_RULES,
    check_active_tab,
    check_chart_items,
    check_dashboard_layout,
    check_diagram,
    check_markdown_body,
    check_span,
    check_table_rows,
    check_timeline_gaps,
    check_tree_node_target,
    page_slug,
)
from table_cells import check_table_cells
from wording import check_wording

CHOICE_CHECKS: Final[ChoiceChecks] = ChoiceChecks(
    tone=partial(check_choice, choices=Tone),
    change=partial(check_choice, choices=Change),
    layout=partial(check_choice, choices=PageLayout),
    marker=partial(check_choice, choices=DiffMarker),
    collapsed=check_flag,
    status=partial(check_choice, choices=QuestionStatus),
    chart_kind=partial(check_choice, choices=ChartKind),
)

LABEL_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={"label": check_text, "tone": CHOICE_CHECKS["tone"]},
    required=frozenset({"label"}),
)

SHAPES: Final[SpecShapes] = SpecShapes(
    label=LABEL_SHAPE,
    metric=ObjectShape(
        fields={
            "label": check_text,
            "value": check_text,
            "detail": check_text,
            "tone": CHOICE_CHECKS["tone"],
        },
        required=frozenset({"label", "value"}),
    ),
    segment=ObjectShape(
        fields={
            "label": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "weight": check_whole_number,
        },
        required=frozenset({"label"}),
    ),
    card=ObjectShape(
        fields={
            "title": check_text,
            "detail": check_text,
            "meta": check_text,
            "tag": check_text,
            "url": check_text,
        },
        required=frozenset({"title"}),
    ),
    markdown_fold=ObjectShape(
        fields={"title": check_text, "text": check_text},
        required=frozenset({"title", "text"}),
    ),
    question_link=ObjectShape(
        fields={"text": check_text, "url": check_text, "label": check_text},
        required=frozenset({"text", "url"}),
    ),
    copy=ObjectShape(
        fields={"label": check_text, "text": check_text},
        required=frozenset({"label", "text"}),
    ),
    link=ObjectShape(
        fields={
            "label": check_text,
            "url": check_text,
            "detail": check_text,
            "status": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "state": PULL_REQUEST_SHAPES["state"],
            "items": check_texts,
        },
        required=frozenset({"label", "url"}),
    ),
    change_item=ObjectShape(
        fields={
            "name": check_text,
            "change": CHOICE_CHECKS["change"],
            "pill": partial(check_object, shape=LABEL_SHAPE),
            "detail": check_text,
            "badge": partial(check_object, shape=LABEL_SHAPE),
        },
        required=frozenset({"name"}),
    ),
    node=ObjectShape(
        fields={
            "id": check_text,
            "label": check_text,
            "detail": check_text,
            "url": check_text,
            "pr": check_text,
            "change": CHOICE_CHECKS["change"],
            "badge": partial(check_object, shape=LABEL_SHAPE),
        },
        required=frozenset({"id", "label"}),
    ),
    edge=ObjectShape(
        fields={
            "from": check_text,
            "to": check_text,
            "label": check_text,
            "step": check_whole_number,
            "change": CHOICE_CHECKS["change"],
        },
        required=frozenset({"from", "to"}),
    ),
    outline_item=ObjectShape(
        fields={
            "title": check_text,
            "detail": check_text,
            "tone": CHOICE_CHECKS["tone"],
        },
        required=frozenset({"title", "detail"}),
    ),
    gap_line=ObjectShape(
        fields={"marker": CHOICE_CHECKS["marker"]}, required=frozenset({"marker"})
    ),
    numbered_line=ObjectShape(
        fields={
            "marker": CHOICE_CHECKS["marker"],
            "number": check_whole_number,
            "text": check_string,
        },
        required=frozenset({"marker", "text"}),
    ),
    reference=ObjectShape(
        fields={"text": check_text, "url": check_text},
        required=frozenset({"text", "url"}),
    ),
)


def section_shape(
    fields: dict[str, FieldCheck],
    required: frozenset[str],
    relations: RelationCheck | None = None,
) -> ObjectShape:
    """Return the shape of a section type."""

    shape = ObjectShape(
        fields={
            "type": check_text,
            "title": check_text,
            "wide": check_flag,
            "hide_count": check_flag,
            "weight": check_whole_number,
            "collapsed": check_flag,
        }
        | fields,
        required=frozenset({"type", "title"}) | required,
    )

    if relations:
        shape["relations"] = relations

    return shape


def section_type_shape(section_type: SectionType) -> ObjectShape:
    """Return the validation rules for a section of the given type."""

    match section_type:
        case SectionType.BOARD:
            return section_shape(
                {"columns": partial(check_objects, shape=column_shape())},
                frozenset({"columns"}),
            )
        case SectionType.QUESTIONS:
            return section_shape(
                {
                    "items": partial(check_objects, shape=question_shape()),
                    "page_size": check_whole_number,
                },
                frozenset({"items"}),
            )
        case SectionType.FINDINGS:
            return section_shape(
                {"items": partial(check_objects, shape=finding_shape())},
                frozenset({"items"}),
            )
        case SectionType.LINKS:
            return section_shape(
                {"items": partial(check_objects, shape=SHAPES["link"])},
                frozenset({"items"}),
            )
        case SectionType.NOTES:
            return section_shape({"items": check_texts}, frozenset({"items"}))
        case SectionType.CHANGES:
            return section_shape(
                {"items": partial(check_objects, shape=SHAPES["change_item"])},
                frozenset({"items"}),
            )
        case SectionType.OUTLINE:
            return section_shape(
                {"groups": partial(check_objects, shape=outline_group_shape())},
                frozenset({"groups"}),
            )
        case SectionType.TABLE:
            return section_shape(
                {
                    "columns": check_texts,
                    "rows": check_rows,
                    "details": check_row_sections,
                    "decisions": check_flag,
                    "open_rows": check_list,
                    "page_size": check_whole_number,
                    "filters": check_filters,
                    "implies": check_implies,
                },
                frozenset({"columns", "rows"}),
                check_table_rows,
            )
        case SectionType.DIAGRAM:
            return section_shape(
                {
                    "prs": partial(
                        check_objects, shape=PULL_REQUEST_SHAPES["frame"], unique="ref"
                    ),
                    "nodes": partial(check_objects, shape=SHAPES["node"], unique="id"),
                    "edges": partial(check_objects, shape=SHAPES["edge"]),
                    "steps": check_texts,
                },
                frozenset({"nodes", "edges"}),
                check_framed_diagram,
            )
        case SectionType.IMAGE:
            return section_shape(
                {"src": check_image_source, "alt": check_text, "caption": check_text},
                frozenset({"src", "alt"}),
            )
        case SectionType.DIFF:
            return section_shape(
                {
                    "tone": CHOICE_CHECKS["tone"],
                    "items": partial(check_objects, shape=diff_item_shape()),
                },
                frozenset({"items"}),
            )
        case SectionType.MARKDOWN:
            return section_shape(
                {
                    "text": check_text,
                    "source": check_flag,
                    "folds": partial(check_objects, shape=SHAPES["markdown_fold"]),
                },
                frozenset(),
                check_markdown_body,
            )
        case SectionType.TABS:
            return section_shape(
                {
                    "active": check_text,
                    "tabs": partial(
                        check_objects, shape=section_tab_shape(), unique="title"
                    ),
                },
                frozenset({"tabs"}),
                check_active_tab,
            )
        case SectionType.TREE:
            return section_shape(
                {
                    "items": check_tree_nodes,
                    "open_depth": check_whole_number,
                    "open_all": check_flag,
                    "filters": check_filters,
                },
                frozenset({"items"}),
            )
        case SectionType.TIMELINE:
            return section_shape(
                {
                    "lanes": partial(
                        check_objects, shape=timeline_lane_shape(), unique="label"
                    ),
                    "gaps": partial(check_objects, shape=timeline_gap_shape()),
                },
                frozenset({"lanes"}),
                check_timeline_gaps,
            )
        case SectionType.CHART:
            return section_shape(
                {
                    "kind": CHOICE_CHECKS["chart_kind"],
                    "items": partial(
                        check_objects, shape=chart_item_shape(), unique="label"
                    ),
                    "total": check_text,
                    "before_label": check_text,
                    "after_label": check_text,
                },
                frozenset({"kind", "items"}),
                check_chart_items,
            )
        case SectionType.FLOWS:
            return section_shape(
                {
                    "columns": partial(
                        check_objects, shape=flow_column_shape(), unique="label"
                    )
                },
                frozenset({"columns"}),
            )


def timeline_bar_shape() -> ObjectShape:
    """Return the shape of one bar in a `timeline` lane."""

    return ObjectShape(
        fields={
            "start": check_timestamp,
            "end": check_timestamp,
            "tone": CHOICE_CHECKS["tone"],
            "label": check_text,
        },
        required=frozenset({"start", "end"}),
        relations=check_span,
    )


def timeline_lane_shape() -> ObjectShape:
    """Return the shape of one lane in a `timeline` section."""

    return ObjectShape(
        fields={
            "label": check_text,
            "tag": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "details": check_section,
            "bars": partial(check_objects, shape=timeline_bar_shape()),
        },
        required=frozenset({"label", "bars"}),
    )


def timeline_gap_shape() -> ObjectShape:
    """Return the shape of one gap in a `timeline` section."""

    return ObjectShape(
        fields={
            "start": check_timestamp,
            "end": check_timestamp,
            "label": check_text,
        },
        required=frozenset({"start", "end", "label"}),
    )


def chart_item_shape() -> ObjectShape:
    """Return the shape of one item in a `chart` section."""

    return ObjectShape(
        fields={
            "label": check_text,
            "value": check_amount,
            "before": check_amount,
            "after": check_amount,
            "figure": check_text,
            "detail": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "details": check_section,
        },
        required=frozenset({"label"}),
    )


def flow_column_shape() -> ObjectShape:
    """Return the shape of one column of steps in a `flows` section."""

    return ObjectShape(
        fields={
            "label": check_text,
            "steps": partial(
                check_objects,
                shape=ObjectShape(
                    fields={
                        "text": check_text,
                        "note": check_text,
                        "state": partial(check_choice, choices=StepState),
                    },
                    required=frozenset({"text"}),
                ),
            ),
        },
        required=frozenset({"label", "steps"}),
    )


def check_pages(value: JsonValue, path: str) -> None:
    """Require a list of pages whose titles stay distinct as address names."""

    pages = check_objects(value, path, page_shape())
    slugs = [
        page_slug(title) for page in pages if isinstance(title := page["title"], str)
    ]

    if "" in slugs:
        raise DashboardSpecError(
            f"{path} must give every page a title with a letter or digit"
        )

    if "disabled" in pages[0]:
        raise DashboardSpecError(
            f"{path}[0] cannot be disabled; the first page is where a page with no address opens"
        )

    for index, page in enumerate(pages):
        if page["sections"] == [] and "disabled" not in page:
            raise DashboardSpecError(
                f"{path}[{index}].sections must hold at least one entry unless the page is disabled"
            )

    if len(set(slugs)) != len(slugs):
        raise DashboardSpecError(
            f"{path} must not hold two pages whose titles share an address name"
        )


def check_metrics(value: JsonValue, path: str) -> None:
    """Require one to four metrics."""

    if len(check_objects(value, path, SHAPES["metric"])) > PAGE_RULES["max_metrics"]:
        raise DashboardSpecError(
            f"{path} must hold at most {PAGE_RULES['max_metrics']} entries"
        )


def check_diff_line(value: JsonValue, path: str) -> None:
    """Require a diff line: a bare gap marker, or a marker with its text and optional line number."""

    if not isinstance(value, dict):
        raise DashboardSpecError(f"{path} must be an object")

    marker = value.get("marker")

    check_choice(marker, f"{path}.marker", DiffMarker)
    check_object(
        value,
        path,
        SHAPES["gap_line"] if marker == DiffMarker.GAP else SHAPES["numbered_line"],
    )


def check_diff_lines(value: JsonValue, path: str) -> None:
    """Require a list of diff lines."""

    for index, line in enumerate(check_list(value, path)):
        check_diff_line(line, f"{path}[{index}]")


def check_section(value: JsonValue, path: str) -> None:
    """Require a section of a known type."""

    if not isinstance(value, dict):
        raise DashboardSpecError(f"{path} must be an object")

    section_kind = SectionType(
        check_choice(value.get("type"), f"{path}.type", SectionType)
    )

    check_object(value, path, section_type_shape(section_kind))


def check_sections(value: JsonValue, path: str) -> None:
    """Require a list of sections."""

    for index, section in enumerate(check_list(value, path)):
        check_section(section, f"{path}[{index}]")


def check_page_sections(value: JsonValue, path: str) -> None:
    """Require a page's list of sections, empty only on a disabled page."""

    for index, section in enumerate(check_list(value, path, allow_empty=True)):
        check_section(section, f"{path}[{index}]")


def check_row_sections(value: JsonValue, path: str) -> None:
    """Require a list holding a section, or null for a row with no detail, per table row."""

    for index, section in enumerate(check_list(value, path)):
        if section is not None:
            check_section(section, f"{path}[{index}]")


def check_tree_nodes(value: JsonValue, path: str) -> None:
    """Require a list of tree entries, each holding its own children."""

    check_objects(value, path, tree_node_shape())


def check_framed_diagram(diagram: JsonObject, path: str) -> None:
    """Require a diagram's boxes and arrows, and the pull requests that frame its boxes, to refer to one another."""

    check_diagram_frames(diagram, path)
    check_diagram(diagram, path)


def check_tab_sections(value: JsonValue, path: str) -> None:
    """Require a tab's sections, which may not hold tabs of their own."""

    check_sections(value, path)

    for index, section in enumerate(objects(value)):
        if section["type"] == SectionType.TABS:
            raise DashboardSpecError(f"{path}[{index}] cannot be tabs inside a tab")


def heading_shape() -> ObjectShape:
    """Return the shape of a dashboard's or sidebar item's heading."""

    return ObjectShape(
        fields={
            "title": check_text,
            "url": check_text,
            "pull_request": partial(check_object, shape=PULL_REQUEST_SHAPES["mark"]),
            "notice": partial(check_object, shape=SHAPES["label"]),
            "subtitle": check_text,
        },
        required=frozenset({"title"}),
    )


def progress_shape() -> ObjectShape:
    """Return the shape of a dashboard's progress card, whose segments are checked one by one."""

    return ObjectShape(
        fields={
            "value": check_fraction,
            "label": check_text,
            "detail": check_text,
            "segments": partial(check_objects, shape=SHAPES["segment"]),
        },
        required=frozenset({"value", "label"}),
    )


def question_shape() -> ObjectShape:
    """Return the shape of one question in a `questions` section."""

    return ObjectShape(
        fields={
            "question": check_text,
            "status": CHOICE_CHECKS["status"],
            "context": check_points,
            "options": check_texts,
            "recommendation": check_text,
            "answer": check_text,
            "meta": check_text,
            "links": partial(
                check_objects, shape=SHAPES["question_link"], unique="url"
            ),
            "copy": partial(check_object, shape=SHAPES["copy"]),
        },
        required=frozenset({"question", "status"}),
    )


def finding_shape() -> ObjectShape:
    """Return the shape of one finding in a `findings` section."""

    return ObjectShape(
        fields={
            "title": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "meta": check_text,
            "context": check_text,
            "links": partial(
                check_objects, shape=SHAPES["question_link"], unique="url"
            ),
            "copy": partial(check_object, shape=SHAPES["copy"]),
        },
        required=frozenset({"title"}),
    )


def outline_group_shape() -> ObjectShape:
    """Return the shape of one group in an `outline` section."""

    return ObjectShape(
        fields={
            "title": check_text,
            "items": partial(check_objects, shape=SHAPES["outline_item"]),
        },
        required=frozenset({"title", "items"}),
    )


def tree_node_shape() -> ObjectShape:
    """Return the shape of one entry in a `tree` section."""

    return ObjectShape(
        fields={
            "label": check_text,
            "note": check_text,
            "struck": check_flag,
            "url": check_text,
            "detail": check_text,
            "meta": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "facets": check_facets,
            "children": check_tree_nodes,
            "details": check_section,
        },
        required=frozenset({"label"}),
        relations=check_tree_node_target,
    )


def column_shape() -> ObjectShape:
    """Return the shape of one column in a `board` section."""

    return ObjectShape(
        fields={
            "title": check_text,
            "tone": CHOICE_CHECKS["tone"],
            "page_size": check_whole_number,
            "items": partial(check_objects, shape=SHAPES["card"], allow_empty=True),
        },
        required=frozenset({"title", "items"}),
    )


def diff_item_shape() -> ObjectShape:
    """Return the shape of a `diff` item, whose lines are checked one by one."""

    return ObjectShape(
        fields={
            "title": check_text,
            "markdown": check_flag,
            "url": check_text,
            "tag": partial(check_object, shape=SHAPES["label"]),
            "caption": check_text,
            "lines": check_diff_lines,
            "detail": check_text,
            "copy": partial(check_object, shape=SHAPES["copy"]),
        },
        required=frozenset({"lines"}),
    )


def section_tab_shape() -> ObjectShape:
    """Return the shape of one tab in a `tabs` section."""

    return ObjectShape(
        fields={
            "title": check_text,
            "badge": partial(check_object, shape=SHAPES["label"]),
            "sections": check_tab_sections,
        },
        required=frozenset({"title", "sections"}),
    )


def page_shape() -> ObjectShape:
    """Return the shape of a page, whose sections are checked by type."""

    return ObjectShape(
        fields={
            "title": check_text,
            "layout": CHOICE_CHECKS["layout"],
            "disabled": check_text,
            "status": partial(check_object, shape=SHAPES["label"]),
            "highlight": check_flag,
            "sections": check_page_sections,
            "aside": check_sections,
        },
        required=frozenset({"title", "sections"}),
    )


def subject_shape() -> ObjectShape:
    """Return the shape of one sidebar item."""

    return ObjectShape(
        fields={
            "title": check_text,
            "pull_request": partial(check_object, shape=PULL_REQUEST_SHAPES["mark"]),
            "badge": partial(check_object, shape=SHAPES["label"]),
            "heading": partial(check_object, shape=heading_shape()),
            "progress": partial(check_object, shape=progress_shape()),
            "metrics": check_metrics,
            "pages": check_pages,
            "references": partial(
                check_objects, shape=SHAPES["reference"], unique="text"
            ),
        },
        required=frozenset({"title", "pages"}),
    )


def sidebar_shape() -> ObjectShape:
    """Return the shape of a dashboard's sidebar."""

    return ObjectShape(
        fields={
            "title": check_text,
            "subtitle": check_text,
            "items": partial(check_objects, shape=subject_shape(), unique="title"),
        },
        required=frozenset({"title", "items"}),
    )


def dashboard_shape() -> ObjectShape:
    """Return the shape of a whole dashboard spec."""

    return ObjectShape(
        fields={
            "title": check_text,
            "updated_at": check_timestamp,
            "status": partial(check_object, shape=SHAPES["label"]),
            "heading": partial(check_object, shape=heading_shape()),
            "progress": partial(check_object, shape=progress_shape()),
            "metrics": check_metrics,
            "pages": check_pages,
            "sidebar": partial(check_object, shape=sidebar_shape()),
            "references": partial(
                check_objects, shape=SHAPES["reference"], unique="text"
            ),
            "pills": partial(check_objects, shape=SHAPES["label"], unique="label"),
            "pull_requests": partial(
                check_objects, shape=PULL_REQUEST_SHAPES["badge"], unique="text"
            ),
            "implies": check_implies,
        },
        required=frozenset({"title", "updated_at"}),
        relations=check_dashboard_layout,
    )


def validate_dashboard(spec: JsonValue) -> JsonObject:
    """Return the spec after checking its shape and that every pull request and file mention is linked."""

    dashboard = check_object(spec, "dashboard", dashboard_shape())

    check_linked_pull_requests(dashboard, "dashboard")
    check_linked_files(dashboard, "dashboard")
    check_pill_colors(dashboard)
    check_decisions(dashboard, "dashboard")
    check_table_cells(dashboard, "dashboard")
    check_section_filters(dashboard, "dashboard")
    check_wording(dashboard, "dashboard")

    return dashboard
