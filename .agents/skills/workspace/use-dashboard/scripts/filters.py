import re
from collections.abc import Iterator
from datetime import date
from typing import Final

from scripts.checks import (
    DashboardSpecError,
    check_choice,
    check_text,
    entries,
    objects,
)
from scripts.models import FilterKind, JsonObject, JsonValue, SectionType
from scripts.table_cells import is_placeholder

UNFILTERED_LIMIT: Final[int] = 10
MAX_FILTERS: Final[int] = 4
MINOR_WORDS: Final[frozenset[str]] = frozenset(
    {"a", "an", "and", "as", "at", "by", "for", "in", "of", "on", "or", "the", "to"}
)
TREE_LABEL_MAX_LENGTH: Final[int] = 140
TREE_NOTE_MAX_LENGTH: Final[int] = 100
PILL_CELL: Final[re.Pattern[str]] = re.compile(r"`([^`]+)`")
PILL_CELLS: Final[re.Pattern[str]] = re.compile(r"(?:`[^`]+`\s*)+")
LINK_TEXT: Final[re.Pattern[str]] = re.compile(r"\[([^\]]+)\]\([^)]+\)")
NUMBER: Final[re.Pattern[str]] = re.compile(r"[-+]?\d+(?:\.\d+)?")
DATE: Final[re.Pattern[str]] = re.compile(
    r"(\d{4}-\d{2}-\d{2})(?:[T ][0-9:.]+(?:Z|[+-]\d{2}:?\d{2})?)?"
)
OWNER_NAME: Final[re.Pattern[str]] = re.compile(r"[A-Za-z0-9][\w.-]*/[\w.-]*\w")


def cell_value(cell: str) -> str:
    """Return the value a filter reads from a cell: its text without link targets or backticks."""

    return LINK_TEXT.sub(r"\1", cell).replace("`", "").strip()


def is_ranged(value: str) -> bool:
    """Return whether a range filter can place a value, a number or an ISO date."""

    if NUMBER.fullmatch(value):
        return True

    match = DATE.fullmatch(value)

    if not match:
        return False

    try:
        date.fromisoformat(match.group(1))
    except ValueError:
        return False

    return True


def is_title_case(text: str) -> bool:
    """Return whether every word of a label starts with a capital, short joining words apart."""

    words = text.split()

    return bool(words) and all(
        not word[0].isalpha()
        or word[0].isupper()
        or (index > 0 and word in MINOR_WORDS)
        for index, word in enumerate(words)
    )


def casing_styles(text: str) -> set[str]:
    """Return the casing styles a filter option fits: lower, upper, title or sentence case.

    A repository's owner/name is a proper name written as its owner spells it, so it fits every style.
    """

    letters = [character for character in text if character.isalpha()]

    if not letters or OWNER_NAME.fullmatch(text):
        return {"lower", "upper", "title", "sentence"}

    styles: set[str] = set()

    if text == text.lower():
        styles.add("lower")

    if text == text.upper() and len(letters) > 1:
        styles.add("upper")

    if is_title_case(text):
        styles.add("title")

    if letters[0].isupper() and text[1:] == text[1:].lower():
        styles.add("sentence")

    return styles


def check_filters(value: JsonValue, path: str) -> None:
    """Require false, which turns a section's search off, or a few filters, each naming a title-case field once,
    with an optional list of the values its field may hold."""

    if value is False:
        return

    if not isinstance(value, list) or not value:
        raise DashboardSpecError(f"{path} must be false or a list of filters")

    if len(value) > MAX_FILTERS:
        raise DashboardSpecError(
            f"{path} declares {len(value)} filters; keep to {MAX_FILTERS} or fewer, each answering a question the reader asks"
        )

    seen: set[str] = set()

    for index, entry in enumerate(value):
        where = f"{path}[{index}]"

        if (
            not isinstance(entry, dict)
            or "field" not in entry
            or set(entry) - {"field", "kind", "values"}
        ):
            raise DashboardSpecError(
                f"{where} must be an object with a field, an optional kind and optional values"
            )

        check_text(entry["field"], f"{where}.field")

        if not is_title_case(str(entry["field"])):
            raise DashboardSpecError(
                f"{where}.field {entry['field']!r} is the filter's label; write it in title case, such as Repository or Status"
            )

        if "kind" in entry:
            check_choice(entry["kind"], f"{where}.kind", FilterKind)

        if "values" in entry:
            allowed = entry["values"]

            if entry.get("kind") == FilterKind.RANGE:
                raise DashboardSpecError(
                    f"{where}.values lists values, which a range filter does not read"
                )

            if not isinstance(allowed, list) or not allowed:
                raise DashboardSpecError(
                    f"{where}.values must be a list of the values the field may hold"
                )

            for number, item in enumerate(allowed):
                check_text(item, f"{where}.values[{number}]")

            if len(set(map(str, allowed))) != len(allowed):
                raise DashboardSpecError(f"{where}.values repeats a value")

        if entry["field"] in seen:
            raise DashboardSpecError(f"{where}.field repeats {entry['field']}")

        seen.add(str(entry["field"]))


