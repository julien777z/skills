import re
from collections.abc import Iterator
from typing import Final

from scripts.checks import DashboardSpecError, entries
from scripts.file_mentions import linked_spans
from scripts.models import JsonObject, JsonValue, SectionType
from scripts.text_scan import entry_texts, reference_scopes

PLACEHOLDERS: Final[frozenset[str]] = frozenset(
    {"—", "–", "-", "n/a", "none", "(none)", "empty", "nil", "null", "tbd"}
)
MARKDOWN_LINK: Final[re.Pattern[str]] = re.compile(r"\[[^\]]+\]\([^)]+\)|https?://\S+")
EXTENSION: Final[re.Pattern[str]] = re.compile(r"\.[A-Za-z]{1,5}$")
PILL_CELL: Final[re.Pattern[str]] = re.compile(r"`[^`]+`")
WHOLE_LINK: Final[re.Pattern[str]] = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")


def bare(cell: str) -> str:
    """Return a cell's text without the backticks of inline code."""

    return cell.strip().strip("`")


def is_placeholder(cell: str) -> bool:
    """Return whether a cell stands for an empty value rather than holding one."""

    return not cell.strip().startswith("`") and cell.strip().lower() in PLACEHOLDERS


def is_linked(cell: str, known: set[str]) -> bool:
    """Return whether the page renders the whole cell as one link."""

    text = cell.strip()

    if MARKDOWN_LINK.fullmatch(text):
        return True

    return any(
        end - start == len(bare(text)) for start, end in linked_spans(bare(text), known)
    )


def is_name_column(cells: list[str]) -> bool:
    """Return whether a column names items, each cell one token such as a skill name or a path, not prose or a pill."""

    values = [cell for cell in cells if not is_placeholder(cell)]

    return (
        bool(values)
        and all(
            not PILL_CELL.fullmatch(cell.strip())
            or "/" in cell
            or EXTENSION.search(bare(cell))
            for cell in values
        )
        and all(" " not in bare(cell) for cell in values)
    )


def tables(value: JsonValue, path: str) -> Iterator[tuple[JsonObject, str]]:
    """Yield every table section in a value, nested ones too, with its spec path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from tables(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if value.get("type") == SectionType.TABLE and "rows" in value:
            yield value, path

        for key, entry in value.items():
            yield from tables(entry, f"{path}.{key}")


def column_problems(table: JsonObject, path: str, known: set[str]) -> Iterator[str]:
    """Yield each way a table's columns mix links, name formats or placeholders."""

    columns = [str(column) for column in entries(table["columns"])]
    rows = [[str(cell) for cell in entries(row)] for row in entries(table["rows"])]

    for index, title in enumerate(columns):
        cells = [row[index] for row in rows]

        if not is_name_column(cells):
            continue

        named = [
            (number, cell)
            for number, cell in enumerate(cells)
            if not is_placeholder(cell)
        ]
        linked = [number for number, cell in named if is_linked(cell, known)]

        if linked and len(linked) != len(named):
            plain = next(number for number, _ in named if number not in linked)
            yield (
                f"{path}.rows[{plain}] leaves column {title} plain while rows[{linked[0]}] links it; "
                "link every name in a column or none"
            )

        suffixed = [number for number, cell in named if EXTENSION.search(bare(cell))]

        if suffixed and len(suffixed) != len(named):
            other = next(number for number, _ in named if number not in suffixed)
            yield (
                f"{path}.rows[{suffixed[0]}] writes column {title} with a file extension and rows[{other}] without; "
                "use one name format per column, such as the bare item name"
            )


def trees(value: JsonValue, path: str) -> Iterator[tuple[JsonObject, str]]:
    """Yield every tree section in a value, nested ones too, with its spec path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from trees(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if value.get("type") == SectionType.TREE:
            yield value, path

        for key, entry in value.items():
            yield from trees(entry, f"{path}.{key}")


def label_linked(node: JsonObject, known: set[str]) -> bool:
    """Return whether a tree entry's label renders as a link."""

    return "url" in node or is_linked(str(node["label"]), known)


