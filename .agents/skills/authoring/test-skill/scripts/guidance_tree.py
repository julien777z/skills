import json
import re
from collections.abc import Iterator
from pathlib import Path
from typing import Final

from models import ExternalResource

EXTERNAL_RESOURCES_FILENAME: Final[str] = "external_resources.json"
SKILLS_DIRNAME: Final[str] = "skills"
SKILL_ENTRY_FILENAME: Final[str] = "SKILL.md"
REFERENCES_DIRNAME: Final[str] = "references"
RULES_DIRNAME: Final[str] = "rules"
GENERATED_DIRNAME: Final[str] = ".auto_generated"
INSTALLED_PACKAGES_DIRNAME: Final[str] = "node_modules"
SKILL_RESOURCE_KIND: Final[str] = "skill"
SKILL_NAME_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"(?<![\w/.-])(?P<slash>/)?(?P<tick>`)?(?P<name>[a-z0-9]+(?:-[a-z0-9]+)*)(?P=tick)?(?![\w-])"
)

SKILL_CONTEXT_BEFORE_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"\b(?:skills?|invok(?:e|es|ed|ing)|us(?:e|es|ed|ing)|run(?:s|ning)?|through|via"
    r"|switch(?:es|ing)? to|hand(?:s|ing)? off to)\s+[\"'(]?$",
    re.IGNORECASE,
)

SKILL_CONTEXT_AFTER_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"^(?:['’]s\b|[\"')]?\s+skills?\b)", re.IGNORECASE
)

SKILL_REFERENCE_BEFORE_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"\b(?:skills?|invok(?:e|es|ed|ing)|hand(?:s|ing)? off to)\s+[\"'(]?$", re.IGNORECASE
)

SKILL_REFERENCE_AFTER_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"^(?:['’]s\s+(?:\*\*|rubric|references?|workflow|checklist|template|protocol)|\s+skills?\b)",
    re.IGNORECASE,
)

CONTEXT_BEFORE_CHARS: Final[int] = 30
CONTEXT_AFTER_CHARS: Final[int] = 10
REFERENCE_AFTER_CHARS: Final[int] = 20


def is_in_skill_context(text: str, match: re.Match[str]) -> bool:
    """Report whether the words around a matched known name show it names a skill."""

    before = text[max(0, match.start() - CONTEXT_BEFORE_CHARS) : match.start()]
    after = text[match.end() : match.end() + CONTEXT_AFTER_CHARS]

    return bool(
        SKILL_CONTEXT_BEFORE_PATTERN.search(before) or SKILL_CONTEXT_AFTER_PATTERN.search(after)
    )


def is_skill_reference(text: str, match: re.Match[str]) -> bool:
    """Report whether the words around any quoted name leave no doubt that it names a skill."""

    before = text[max(0, match.start() - CONTEXT_BEFORE_CHARS) : match.start()]
    after = text[match.end() : match.end() + REFERENCE_AFTER_CHARS]

    return bool(
        SKILL_REFERENCE_BEFORE_PATTERN.search(before) or SKILL_REFERENCE_AFTER_PATTERN.search(after)
    )


def skill_mentions(text: str, skill_names: set[str]) -> Iterator[re.Match[str]]:
    """Yield each place a text names a skill, code blocks included."""

    for match in SKILL_NAME_PATTERN.finditer(text):
        name = match.group("name")

        if name not in skill_names:
            continue

        quoted = match.group("tick") is not None
        command = match.group("slash") is not None
        hyphenated = "-" in name

        if command or not (quoted or hyphenated):
            continue

        if (quoted and hyphenated) or is_in_skill_context(text, match):
            yield match


def named_skills(text: str, skill_names: set[str]) -> set[str]:
    """Return the skills a text names, as `skill_mentions` finds them."""

    return {match.group("name") for match in skill_mentions(text, skill_names)}


def third_party_skill_names(skills_dir: Path) -> set[str]:
    """Return the skills the external resources file lists."""

    registry = skills_dir.parent / EXTERNAL_RESOURCES_FILENAME

    if not registry.exists():
        return set()

    resources: list[ExternalResource] = json.loads(registry.read_text(encoding="utf-8"))["resources"]

    return {
        resource.get("skill_name_override", resource["name"])
        for resource in resources
        if resource["kind"] == SKILL_RESOURCE_KIND
    }


def source_files(directory: Path, pattern: str) -> list[Path]:
    """Return the files under a directory that match a pattern, leaving out installed packages."""

    return sorted(
        path for path in directory.rglob(pattern) if INSTALLED_PACKAGES_DIRNAME not in path.parts
    )


def skill_packages(skills_dir: Path) -> dict[str, Path]:
    """Return each skill's package folder by skill name."""

    entries = source_files(skills_dir, SKILL_ENTRY_FILENAME)

    return {entry.parent.name: entry.parent for entry in entries}