def check_facets(value: JsonValue, path: str) -> None:
    """Require a tree entry's facets: field names, each with the text value a filter reads, or a list of
    them when the entry holds several, such as an item two repositories hold."""

    if not isinstance(value, dict) or not value:
        raise DashboardSpecError(f"{path} must be an object of field names and values")

    for key, entry in value.items():
        check_text(key, f"{path} key")

        if not isinstance(entry, list):
            check_text(entry, f"{path}.{key}")
            continue

        if not entry or len(set(map(str, entry))) != len(entry):
            raise DashboardSpecError(
                f"{path}.{key} must list at least one value, each once"
            )

        for number, item in enumerate(entry):
            check_text(item, f"{path}.{key}[{number}]")


def check_implies(value: JsonValue, path: str) -> None:
    """Require pill labels, each with the field values it implies on the same entry."""

    if not isinstance(value, dict) or not value:
        raise DashboardSpecError(f"{path} must be an object of pill labels")

    for label, implied in value.items():
        if not isinstance(implied, dict) or not implied:
            raise DashboardSpecError(
                f"{path}.{label} must be an object of field names and the values {label} implies"
            )

        for field, entry in implied.items():
            check_text(entry, f"{path}.{label}.{field}")


def sections(value: JsonValue, path: str) -> Iterator[tuple[JsonObject, str]]:
    """Yield every table and tree section in a value, nested ones too, with its spec path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from sections(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if (
            value.get("type") == SectionType.TABLE
            and "rows" in value
            or value.get("type") == SectionType.TREE
        ):
            yield value, path

        for key, entry in value.items():
            yield from sections(entry, f"{path}.{key}")


def tree_nodes(nodes: JsonValue, path: str) -> Iterator[tuple[JsonObject, str]]:
    """Yield every entry of a tree, children too, with its spec path."""

    for index, node in enumerate(objects(nodes)):
        yield node, f"{path}[{index}]"
        yield from tree_nodes(node.get("children", []), f"{path}[{index}].children")


def field_values(section: JsonObject, path: str) -> dict[str, list[tuple[str, str]]]:
    """Return each field of a section's entries with the cells it holds, each paired with the path citing it."""

    if section["type"] == SectionType.TREE:
        fields: dict[str, list[tuple[str, str]]] = {}

        for node, where in tree_nodes(section["items"], f"{path}.items"):
            for key, value in dict(node.get("facets") or {}).items():
                for item in value if isinstance(value, list) else [value]:
                    fields.setdefault(key, []).append(
                        (str(item), f"{where}.facets.{key}")
                    )

        return fields

    columns = [str(column) for column in entries(section["columns"])]
    rows = [[str(cell) for cell in entries(row)] for row in entries(section["rows"])]

    return {
        title: [
            (row[index], f"{path}.rows[{number}]") for number, row in enumerate(rows)
        ]
        for index, title in enumerate(columns)
    }


def pill_labels(cell: str, labels: set[str]) -> list[str] | None:
    """Return the pill labels a cell holds when it holds only pills, or None when it holds anything else."""

    if not PILL_CELLS.fullmatch(cell.strip()):
        return None

    found = PILL_CELL.findall(cell)

    return found if all(label in labels for label in found) else None


def pill_label(cell: str, labels: set[str]) -> str | None:
    """Return the pill label a cell holds on its own, or None when it holds anything else."""

    found = pill_labels(cell, labels)

    return found[0] if found and len(found) == 1 else None


