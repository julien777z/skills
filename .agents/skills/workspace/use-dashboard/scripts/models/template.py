import re
from datetime import timedelta
from enum import Enum
from pathlib import Path
from typing import TypedDict


class TemplateSources(TypedDict):
    """What a build copies from the shared web sources."""

    spec_app: str
    app_entry: Path
    skipped: frozenset[str]


class TemplateCache(TypedDict):
    """The cache folder's name, how built page templates are named in it and how long an unused one stays."""

    directory: str
    prefix: str
    retention: timedelta


class ToolStep(Enum):
    """A step that runs a Node.js tool, each with its own time limit."""

    INSTALL = "install"
    BUILD = "build"
    CHECK = "check"
    DOWNLOAD = "download"


class NodeBuild(TypedDict):
    """The Node.js version a build needs and how its version is read."""

    minimum_node: int
    version_pattern: re.Pattern[str]
