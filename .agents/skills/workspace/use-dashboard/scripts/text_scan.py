import re
from collections.abc import Iterator
from typing import Final

from scripts.checks import objects
from scripts.models import (
    DisplayedText,
    JsonObject,
    JsonValue,
    ReferenceScope,
    SectionType,
    TextScan,
)

TEXT_SCAN: Final[TextScan] = TextScan(
    unscanned_fields=frozenset(
        {
            "url",
            "id",
            "from",
            "to",
            "lines",
            "references",
            "links",
            "src",
            "alt",
            "start",
            "end",
        }
    ),
    linked_text_fields=frozenset({"title", "label", "text"}),
    diagram_parts=frozenset({"nodes", "edges"}),
    markdown_link=re.compile(r"!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\(https?://[^)]*\)"),
    web_url=re.compile(r"https?://\S+"),
    titled_containers=frozenset({"sections", "pages"}),
    badge_fields=frozenset({"badge", "status"}),
)


def displayed_texts(
    value: JsonValue,
    path: str,
    data_fields: frozenset[str] = frozenset(),
    badged: bool = True,
    sources: bool = True,
    linked: bool = True,
    section: str | None = None,
) -> Iterator[DisplayedText]:
    """Yield each text field a reader sees as plain text, skipping data fields, diff lines and text that is a link."""

    if isinstance(value, str):
        yield DisplayedText(path=path, text=value, badged=badged, linked=linked)
    elif isinstance(value, list):
        for index, entry in enumerate(value):
            yield from displayed_texts(
                entry, f"{path}[{index}]", data_fields, badged, sources, linked, section
            )
    elif isinstance(value, dict):
        kind = value["type"] if isinstance(value.get("type"), str) else section
        markdown = value.get("type") == SectionType.MARKDOWN
        as_written = not sources and markdown and value.get("source") is True
        controls = control_fields(value, kind)

        for key, entry in value.items():
            if as_written and key in ("text", "folds"):
                continue

            if key == "text" and markdown and isinstance(entry, str):
                yield DisplayedText(
                    path=f"{path}.{key}",
                    text=TEXT_SCAN["markdown_link"].sub("", entry),
                    badged=badged,
                    linked=linked,
                )
            elif key == "folds" and markdown:
                for index, fold in enumerate(objects(entry)):
                    title, text = fold["title"], fold["text"]

                    if isinstance(title, str) and isinstance(text, str):
                        yield DisplayedText(
                            path=f"{path}.folds[{index}].title",
                            text=title,
                            badged=False,
                            linked=False,
                        )
                        yield DisplayedText(
                            path=f"{path}.folds[{index}].text",
                            text=TEXT_SCAN["markdown_link"].sub("", text),
                            badged=badged,
                            linked=linked,
                        )
            elif key not in TEXT_SCAN["unscanned_fields"] | data_fields and not (
                key in TEXT_SCAN["linked_text_fields"] and is_web_url(value.get("url"))
            ):
                diagram_part = (
                    key in TEXT_SCAN["diagram_parts"]
                    and value.get("type") == SectionType.DIAGRAM
                )
                control = key in controls

                yield from displayed_texts(
                    entry,
                    f"{path}.{key}",
                    data_fields,
                    badged and not diagram_part and not control,
                    sources,
                    linked and not control,
                    kind,
                )


def control_fields(value: JsonObject, section: str | None) -> frozenset[str]:
    """Return the keys of value whose text renders as a control, which shows it without references or badges."""

    titled = (
        "type" not in value
        and "updated_at" not in value
        and "pull_request" not in value
        and not TEXT_SCAN["titled_containers"].isdisjoint(value)
    )
    collapsible = "type" in value
    headline = (
        section == SectionType.OUTLINE and "detail" in value and "items" not in value
    )
    link_meta = section == SectionType.LINKS and "label" in value

    return frozenset(
        {
            *(["title"] if titled or collapsible or headline else []),
            *(["label", "detail", "status"] if link_meta else []),
            *TEXT_SCAN["badge_fields"],
        }
    )


def is_web_url(value: JsonValue) -> bool:
    """Return whether value is an http or https URL, the only kind the page renders as a link."""

    return isinstance(value, str) and TEXT_SCAN["web_url"].fullmatch(value) is not None


def entry_texts(value: JsonValue) -> set[str]:
    """Return the texts of a validated list of linked entries."""

    return {
        text
        for entry in objects(value)
        if isinstance(text := entry["text"], str) and is_web_url(entry.get("url"))
    }


def reference_scopes(dashboard: JsonObject, path: str) -> Iterator[ReferenceScope]:
    """Yield each sidebar subject, the rest of the dashboard and the sidebar's own text with the references that link it."""

    known = entry_texts(dashboard.get("references"))
    sidebar = dashboard.get("sidebar")
    sidebar_fields = sidebar if isinstance(sidebar, dict) else {}

    for index, subject in enumerate(objects(sidebar_fields.get("items"))):
        yield ReferenceScope(
            value=subject,
            path=f"{path}.sidebar.items[{index}]",
            known=known | entry_texts(subject.get("references")),
        )

    yield ReferenceScope(
        value={key: entry for key, entry in dashboard.items() if key != "sidebar"},
        path=path,
        known=known,
    )
    yield ReferenceScope(
        value={key: entry for key, entry in sidebar_fields.items() if key != "items"},
        path=f"{path}.sidebar",
        known=known,
    )