def pill_fields(
    fields: dict[str, list[tuple[str, str]]], labels: set[str]
) -> dict[str, list[list[str]]]:
    """Return the fields whose every filled cell holds only pills, each with every filled cell's labels."""

    pills: dict[str, list[list[str]]] = {}

    for field, cells in fields.items():
        filled = [cell for cell, _ in cells if not is_placeholder(cell)]
        found = [pill_labels(cell, labels) for cell in filled]

        if filled and all(found):
            pills[field] = [labels_in for labels_in in found if labels_in]

    return pills


def entry_count(section: JsonObject) -> int:
    """Return how many entries a table or tree shows, a tree's children included."""

    if section["type"] == SectionType.TREE:
        return sum(1 for _ in tree_nodes(section["items"], ""))

    return len(entries(section["rows"]))


def filter_problems(section: JsonObject, path: str, labels: set[str]) -> Iterator[str]:
    """Yield each declared filter that names no field or cannot place a value, and a long section without filters."""

    fields = field_values(section, path)
    declared = section.get("filters")
    filters = (
        [entry for entry in entries(declared) if isinstance(entry, dict)]
        if isinstance(declared, list)
        else []
    )

    for index, entry in enumerate(filters):
        field = str(entry["field"])
        where = f"{path}.filters[{index}]"

        if field not in fields:
            yield f"{where}.field names {field}, which no {'entry facet' if section['type'] == SectionType.TREE else 'column'} holds"
            continue

        if entry.get("kind") == FilterKind.RANGE:
            for cell, cited in fields[field]:
                if not is_placeholder(cell) and not is_ranged(cell_value(cell)):
                    yield f"{cited} holds {cell!r} in {field}, which a range filter cannot place; write a number or an ISO date"
                    break

            continue

        if "values" in entry:
            allowed = {str(item) for item in entries(entry["values"])}
            stray = next(
                (
                    (cited, value)
                    for cell, cited in fields[field]
                    if not is_placeholder(cell)
                    for value in (pill_labels(cell, labels) or [cell_value(cell)])
                    if value not in allowed
                ),
                None,
            )

            if stray is not None:
                yield (
                    f"{stray[0]} holds {stray[1]!r} in {field}, which is not one of {where}.values "
                    f"({', '.join(sorted(allowed))}); a filter's options are values of the field it names"
                )
                continue

        values = {
            value
            for cell, _ in fields[field]
            if not is_placeholder(cell)
            for value in (pill_labels(cell, labels) or [cell_value(cell)])
        }

        if len(values) < 2:
            only = f" `{min(values)}`" if values else ""
            yield (
                f"{where} filters {field}, which holds one value{only} on every entry; a one-value filter selects "
                "nothing, so drop it, and drop the field too when it adds nothing"
            )
            continue

        if not set.intersection(*(casing_styles(value) for value in values)):
            yield (
                f"{where} offers options in mixed casing ({', '.join(sorted(values)[:6])}); "
                "write every option of one filter in one casing"
            )

    if entry_count(section) > UNFILTERED_LIMIT and not filters:
        yield (
            f"{path} shows {entry_count(section)} entries with no filter; declare filters on the fields a reader would "
            "slice it by, such as status, owner, repo or date, adding them as columns or facets when the entries lack them"
        )


def pointless_pills(
    section: JsonObject, path: str, labels: set[str], implies: JsonObject
) -> Iterator[str]:
    """Yield each pill field that holds one value on every entry, and each pill another pill on its entry implies."""

    fields = field_values(section, path)
    pills = pill_fields(fields, labels)

    for field, found in pills.items():
        shared = set.intersection(*(set(cell) for cell in found))

        if len(found) > 1 and len(found) == len(fields[field]) and shared:
            yield (
                f"{path} shows `{min(shared)}` in {field} on every entry; drop it and say it once in the section"
            )

    if section["type"] != SectionType.TABLE:
        return

    rules = implies | dict(section.get("implies") or {})
    columns = list(fields)

    for number, row in enumerate(entries(section["rows"])):
        cells = [str(cell) for cell in entries(row)]

        for cell in cells:
            label = pill_label(cell, labels)

            for field, value in dict(rules.get(label, {}) if label else {}).items():
                if (
                    field in columns
                    and cell_value(cells[columns.index(field)]) == value
                ):
                    yield (
                        f"{path}.rows[{number}] shows `{value}` in {field}, which `{label}` on the same row implies; "
                        "leave the cell empty, or drop the field when every row is implied"
                    )


