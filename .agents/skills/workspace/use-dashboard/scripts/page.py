import base64
import gzip
import hashlib
import os
import tempfile
from html import escape
from json import dumps
from pathlib import Path
from typing import Final

from scripts.models import FilledPage, JsonValue, PagePlaceholders, VersionStamp

PLACEHOLDERS: Final[PagePlaceholders] = PagePlaceholders(
    data="__DASHBOARD_DATA__",
    title="__DASHBOARD_TITLE__",
    version="__DASHBOARD_VERSION__",
)
VERSION_STAMP: Final[VersionStamp] = VersionStamp(file_suffix=".version.js", length=16)
DOCUMENT_PREAMBLE: Final[str] = (
    '<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
)


class PageDataError(ValueError):
    """Raised when page data holds a value JSON cannot carry, such as NaN or Infinity."""


def pack(value: JsonValue, strings: dict[str, int]) -> JsonValue:
    """Return value with each string as its index in strings and each number as its JSON text, so a repeat is stored once."""

    if isinstance(value, str):
        return strings.setdefault(value, len(strings))

    if isinstance(value, dict):
        return {key: pack(entry, strings) for key, entry in value.items()}

    if isinstance(value, list):
        return [pack(entry, strings) for entry in value]

    if isinstance(value, bool) or value is None:
        return value

    return dumps(value, allow_nan=False)


def embed_data(data: JsonValue) -> str:
    """Serialize page data for a script element as a JSON string of the gzipped, base64 packed data the page inflates."""

    strings: dict[str, int] = {}

    try:
        tree = pack(data, strings)
        serialized = dumps(
            {"strings": list(strings), "tree": tree},
            ensure_ascii=False,
            separators=(",", ":"),
            sort_keys=True,
        )
    except ValueError as error:
        raise PageDataError(
            f"page data holds NaN or Infinity, which JSON cannot carry: {error}"
        ) from error

    packed = base64.b64encode(
        gzip.compress(serialized.encode("utf-8"), compresslevel=9, mtime=0)
    )

    return dumps(packed.decode("ascii"))


def fill_page(template: str, data_json: str, title: str, fragment: bool) -> FilledPage:
    """Return the page with its data, title and content version filled in, as a full document unless fragment is set."""

    page = template.replace(PLACEHOLDERS["data"], data_json, 1).replace(
        PLACEHOLDERS["title"], escape(title), 1
    )

    if fragment:
        return FilledPage(
            html=page.replace(PLACEHOLDERS["version"], "", 1), version=None
        )

    version = hashlib.sha256(page.encode("utf-8")).hexdigest()[
        : VERSION_STAMP["length"]
    ]

    return FilledPage(
        html=DOCUMENT_PREAMBLE + page.replace(PLACEHOLDERS["version"], version, 1),
        version=version,
    )


def write_file(path: Path, content: str) -> None:
    """Write the file atomically and owner-only, so a tab reloading itself never reads it half written."""

    path.parent.mkdir(parents=True, exist_ok=True)

    descriptor, name = tempfile.mkstemp(
        dir=path.parent, prefix=f".{path.stem}.", suffix=".tmp"
    )
    temporary = Path(name)

    os.close(descriptor)

    try:
        temporary.write_bytes(content.encode("utf-8"))
        temporary.chmod(0o600)
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


def write_page(path: Path, page: FilledPage) -> None:
    """Write the page, then the version file its open tab polls, so the tab reloads only into new content."""

    write_file(path, page["html"])

    if page["version"] is not None:
        version_file = path.with_name(path.name + VERSION_STAMP["file_suffix"])

        write_file(
            version_file, f"window.dashboardVersion = {dumps(page['version'])};\n"
        )
