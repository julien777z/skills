#!/usr/bin/env python3

import logging
from argparse import ArgumentParser, Namespace
from functools import partial
from html import escape
from json import JSONDecodeError, loads
from pathlib import Path
from typing import Final, cast

from checks import (
    DashboardSpecError,
    check_amount,
    check_choice,
    check_list,
    check_object,
    check_objects,
    check_text,
    check_texts,
)
from main import configure_logging
from models import (
    BarRow,
    BarsSection,
    FieldCheck,
    FlowColumn,
    FlowsSection,
    JsonValue,
    ListSection,
    ObjectShape,
    RelationCheck,
    StatsSection,
    StepState,
    SummaryPill,
    SummarySection,
    SummarySectionType,
    SummarySpec,
    SummaryTone,
    TableSection,
)
from relations import check_table_rows

logger = logging.getLogger(__name__)

CHART_WIDTH: Final[int] = 680
LABEL_WIDTH: Final[int] = 96
VALUE_WIDTH: Final[int] = 60
ROW_HEIGHT: Final[int] = 32
BAR_HEIGHT: Final[int] = 10
CHART_TOP: Final[int] = 22
TICK_COUNT: Final[int] = 4
NICE_STEPS: Final[tuple[float, ...]] = (1, 2, 2.5, 5, 7.5, 10)
STYLE: Final[str] = """
.summary { display: grid; gap: 34px; font-family: var(--font-sans, system-ui, sans-serif); color: var(--foreground, #1b2230); }
.summary h1, .summary h2 { text-wrap: balance; margin: 0; line-height: 1.2; }
.summary h1 { font-size: 1.7rem; font-weight: 700; }
.summary h2 { font-size: 1.25rem; font-weight: 650; }
.summary p { margin: 0; max-width: 68ch; }
.summary section, .summary header { display: grid; gap: 12px; }
.summary .muted { color: var(--muted-foreground, #5b6577); }
.summary .eyebrow { font-family: var(--font-mono, ui-monospace, monospace); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted-foreground, #5b6577); }
.summary .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.summary .tile, .summary .panel { background: var(--card, #fff); border: 1px solid var(--border, #dde1e8); border-radius: var(--radius, 8px); min-width: 0; }
.summary .tile { padding: 12px 14px; display: grid; gap: 2px; }
.summary .tile .value { font-family: var(--font-mono, ui-monospace, monospace); font-variant-numeric: tabular-nums; font-size: 1.5rem; }
.summary .tile .label { font-size: .85rem; color: var(--muted-foreground, #5b6577); }
.summary .tile .detail { font-family: var(--font-mono, ui-monospace, monospace); font-size: .74rem; color: var(--muted-foreground, #5b6577); }
.summary .panel { padding: 16px; display: grid; gap: 10px; align-content: start; }
.summary .scroll { overflow-x: auto; }
.summary table { border-collapse: collapse; width: 100%; font-size: .86rem; }
.summary th, .summary td { text-align: left; padding: 7px 9px; border-bottom: 1px solid var(--border, #dde1e8); vertical-align: top; overflow-wrap: anywhere; }
.summary th { font-weight: 600; color: var(--muted-foreground, #5b6577); font-size: .76rem; }
.summary .pill { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-mono, ui-monospace, monospace); font-size: .72rem; padding: 0 7px; margin-right: 6px; border-radius: 999px; border: 1px solid var(--tone); white-space: nowrap; }
.summary .pill::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--tone); }
.summary .legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: .82rem; color: var(--muted-foreground, #5b6577); }
.summary .legend i { display: inline-block; width: 11px; height: 11px; border-radius: 2px; vertical-align: -1px; margin-right: 5px; }
.summary .flows { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; }
.summary ol.flow { list-style: none; margin: 0; padding: 0; display: grid; }
.summary ol.flow li { position: relative; padding: 7px 10px; border: 1px solid var(--border, #dde1e8); border-radius: calc(var(--radius, 8px) - 2px); background: var(--background, #f6f7f9); font-size: .86rem; }
.summary ol.flow li + li { margin-top: 16px; }
.summary ol.flow li + li::before { content: "\\2193"; position: absolute; top: -17px; left: 14px; color: var(--muted-foreground, #5b6577); font-size: .8rem; }
.summary ol.flow li.removed { color: var(--muted-foreground, #5b6577); text-decoration: line-through; text-decoration-color: var(--destructive, #b3342b); }
.summary ol.flow li.conditional { border-style: dashed; }
.summary ol.flow small { display: block; color: var(--muted-foreground, #5b6577); font-size: .76rem; }
.summary ul.items { margin: 0; padding-left: 1.2em; display: grid; gap: 6px; max-width: 70ch; }
.summary svg text { fill: var(--foreground, #1b2230); font-family: var(--font-mono, ui-monospace, monospace); font-size: 12px; }
"""