def level_problems(nodes: JsonValue, path: str, known: set[str]) -> Iterator[str]:
    """Yield each tree level mixing linked and plain labels, and each linked label styled as code, children too."""

    level = [
        (f"{path}[{index}]", node)
        for index, node in enumerate(entries(nodes))
        if isinstance(node, dict) and "details" not in node
    ]
    linked = [(where, node) for where, node in level if label_linked(node, known)]

    for where, node in linked:
        if PILL_CELL.fullmatch(str(node["label"]).strip()):
            yield (
                f"{where}.label is inline code; write it without backticks and link it with url, "
                "so it shows as an ordinary link"
            )

    if linked and len(linked) != len(level):
        plain = next(where for where, node in level if not label_linked(node, known))
        yield (
            f"{plain} leaves its label plain while its sibling {linked[0][0]} links it; "
            "give every label on a tree level a url, or none"
        )

    for index, node in enumerate(entries(nodes)):
        if isinstance(node, dict) and "children" in node:
            yield from level_problems(
                node["children"], f"{path}[{index}].children", known
            )


def linked_names(value: JsonValue, path: str) -> Iterator[tuple[str, str, str]]:
    """Yield each linked tree label and whole-link table cell as its name, url and spec path."""

    for tree, tree_path in trees(value, path):
        yield from node_names(tree["items"], f"{tree_path}.items")

    for table, table_path in tables(value, path):
        for number, row in enumerate(entries(table["rows"])):
            for cell in entries(row):
                if found := WHOLE_LINK.fullmatch(str(cell).strip()):
                    yield found[1], found[2], f"{table_path}.rows[{number}]"


def node_names(nodes: JsonValue, path: str) -> Iterator[tuple[str, str, str]]:
    """Yield each linked label on a tree level and below it as its name, url and spec path."""

    for index, node in enumerate(entries(nodes)):
        if not isinstance(node, dict):
            continue

        label = str(node.get("label", "")).strip()

        if "url" in node:
            yield label, str(node["url"]), f"{path}[{index}]"
        elif found := WHOLE_LINK.fullmatch(label):
            yield found[1], found[2], f"{path}[{index}]"

        if "children" in node:
            yield from node_names(node["children"], f"{path}[{index}].children")


def name_problems(dashboard: JsonObject, path: str) -> Iterator[str]:
    """Yield each item a page names two ways, and each name that reads as the folder of another."""

    seen: dict[str, tuple[str, str]] = {}
    names: dict[str, str] = {}

    for name, url, where in linked_names(dashboard, path):
        names.setdefault(name, where)
        first = seen.setdefault(url, (name, where))

        if (
            first[0] != name
            and EXTENSION.search(url.split("?")[0].split("#")[0])
            and not (first[0].endswith("/" + name) or name.endswith("/" + first[0]))
        ):
            yield (
                f"{where} names {url} '{name}' while {first[1]} names it '{first[0]}'; "
                "give one item one name everywhere on the page"
            )

    for name, where in names.items():
        if EXTENSION.search(name) or " " in name:
            continue

        if child := next(
            (other for other in names if other.startswith(name + "/")), None
        ):
            yield (
                f"{where} names '{name}', which reads as the folder of '{child}' at {names[child]}; "
                "write a file's name with its extension"
            )


def check_table_cells(dashboard: JsonObject, path: str) -> None:
    """Require each table column and tree level to link all its names or none, in one name format, and one empty placeholder."""

    for problem in name_problems(dashboard, path):
        raise DashboardSpecError(problem)

    placeholders: dict[str, str] = {}

    for scope in reference_scopes(dashboard, path):
        known = scope["known"] | entry_texts(dashboard.get("references"))

        for table, table_path in tables(scope["value"], scope["path"]):
            for problem in column_problems(table, table_path, known):
                raise DashboardSpecError(problem)

            for number, row in enumerate(entries(table["rows"])):
                for cell in entries(row):
                    if is_placeholder(str(cell)):
                        placeholders.setdefault(
                            str(cell).strip(), f"{table_path}.rows[{number}]"
                        )

        for tree, tree_path in trees(scope["value"], scope["path"]):
            for problem in level_problems(tree["items"], f"{tree_path}.items", known):
                raise DashboardSpecError(problem)

    if len(placeholders) > 1:
        raise DashboardSpecError(
            "empty cells use more than one placeholder: "
            + ", ".join(
                f'"{value}" at {where}' for value, where in placeholders.items()
            )
            + "; use one everywhere"
        )
