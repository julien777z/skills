from typing import TypedDict


class SpecSources(TypedDict):
    """Where an assembled spec's parts live: the index a directory spec opens with, and the fields that pull files in."""

    index: str
    include: str
    rows_file: str
    jsonl_suffix: str


class SpecOrigin(TypedDict):
    """The file a part of an assembled spec came from, and its row in a rows file, or None outside one."""

    file: str
    row: str | None


class ColumnPill(TypedDict):
    """A pill a rows-file table column declares, with the column it came from."""

    label: str
    tone: str
    origin: str


class AssembledSpec(TypedDict):
    """A spec put together from its files, with the file each part came from by its validation path."""

    spec: object
    origins: dict[str, SpecOrigin]
    pill_origins: dict[str, str]
