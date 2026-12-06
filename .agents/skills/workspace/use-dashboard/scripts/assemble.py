import re
from json import JSONDecodeError, loads
from pathlib import Path
from typing import Final

from scripts.checks import DashboardSpecError, check_choice, check_text
from scripts.models import (
    AssembledSpec,
    JsonObject,
    JsonValue,
    SpecOrigin,
    SpecSources,
    Tone,
)

SOURCES: Final[SpecSources] = SpecSources(
    index="index.json",
    include="$file",
    rows_file="rows_file",
    jsonl_suffix=".jsonl",
)
SPEC_PATH: Final[re.Pattern[str]] = re.compile(r"dashboard(?:\.[A-Za-z_]+|\[\d+\])*")
ROW_DETAILS: Final[str] = "details"


class Assembly:
    """Puts a spec together from its files, remembering the file and row each part came from."""

    def __init__(self, root: Path) -> None:
        self.root = root.resolve()
        self.origins: dict[str, SpecOrigin] = {}
        self.pill_origins: dict[str, str] = {}
        self.added_pills: list[JsonObject] = []
        self.opening: list[Path] = []

    def name(self, file: Path) -> str:
        """Return a file's path as errors cite it, relative to the spec's folder."""

        return file.relative_to(self.root).as_posix()

    def target(self, reference: JsonValue, base: Path, where: str) -> Path:
        """Return the file a reference names, relative to the file that names it and inside the spec's folder."""

        check_text(reference, where)

        file = (base.parent / str(reference)).resolve()

        if not file.is_relative_to(self.root):
            raise DashboardSpecError(f"{where} must name a file inside {self.root}")

        if file in self.opening:
            raise DashboardSpecError(
                f"{where} includes {self.name(file)}, which already includes it"
            )

        if not file.is_file():
            raise DashboardSpecError(
                f"{where} names {self.name(file)}, which does not exist"
            )

        return file

    def load(self, file: Path, path: str) -> JsonValue:
        """Return a JSON file's value with its own includes resolved."""

        self.origins[path] = SpecOrigin(file=self.name(file), row=None)
        self.opening.append(file)

        try:
            value = loads(file.read_text(encoding="utf-8"))
        except JSONDecodeError as error:
            raise DashboardSpecError(
                f"{self.name(file)} is not valid JSON: {error}"
            ) from error

        resolved = self.resolve(value, file, path)

        self.opening.pop()

        return resolved

    def resolve(self, value: JsonValue, file: Path, path: str) -> JsonValue:
        """Return value with every include replaced by its file and every rows-file table expanded."""

        if isinstance(value, list):
            return [
                self.resolve(entry, file, f"{path}[{index}]")
                for index, entry in enumerate(value)
            ]

        if not isinstance(value, dict):
            return value

        if SOURCES["include"] in value:
            if len(value) != 1:
                raise DashboardSpecError(
                    f"{self.cite(file)}: an include holds only {SOURCES['include']}"
                )

            return self.load(
                self.target(value[SOURCES["include"]], file, self.cite(file)), path
            )

        if value.get("type") == "table" and SOURCES["rows_file"] in value:
            return self.table(value, file, path)

        return {
            key: self.resolve(entry, file, f"{path}.{key}")
            for key, entry in value.items()
        }

    def cite(self, file: Path, row: str | None = None) -> str:
        """Return where an error points: a file, or its row."""

        return self.name(file) if row is None else f"{self.name(file)} {row}"

    def table(self, section: JsonObject, file: Path, path: str) -> JsonObject:
        """Return a rows-file table as the plain table its rows describe."""

        if "rows" in section or ROW_DETAILS in section:
            raise DashboardSpecError(
                f"{self.cite(file)}: {path} takes {SOURCES['rows_file']} or rows and details"
            )

        rows_file = self.target(
            section[SOURCES["rows_file"]], file, f"{self.cite(file)}: {path}.rows_file"
        )
        columns = self.columns(section.get("columns"), file, path)
        rows = self.rows(rows_file)
        cells: list[JsonValue] = []
        details: list[JsonValue] = []
        has_details = False

        for index, (row, entry) in enumerate(rows):
            where = self.cite(rows_file, row)

            self.origins[f"{path}.rows[{index}]"] = SpecOrigin(
                file=self.name(rows_file), row=row
            )
            self.origins[f"{path}.details[{index}]"] = SpecOrigin(
                file=self.name(rows_file), row=row
            )

            if not isinstance(entry, dict):
                raise DashboardSpecError(f"{where} must be an object")

            unknown = sorted(
                set(entry) - {str(column["key"]) for column in columns} - {ROW_DETAILS}
            )

            if unknown:
                raise DashboardSpecError(
                    f"{where} has unknown fields: {', '.join(unknown)}"
                )

            cells.append([self.cell(entry, column, where) for column in columns])

            has_details = has_details or ROW_DETAILS in entry
            details.append(
                self.resolve(entry[ROW_DETAILS], rows_file, f"{path}.details[{index}]")
                if entry.get(ROW_DETAILS) is not None
                else None
            )

        expanded: JsonObject = {
            "columns": [column["title"] for column in columns],
            "rows": cells,
        }

        if has_details:
            expanded[ROW_DETAILS] = details

        table: JsonObject = {}

        for key, value in section.items():
            if key == "columns":
                table |= expanded
            elif key != SOURCES["rows_file"]:
                table[key] = value

        return table

    def columns(self, value: JsonValue, file: Path, path: str) -> list[JsonObject]:
        """Return a rows-file table's columns, each a key, a title and, for a pill column, the tone of each value."""

        where = f"{self.cite(file)}: {path}.columns"

        if not isinstance(value, list) or not value:
            raise DashboardSpecError(f"{where} must list the table's columns")

        for index, column in enumerate(value):
            if not isinstance(column, dict) or not {"key", "title"} <= set(column) <= {
                "key",
                "title",
                "pills",
            }:
                raise DashboardSpecError(
                    f"{where}[{index}] must be {{key, title, pills?}}"
                )

            check_text(column["key"], f"{where}[{index}].key")
            check_text(column["title"], f"{where}[{index}].title")

            pills = column.get("pills", {})

            if not isinstance(pills, dict) or ("pills" in column and not pills):
                raise DashboardSpecError(
                    f"{where}[{index}].pills must map each value to its tone"
                )

            for label, tone in pills.items():
                check_choice(tone, f"{where}[{index}].pills.{label}", Tone)
                self.pill(label, tone, f"{self.name(file)} {path}.columns[{index}]")

        if len({column["key"] for column in value}) != len(value):
            raise DashboardSpecError(f"{where} must not repeat the same key")

        return value

    def pill(self, label: str, tone: JsonValue, origin: str) -> None:
        """Add a pill a column declares, refusing a label two columns give different tones."""

        known = next(
            (pill for pill in self.added_pills if pill["label"] == label), None
        )

        if known is None:
            self.added_pills.append({"label": label, "tone": tone})
            self.pill_origins[label] = origin
        elif known["tone"] != tone:
            raise DashboardSpecError(
                f"{origin}: pill {label} is {tone} here and {known['tone']} in {self.pill_origins[label]}"
            )

    def cell(self, row: JsonObject, column: JsonObject, where: str) -> str:
        """Return one cell's text: the value as written, or as its pill's inline code in a pill column."""

        key = str(column["key"])

        if key not in row:
            raise DashboardSpecError(f"{where} is missing: {key}")

        value = row[key]

        check_text(value, f"{where}: {key}")

        if "pills" not in column:
            return str(value)

        if value not in column["pills"]:
            raise DashboardSpecError(
                f"{where}: {key} is {value}, which the column's pills give no tone"
            )

        return f"`{value}`"

    def rows(self, file: Path) -> list[tuple[str, JsonValue]]:
        """Return a rows file's rows with the row each one is cited by: line N of JSONL, or row N of a JSON array."""

        text = file.read_text(encoding="utf-8")

        try:
            if file.suffix == SOURCES["jsonl_suffix"]:
                return [
                    (f"line {number}", loads(line))
                    for number, line in enumerate(text.splitlines(), start=1)
                    if line.strip()
                ]

            value = loads(text)
        except JSONDecodeError as error:
            raise DashboardSpecError(
                f"{self.name(file)} is not valid JSON: {error}"
            ) from error

        if not isinstance(value, list):
            raise DashboardSpecError(
                f"{self.name(file)} must hold a JSON array of rows, or be a .jsonl file"
            )

        return [(f"row {number}", entry) for number, entry in enumerate(value, start=1)]