TONE_COLORS: Final[dict[SummaryTone, str]] = {
    SummaryTone.GOOD: "var(--success, #1f7a4d)",
    SummaryTone.WARNING: "var(--warning, #a5620c)",
    SummaryTone.CRITICAL: "var(--destructive, #b3342b)",
    SummaryTone.ACCENT: "var(--foreground, #1b2230)",
    SummaryTone.DONE: "var(--done, #7a3fc4)",
    SummaryTone.NEUTRAL: "var(--muted-foreground, #5b6577)",
}

TONE_STYLE: Final[str] = "".join(
    f".summary .pill.{tone} {{ --tone: {color}; }}\n" for tone, color in TONE_COLORS.items()
)


def check_summary_cells(value: JsonValue, path: str) -> None:
    """Require table rows whose cells are text or toned pills."""

    for row_index, row in enumerate(check_list(value, path)):
        for cell_index, cell in enumerate(check_list(row, f"{path}[{row_index}]")):
            if not isinstance(cell, str):
                check_object(cell, f"{path}[{row_index}][{cell_index}]", PILL_SHAPE)


PILL_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={
        "pill": check_text,
        "tone": partial(check_choice, choices=SummaryTone),
        "text": check_text,
    },
    required=frozenset({"pill", "tone"}),
)

STAT_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={"value": check_text, "label": check_text, "detail": check_text},
    required=frozenset({"value", "label"}),
)

BAR_ROW_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={"label": check_text, "before": check_amount, "after": check_amount},
    required=frozenset({"label", "before", "after"}),
)

FLOW_STEP_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={
        "text": check_text,
        "note": check_text,
        "state": partial(check_choice, choices=StepState),
    },
    required=frozenset({"text"}),
)

FLOW_COLUMN_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={"label": check_text, "steps": partial(check_objects, shape=FLOW_STEP_SHAPE)},
    required=frozenset({"label", "steps"}),
)

LIST_ITEM_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={"lead": check_text, "text": check_text},
    required=frozenset({"lead", "text"}),
)

def summary_section_shape(
    fields: dict[str, FieldCheck],
    required: frozenset[str],
    relations: RelationCheck | None = None,
) -> ObjectShape:
    """Return the shape of a summary section type, with the fields every section carries."""

    shape = ObjectShape(
        fields={"type": check_text, "title": check_text, "description": check_text} | fields,
        required=frozenset({"type", "title"}) | required,
    )

    if relations:
        shape["relations"] = relations

    return shape


SECTION_SHAPES: Final[dict[SummarySectionType, ObjectShape]] = {
    SummarySectionType.STATS: summary_section_shape(
        {"stats": partial(check_objects, shape=STAT_SHAPE)}, frozenset({"stats"})
    ),
    SummarySectionType.BARS: summary_section_shape(
        {
            "rows": partial(check_objects, shape=BAR_ROW_SHAPE),
            "before_label": check_text,
            "after_label": check_text,
            "note": check_text,
        },
        frozenset({"rows"}),
    ),
    SummarySectionType.FLOWS: summary_section_shape(
        {"columns": partial(check_objects, shape=FLOW_COLUMN_SHAPE)}, frozenset({"columns"})
    ),
    SummarySectionType.TABLE: summary_section_shape(
        {"columns": check_texts, "rows": check_summary_cells, "note": check_text},
        frozenset({"columns", "rows"}),
        check_table_rows,
    ),
    SummarySectionType.LIST: summary_section_shape(
        {"items": partial(check_objects, shape=LIST_ITEM_SHAPE)}, frozenset({"items"})
    ),
}