def constant_badges(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each changes section or tab set whose entries all carry the same badge, nested ones too."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from constant_badges(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        kind = value.get("type")

        if kind in (SectionType.CHANGES, SectionType.TABS):
            field = "items" if kind == SectionType.CHANGES else "tabs"
            items = objects(value.get(field))
            badges = {
                str(dict(item["badge"]).get("label"))
                for item in items
                if isinstance(item.get("badge"), dict)
            }

            if (
                len(items) > 1
                and len(badges) == 1
                and all("badge" in item for item in items)
            ):
                yield (
                    f"{path} shows `{badges.pop()}` as the badge of every "
                    f"{'item' if field == 'items' else 'tab'}; drop it and say it once in the section title"
                )

        for key, entry in value.items():
            yield from constant_badges(entry, f"{path}.{key}")


def change_states(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each changes item that states its change other than by exactly one of `change` or `pill`, nested ones too."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from change_states(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if value.get("type") == SectionType.CHANGES:
            for index, item in enumerate(objects(value.get("items"))):
                if ("change" in item) == ("pill" in item):
                    yield (
                        f"{path}.items[{index}] ({item.get('name')}) must state its change by exactly one of "
                        "`change` or `pill`"
                    )

        for key, entry in value.items():
            yield from change_states(entry, f"{path}.{key}")


def subject_badges(value: JsonValue, path: str, subject: str = "") -> Iterator[str]:
    """Yield each diagram node badge that names a subject rather than a state: one repeated on several nodes of one diagram, or one repeating the title of the tab the diagram sits in."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from subject_badges(entry, f"{path}[{index}]", subject)
    elif isinstance(value, dict):
        if value.get("type") == SectionType.DIAGRAM:
            labels = [
                str(dict(node["badge"]).get("label"))
                for node in objects(value.get("nodes"))
                if isinstance(node.get("badge"), dict)
            ]

            for label in sorted(
                {
                    label
                    for label in labels
                    if labels.count(label) > 1 or label == subject
                }
            ):
                yield (
                    f"{path} shows `{label}` as a badge on "
                    f"{'the node of a tab with that title' if label == subject else f'{labels.count(label)} nodes'}; "
                    "a node badge states what differs node to node, so draw one diagram per subject and name it in the title or tab"
                )

        for key, entry in value.items():
            inner = (
                str(value.get("title", ""))
                if key == "sections" and "sections" in value
                else subject
            )
            yield from subject_badges(entry, f"{path}.{key}", inner)


def long_tree_labels(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each tree node whose label is longer than a tree row should hold, naming its label path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from long_tree_labels(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if value.get("type") == SectionType.TREE:
            yield from long_node_labels(value.get("items"), f"{path}.items", [])

        for key, entry in value.items():
            yield from long_tree_labels(entry, f"{path}.{key}")


def long_node_labels(value: JsonValue, path: str, trail: list[str]) -> Iterator[str]:
    """Yield each node in one tree level, and below it, whose label exceeds the cap."""

    for index, node in enumerate(objects(value)):
        label = str(node.get("label", ""))
        where = f"{path}[{index}]"
        names = [*trail, label if len(label) <= 40 else f"{label[:40]}…"]

        if len(label) > TREE_LABEL_MAX_LENGTH:
            yield (
                f"{where}.label ({' > '.join(names)}) is {len(label)} characters; "
                f"keep tree labels to {TREE_LABEL_MAX_LENGTH} or fewer and move the rest into `detail` or children"
            )

        if len(note := str(node.get("note") or "")) > TREE_NOTE_MAX_LENGTH:
            yield (
                f"{where}.note ({' > '.join(names)}) is {len(note)} characters; "
                f"keep tree notes to {TREE_NOTE_MAX_LENGTH} or fewer and move the rest into `detail`"
            )

        yield from long_node_labels(node.get("children"), f"{where}.children", names)


def check_section_filters(dashboard: JsonObject, path: str) -> None:
    """Require every table and tree to offer filters once it is long, and to show no pill that adds nothing."""

    labels = {str(pill["label"]) for pill in objects(dashboard.get("pills", []))}
    implies = dict(dashboard.get("implies") or {})

    for section, where in sections(dashboard, path):
        for problem in [
            *filter_problems(section, where, labels),
            *pointless_pills(section, where, labels, implies),
        ]:
            raise DashboardSpecError(problem)

    for problem in [
        *constant_badges(dashboard, path),
        *change_states(dashboard, path),
        *subject_badges(dashboard, path),
        *long_tree_labels(dashboard, path),
    ]:
        raise DashboardSpecError(problem)