def merge_pills(spec: JsonValue, added: list[JsonObject]) -> None:
    """Add the pills table columns declare to the dashboard's own, refusing a label given two tones."""

    if not added or not isinstance(spec, dict):
        return

    pills = spec.setdefault("pills", [])

    if not isinstance(pills, list):
        return

    tones = {
        pill.get("label"): pill.get("tone") for pill in pills if isinstance(pill, dict)
    }

    for pill in added:
        if pill["label"] not in tones:
            pills.append(pill)
        elif tones[pill["label"]] != pill["tone"]:
            raise DashboardSpecError(
                f"pill {pill['label']} is {pill['tone']} in a table column and {tones[pill['label']]} in dashboard.pills"
            )


def assemble(source: Path) -> AssembledSpec:
    """Return the spec a file or a folder holds, a folder opening with its index, with every part's origin."""

    index = source / SOURCES["index"] if source.is_dir() else source
    assembly = Assembly(index.parent)
    spec = assembly.load(index.resolve(), "dashboard")

    merge_pills(spec, assembly.added_pills)

    return AssembledSpec(
        spec=spec, origins=assembly.origins, pill_origins=assembly.pill_origins
    )


def cite_origin(
    error: DashboardSpecError, assembled: AssembledSpec
) -> DashboardSpecError:
    """Return the error with the file, and row, its field came from, when that is not the spec's index."""

    origins = assembled["origins"]

    for match in SPEC_PATH.finditer(str(error)):
        path = match.group(0)
        prefixes = [
            prefix
            for prefix in origins
            if path == prefix or path.startswith((f"{prefix}.", f"{prefix}["))
        ]

        if prefixes:
            origin = origins[max(prefixes, key=len)]

            if origin["row"] is not None or max(prefixes, key=len) != "dashboard":
                where = (
                    origin["file"]
                    if origin["row"] is None
                    else f"{origin['file']} {origin['row']}"
                )

                return DashboardSpecError(f"{error} (in {where})")

            return error

    labels = [
        label
        for label in assembled["pill_origins"]
        if f"pill {label} " in f"{error} " or f" {label} " in f"{error} "
    ]

    if labels:
        return DashboardSpecError(
            f"{error} (declared in {assembled['pill_origins'][labels[0]]})"
        )

    return error