def check_summary_sections(value: JsonValue, path: str) -> None:
    """Require a list of summary sections, each of a known type and shape."""

    for index, section in enumerate(check_list(value, path)):
        section_path = f"{path}[{index}]"
        raw_type = section.get("type") if isinstance(section, dict) else None
        section_type = SummarySectionType(
            check_choice(raw_type, f"{section_path}.type", SummarySectionType)
        )

        check_object(section, section_path, SECTION_SHAPES[section_type])


SUMMARY_SHAPE: Final[ObjectShape] = ObjectShape(
    fields={
        "title": check_text,
        "eyebrow": check_text,
        "lede": check_text,
        "sections": check_summary_sections,
    },
    required=frozenset({"title", "sections"}),
)


def format_tick(value: float) -> str:
    """Return an axis tick label, in thousands when the value is large."""

    return f"{value / 1000:g}k" if value >= 1000 else f"{value:g}"


def nice_maximum(value: float) -> float:
    """Return the smallest round axis maximum at or above a value."""

    magnitude = 10 ** (len(str(int(value))) - 1)

    return next(step * magnitude for step in NICE_STEPS if step * magnitude >= value)


def bar_change(row: BarRow) -> str:
    """Return a row's change as a signed percentage, or new when it grows from zero."""

    if row["before"]:
        return f"{round((row['after'] - row['before']) / row['before'] * 100):+d}%"

    return "new" if row["after"] else ""


