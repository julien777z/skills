import re
from datetime import timedelta
from pathlib import Path
from typing import TypedDict


class TemplateSources(TypedDict):
    """What a build copies from the shared web sources."""

    spec_app: str
    app_entry: Path
    skipped: frozenset[str]


class TemplateCache(TypedDict):
    """Where built page templates are kept under the home folder and how long an unused one stays."""

    directory: Path
    prefix: str
    retention: timedelta


class NodeBuild(TypedDict):
    """The Node.js version a build needs and how long each build step may run."""

    minimum_node: int
    version_pattern: re.Pattern[str]
    install_timeout: timedelta
    build_timeout: timedelta
