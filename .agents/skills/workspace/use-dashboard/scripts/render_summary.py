import argparse
import json
import logging
from collections.abc import Callable
from functools import partial
from html import escape
from pathlib import Path
from typing import Final, cast

from models import (
    BarRow,
    Field,
    FlowColumn,
    ObjectShape,
    Pill,
    StepState,
    SummarySection,
    SummarySectionType,
    SummarySpec,
    Tone,
)
from render import (
    AMOUNT,
    TEXT,
    TEXTS,
    TONE,
    DashboardSpecError,
    check_choice,
    check_list,
    check_object,
    check_objects,
)

logger = logging.getLogger(__name__)

CHART_WIDTH: Final[int] = 680
LABEL_WIDTH: Final[int] = 96
VALUE_WIDTH: Final[int] = 60
ROW_HEIGHT: Final[int] = 32
BAR_HEIGHT: Final[int] = 10
CHART_TOP: Final[int] = 22
TICK_COUNT: Final[int] = 4
STYLE: Final[str] = """
.summary { display: grid; gap: 34px; font-family: var(--font-sans, system-ui, sans-serif); color: var(--foreground, #1b2230); }
.summary h1, .summary h2, .summary h3 { text-wrap: balance; margin: 0; line-height: 1.2; }
.summary h1 { font-size: 1.7rem; font-weight: 700; }
.summary h2 { font-size: 1.25rem; font-weight: 650; }
.summary p { margin: 0; max-width: 68ch; }
.summary section, .summary header { display: grid; gap: 12px; }
.summary .muted { color: var(--muted-foreground, #5b6577); }
.summary .eyebrow { font-family: var(--font-mono, ui-monospace, monospace); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted-foreground, #5b6577); }
.summary .mono { font-family: var(--font-mono, ui-monospace, monospace); font-variant-numeric: tabular-nums; }
.summary .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.summary .tile, .summary .panel { background: var(--card, #fff); border: 1px solid var(--border, #dde1e8); border-radius: var(--radius, 8px); min-width: 0; }
.summary .tile { padding: 12px 14px; display: grid; gap: 2px; }
.summary .tile .value { font-family: var(--font-mono, ui-monospace, monospace); font-size: 1.5rem; color: var(--foreground, #1b2230); }
.summary .tile .label { font-size: .85rem; color: var(--muted-foreground, #5b6577); }
.summary .tile .detail { font-family: var(--font-mono, ui-monospace, monospace); font-size: .74rem; color: var(--muted-foreground, #5b6577); }
.summary .panel { padding: 16px; display: grid; gap: 10px; align-content: start; }
.summary .scroll { overflow-x: auto; }
.summary table { border-collapse: collapse; width: 100%; font-size: .86rem; }
.summary th, .summary td { text-align: left; padding: 7px 9px; border-bottom: 1px solid var(--border, #dde1e8); vertical-align: top; }
.summary th { font-weight: 600; color: var(--muted-foreground, #5b6577); font-size: .76rem; }
.summary .pill { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-mono, ui-monospace, monospace); font-size: .72rem; padding: 0 7px; margin-right: 6px; border-radius: 999px; border: 1px solid var(--tone); color: var(--foreground, #1b2230); white-space: nowrap; }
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

TONE_COLORS: Final[dict[Tone, str]] = {
    Tone.GOOD: "var(--success, #1f7a4d)",
    Tone.WARNING: "var(--warning, #a5620c)",
    Tone.CRITICAL: "var(--destructive, #b3342b)",
    Tone.ACCENT: "var(--info, #3767c4)",
    Tone.NEXT: "var(--next, #7a3fc4)",
}

SECTION_CONTENT_FIELDS: Final[frozenset[str]] = frozenset({"stats", "rows", "columns", "items"})
TONE_STYLE: Final[str] = "".join(f".summary .pill.{tone} {{ --tone: {color}; }}\n" for tone, color in TONE_COLORS.items())


def check_summary_cells(value: object, path: str) -> None:
    """Require table rows whose cells are text or pills."""

    for row_index, row in enumerate(check_list(value, path)):
        for cell_index, cell in enumerate(check_list(row, f"{path}[{row_index}]")):
            if not isinstance(cell, str):
                check_object(cell, f"{path}[{row_index}][{cell_index}]", PILL_SHAPE)


def check_summary_table(table: dict[str, object], path: str) -> None:
    """Require every table row to hold one cell per column."""

    width = len(cast(list[str], table["columns"]))

    for index, row in enumerate(cast(list[list[object]], table["rows"])):
        if len(row) != width:
            raise DashboardSpecError(f"{path}.rows[{index}] must hold {width} cells, one per column")


def objects_field(shape: ObjectShape) -> Field:
    """Return a field holding a list of objects of one shape."""

    return Field(check=partial(check_objects, shape=shape), typescript=f"{shape['name']}[]", shape=shape)


def summary_section_shape(
    section_type: SummarySectionType,
    fields: dict[str, Field],
    relations: Callable[[dict[str, object], str], None] | None = None,
) -> ObjectShape:
    """Return the shape of a summary section type, whose content fields other than `note` and labels are required."""

    section_fields: dict[str, Field] = {"type": TEXT, "heading": TEXT, "text": TEXT} | fields
    required = frozenset({"type", "heading"}) | frozenset(name for name in fields if name in SECTION_CONTENT_FIELDS)
    name = f"{section_type.value.capitalize()}SummarySection"

    if relations is None:
        return ObjectShape(name=name, fields=section_fields, required=required)

    return ObjectShape(name=name, fields=section_fields, required=required, relations=relations)


STAT_SHAPE: Final[ObjectShape] = ObjectShape(
    name="Stat", fields={"value": TEXT, "label": TEXT, "detail": TEXT}, required=frozenset({"value", "label"})
)

BAR_ROW_SHAPE: Final[ObjectShape] = ObjectShape(
    name="BarRow", fields={"label": TEXT, "before": AMOUNT, "after": AMOUNT}, required=frozenset({"label", "before", "after"})
)

FLOW_STEP_SHAPE: Final[ObjectShape] = ObjectShape(
    name="FlowStep",
    fields={
        "text": TEXT,
        "note": TEXT,
        "state": Field(check=partial(check_choice, choices=StepState), typescript=StepState.__name__, choices=StepState),
    },
    required=frozenset({"text"}),
)

FLOW_COLUMN_SHAPE: Final[ObjectShape] = ObjectShape(
    name="FlowColumn", fields={"label": TEXT, "steps": objects_field(FLOW_STEP_SHAPE)}, required=frozenset({"label", "steps"})
)

PILL_SHAPE: Final[ObjectShape] = ObjectShape(
    name="Pill", fields={"pill": TEXT, "tone": TONE, "text": TEXT}, required=frozenset({"pill", "tone"})
)

LIST_ITEM_SHAPE: Final[ObjectShape] = ObjectShape(
    name="ListItem", fields={"lead": TEXT, "text": TEXT}, required=frozenset({"lead", "text"})
)

SECTION_SHAPES: Final[dict[SummarySectionType, ObjectShape]] = {
    SummarySectionType.STATS: summary_section_shape(SummarySectionType.STATS, {"stats": objects_field(STAT_SHAPE)}),
    SummarySectionType.BARS: summary_section_shape(
        SummarySectionType.BARS,
        {"rows": objects_field(BAR_ROW_SHAPE), "before_label": TEXT, "after_label": TEXT, "note": TEXT},
    ),
    SummarySectionType.FLOWS: summary_section_shape(SummarySectionType.FLOWS, {"columns": objects_field(FLOW_COLUMN_SHAPE)}),
    SummarySectionType.TABLE: summary_section_shape(
        SummarySectionType.TABLE,
        {"columns": TEXTS, "rows": Field(check=check_summary_cells, typescript="(string | Pill)[][]"), "note": TEXT},
        check_summary_table,
    ),
    SummarySectionType.LIST: summary_section_shape(SummarySectionType.LIST, {"items": objects_field(LIST_ITEM_SHAPE)}),
}


def check_summary_sections(value: object, path: str) -> None:
    """Require a list of summary sections, each of a known type."""

    for index, section in enumerate(check_list(value, path)):
        section_path = f"{path}[{index}]"
        raw_type = section.get("type") if isinstance(section, dict) else None
        section_type = check_choice(raw_type, f"{section_path}.type", SummarySectionType)

        check_object(section, section_path, SECTION_SHAPES[section_type])


SUMMARY_SHAPE: Final[ObjectShape] = ObjectShape(
    name="SummarySpec",
    fields={
        "title": TEXT,
        "eyebrow": TEXT,
        "lede": TEXT,
        "sections": Field(check=check_summary_sections, typescript="SummarySection[]"),
    },
    required=frozenset({"title", "sections"}),
)


def format_count(value: float) -> str:
    """Return a tick label in thousands when the value is large."""

    return f"{value / 1000:g}k" if value >= 1000 else f"{value:g}"


def nice_maximum(value: float) -> float:
    """Return the smallest round axis maximum at or above a value."""

    magnitude = 10 ** (len(str(int(value))) - 1)

    return next(step * magnitude for step in (1, 2, 2.5, 5, 7.5, 10) if step * magnitude >= value)


def render_bars(rows: list[BarRow], before_label: str, after_label: str) -> str:
    """Return a paired before-and-after bar chart drawn to one scale, with each row's change."""

    maximum = nice_maximum(max(max(row["before"], row["after"]) for row in rows))
    plot_width = CHART_WIDTH - LABEL_WIDTH - VALUE_WIDTH
    height = CHART_TOP + len(rows) * ROW_HEIGHT + 6
    parts: list[str] = []

    for tick in range(TICK_COUNT + 1):
        value = maximum * tick / TICK_COUNT
        x = LABEL_WIDTH + plot_width * tick / TICK_COUNT
        parts.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{CHART_TOP - 6}" y2="{height - 4}" style="stroke:var(--border, #dde1e8)"/>')
        parts.append(f'<text x="{x:.1f}" y="12" text-anchor="middle" style="fill:var(--muted-foreground, #5b6577)">{format_count(value)}</text>')

    for index, row in enumerate(rows):
        y = CHART_TOP + index * ROW_HEIGHT
        before_width = plot_width * row["before"] / maximum
        after_width = plot_width * row["after"] / maximum
        change = f'{round((row["after"] - row["before"]) / row["before"] * 100):+d}%' if row["before"] else "new"
        parts.append(f'<text x="0" y="{y + BAR_HEIGHT + 3}" style="font-family:var(--font-sans, system-ui, sans-serif);font-size:13px">{escape(row["label"])}</text>')
        parts.append(f'<rect x="{LABEL_WIDTH}" y="{y}" width="{before_width:.1f}" height="{BAR_HEIGHT}" rx="2" style="fill:var(--chart-3, #b9a58a)"/>')
        parts.append(f'<rect x="{LABEL_WIDTH}" y="{y + BAR_HEIGHT + 2}" width="{after_width:.1f}" height="{BAR_HEIGHT}" rx="2" style="fill:var(--chart-1, #2f5bd3)"/>')
        parts.append(f'<text x="{LABEL_WIDTH + max(before_width, after_width) + 8:.1f}" y="{y + BAR_HEIGHT + 3}" style="fill:var(--muted-foreground, #5b6577)">{change}</text>')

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
    """Return flow columns side by side, with removed steps struck through and conditional ones dashed."""

    panels: list[str] = []

    for column in columns:
        steps = "".join(
            f'<li class="{escape(step.get("state", StepState.KEPT))}">{escape(step["text"])}'
            + (f"<small>{escape(step['note'])}</small>" if "note" in step else "")
            + "</li>"
            for step in column["steps"]
        )

        panels.append(f'<div class="panel"><span class="eyebrow">{escape(column["label"])}</span><ol class="flow">{steps}</ol></div>')

    return f'<div class="flows">{"".join(panels)}</div>'


def render_cell(cell: str | Pill) -> str:
    """Return one table cell's content."""

    if isinstance(cell, str):
        return escape(cell)

    return f'<span class="pill {escape(cell["tone"])}">{escape(cell["pill"])}</span>{escape(cell.get("text", ""))}'


def render_section(section: SummarySection) -> str:
    """Return one section's markup."""

    body = f"<p>{escape(section['text'])}</p>" if "text" in section else ""

    match SummarySectionType(section["type"]):
        case SummarySectionType.STATS:
            body += '<div class="stats">' + "".join(
                f'<div class="tile"><span class="value">{escape(stat["value"])}</span>'
                f'<span class="label">{escape(stat["label"])}</span>'
                + (f'<span class="detail">{escape(stat["detail"])}</span>' if "detail" in stat else "")
                + "</div>"
                for stat in section["stats"]
            ) + "</div>"
        case SummarySectionType.BARS:
            body += '<div class="panel">' + render_bars(section["rows"], section.get("before_label", "Before"), section.get("after_label", "After"))
            body += (f'<p class="muted">{escape(section["note"])}</p>' if "note" in section else "") + "</div>"
        case SummarySectionType.FLOWS:
            body += render_flows(section["columns"])
        case SummarySectionType.TABLE:
            head = "".join(f"<th>{escape(column)}</th>" for column in section["columns"])
            rows = "".join("<tr>" + "".join(f"<td>{render_cell(cell)}</td>" for cell in row) + "</tr>" for row in section["rows"])
            body += f'<div class="panel"><div class="scroll"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
            body += (f'<p class="muted">{escape(section["note"])}</p>' if "note" in section else "") + "</div>"
        case SummarySectionType.LIST:
            body += '<ul class="items">' + "".join(
                f"<li><strong>{escape(item['lead'])}</strong> {escape(item['text'])}</li>" for item in section["items"]
            ) + "</ul>"

    return f"<section><h2>{escape(section['heading'])}</h2>{body}</section>"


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
        f"<style>{STYLE}{TONE_STYLE}</style></head><body><div class=\"summary\"><header>{header}</header>{sections}</div></body></html>"
    )


def main() -> int:
    """Render a summary spec to a page."""

    logging.basicConfig(level=logging.INFO, format="%(message)s")

    parser = argparse.ArgumentParser(description="Render a single-scroll summary page from a JSON spec.")

    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)

    arguments = parser.parse_args()

    try:
        spec = check_object(json.loads(arguments.input.read_text(encoding="utf-8")), "spec", SUMMARY_SHAPE)
    except (OSError, json.JSONDecodeError, UnicodeError, DashboardSpecError) as error:
        logger.error("render_summary: %s", error)

        return 1

    arguments.output.write_text(render_summary(cast(SummarySpec, spec)), encoding="utf-8")

    logger.info("%s", arguments.output.resolve())

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
