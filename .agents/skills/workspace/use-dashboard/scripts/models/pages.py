from typing import TypedDict


class FilledPage(TypedDict):
    """A page ready to write and the version stamp it embeds, or None for a fragment, which never reloads itself."""

    html: str
    version: str | None


class PagePlaceholders(TypedDict):
    """The markers in a page template that a render replaces."""

    data: str
    title: str
    version: str


class VersionStamp(TypedDict):
    """How a full page's content version is cut and where its open tab polls for it."""

    file_suffix: str
    length: int