def render_bars(rows: list[BarRow], before_label: str, after_label: str) -> str:
    """Return a paired before-and-after bar chart drawn to one scale, with each row's change."""

    maximum = nice_maximum(max(max(row["before"], row["after"]) for row in rows) or 1)
    plot_width = CHART_WIDTH - LABEL_WIDTH - VALUE_WIDTH
    height = CHART_TOP + len(rows) * ROW_HEIGHT + 6
    parts: list[str] = []

    for tick in range(TICK_COUNT + 1):
        value = maximum * tick / TICK_COUNT
        x = LABEL_WIDTH + plot_width * tick / TICK_COUNT

        parts.extend(
            (
                f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{CHART_TOP - 6}" y2="{height - 4}" style="stroke:var(--border, #dde1e8)"/>',
                f'<text x="{x:.1f}" y="12" text-anchor="middle" style="fill:var(--muted-foreground, #5b6577)">{format_tick(value)}</text>',
            )
        )

    for index, row in enumerate(rows):
        y = CHART_TOP + index * ROW_HEIGHT
        before_width = plot_width * row["before"] / maximum
        after_width = plot_width * row["after"] / maximum

        parts.extend(
            (
                f'<text x="0" y="{y + BAR_HEIGHT + 3}" style="font-family:var(--font-sans, system-ui, sans-serif);font-size:13px">{escape(row["label"])}</text>',
                f'<rect x="{LABEL_WIDTH}" y="{y}" width="{before_width:.1f}" height="{BAR_HEIGHT}" rx="2" style="fill:var(--chart-3, #b9a58a)"/>',
                f'<rect x="{LABEL_WIDTH}" y="{y + BAR_HEIGHT + 2}" width="{after_width:.1f}" height="{BAR_HEIGHT}" rx="2" style="fill:var(--chart-1, #2f5bd3)"/>',
                f'<text x="{LABEL_WIDTH + max(before_width, after_width) + 8:.1f}" y="{y + BAR_HEIGHT + 3}" style="fill:var(--muted-foreground, #5b6577)">{bar_change(row)}</text>',
            )
        )

    legend = (
        f'<div class="legend"><span><i style="background:var(--chart-3, #b9a58a)"></i>{escape(before_label)}</span>'
        f'<span><i style="background:var(--chart-1, #2f5bd3)"></i>{escape(after_label)}</span></div>'
    )

    chart = (
        f'<div class="scroll"><svg viewBox="0 0 {CHART_WIDTH} {height}" width="{CHART_WIDTH}" '
        f'style="max-width:100%;height:auto" role="img">{"".join(parts)}</svg></div>'
    )

    return legend + chart


def render_flows(columns: list[FlowColumn]) -> str:
    """Return flows side by side, removed steps struck through and conditional ones dashed."""

    panels: list[str] = []

    for column in columns:
        steps = "".join(
            f'<li class="{escape(step.get("state", StepState.KEPT))}">{escape(step["text"])}'
            + (f"<small>{escape(step['note'])}</small>" if "note" in step else "")
            + "</li>"
            for step in column["steps"]
        )

        panels.append(
            f'<div class="panel"><span class="eyebrow">{escape(column["label"])}</span><ol class="flow">{steps}</ol></div>'
        )

    return f'<div class="flows">{"".join(panels)}</div>'


def render_cell(cell: str | SummaryPill) -> str:
    """Return one table cell's content."""

    if isinstance(cell, str):
        return escape(cell)

    return f'<span class="pill {escape(cell["tone"])}">{escape(cell["pill"])}</span>{escape(cell.get("text", ""))}'


def render_note(note: str | None) -> str:
    """Return a muted note under a panel, or nothing."""

    return f'<p class="muted">{escape(note)}</p>' if note else ""


def render_section_body(section: SummarySection) -> str:
    """Return the body of one section, chosen by its type."""

    match SummarySectionType(section["type"]):
        case SummarySectionType.STATS:
            stats = cast(StatsSection, section)["stats"]

            return '<div class="stats">' + "".join(
                f'<div class="tile"><span class="value">{escape(stat["value"])}</span>'
                f'<span class="label">{escape(stat["label"])}</span>'
                + (f'<span class="detail">{escape(stat["detail"])}</span>' if "detail" in stat else "")
                + "</div>"
                for stat in stats
            ) + "</div>"
        case SummarySectionType.BARS:
            bars = cast(BarsSection, section)
            chart = render_bars(bars["rows"], bars.get("before_label", "Before"), bars.get("after_label", "After"))

            return f'<div class="panel">{chart}{render_note(bars.get("note"))}</div>'
        case SummarySectionType.FLOWS:
            return render_flows(cast(FlowsSection, section)["columns"])
        case SummarySectionType.TABLE:
            table = cast(TableSection, section)
            head = "".join(f"<th>{escape(column)}</th>" for column in table["columns"])
            rows = "".join(
                "<tr>" + "".join(f"<td>{render_cell(cell)}</td>" for cell in row) + "</tr>" for row in table["rows"]
            )

            return (
                f'<div class="panel"><div class="scroll"><table><thead><tr>{head}</tr></thead>'
                f"<tbody>{rows}</tbody></table></div>{render_note(table.get('note'))}</div>"
            )
        case SummarySectionType.LIST:
            items = cast(ListSection, section)["items"]

            return '<ul class="items">' + "".join(
                f"<li><strong>{escape(item['lead'])}</strong> {escape(item['text'])}</li>" for item in items
            ) + "</ul>"


def render_section(section: SummarySection) -> str:
    """Return one section with its title and description."""

    description = f"<p>{escape(section['description'])}</p>" if "description" in section else ""

    return f"<section><h2>{escape(section['title'])}</h2>{description}{render_section_body(section)}</section>"


def render_summary(spec: SummarySpec) -> str:
    """Return the full summary page."""

    header = (
        (f'<div class="eyebrow">{escape(spec["eyebrow"])}</div>' if "eyebrow" in spec else "")
        + f"<h1>{escape(spec['title'])}</h1>"
        + (f'<p class="muted">{escape(spec["lede"])}</p>' if "lede" in spec else "")
    )

    sections = "".join(render_section(section) for section in spec["sections"])

    return (
        f'<!doctype html><html><head><meta charset="utf-8"><title>{escape(spec["title"])}</title>'
        f'<style>{STYLE}{TONE_STYLE}</style></head><body><div class="summary"><header>{header}</header>{sections}</div></body></html>'
    )


def parse_arguments() -> Namespace:
    """Parse the summary spec and output paths."""

    parser = ArgumentParser(description="Render a single-scroll summary page from a JSON spec")

    parser.add_argument("--input", type=Path, required=True, help="summary spec JSON file")
    parser.add_argument("--output", type=Path, required=True, help="HTML file to write")

    return parser.parse_args()


def main() -> None:
    """Render a summary spec to a page."""

    configure_logging()

    arguments = parse_arguments()

    try:
        spec = check_object(loads(arguments.input.read_text(encoding="utf-8")), "spec", SUMMARY_SHAPE)

        arguments.output.write_text(render_summary(cast(SummarySpec, spec)), encoding="utf-8")
    except (OSError, JSONDecodeError, UnicodeError, DashboardSpecError) as error:
        logger.error("render_summary: %s", error)

        raise SystemExit(1) from error

    logger.info("%s", arguments.output.resolve())


if __name__ == "__main__":
    main()
