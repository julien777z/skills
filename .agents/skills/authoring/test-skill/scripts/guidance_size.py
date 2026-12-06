import json
import re
import subprocess
from pathlib import Path
from typing import Final

from guidance_tree import (
    GENERATED_DIRNAME,
    REFERENCES_DIRNAME,
    RULES_DIRNAME,
    SKILL_ENTRY_FILENAME,
    SKILLS_DIRNAME,
    named_skills,
    skill_packages,
    source_files,
    third_party_skill_names,
)
from models import Budgets

BUDGETS_PATH: Final[Path] = Path(__file__).parent / "budgets.json"
DEFAULT_BASE: Final[str] = "origin/main"
FRONTMATTER_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"\A---\n.*?^---[ \t]*$", re.MULTILINE | re.DOTALL
)

FRONTMATTER_FIELD_PATTERN: Final[re.Pattern[str]] = re.compile(
    r"^(?P<name>description|when_to_use):[ \t]*(?P<value>.*(?:\n[ \t]+.*)*)", re.MULTILINE
)

BLOCK_SCALAR_PATTERN: Final[re.Pattern[str]] = re.compile(r"\A[>|][+-]?[ \t]*\n")
DESCRIPTION_FIELD: Final[str] = "description"


def word_count(text: str) -> int:
    """Return the number of words a text holds."""

    return len(text.split())


def frontmatter_field_values(frontmatter: str) -> dict[str, str]:
    """Return the description and when-to-use text of a frontmatter, unfolded and unquoted."""

    values: dict[str, str] = {}

    for match in FRONTMATTER_FIELD_PATTERN.finditer(frontmatter):
        folded = BLOCK_SCALAR_PATTERN.sub("", match.group("value"))
        value = " ".join(line.strip() for line in folded.splitlines())

        if len(value) > 1 and value[0] == value[-1] == "'":
            value = value[1:-1].replace("''", "'")
        elif len(value) > 1 and value[0] == value[-1] == '"':
            value = value[1:-1].replace('\\"', '"')

        values[match.group("name")] = value

    return values


def find_budget_problems(agents_dir: Path) -> list[str]:
    """Report owned guidance files that exceed the word budgets the budgets file sets."""

    budgets: Budgets = json.loads(BUDGETS_PATH.read_text(encoding="utf-8"))
    skills_dir = agents_dir / SKILLS_DIRNAME
    external = third_party_skill_names(skills_dir)
    problems: list[str] = []
    descriptions = 0

    for relative, limit in budgets["files"].items():
        path = agents_dir / relative

        if not path.exists():
            problems.append(f"{relative}: listed in budgets.json but missing")
        elif (count := word_count(path.read_text(encoding="utf-8"))) > limit:
            problems.append(f"{relative}: {count} words, budget {limit}")

    for rule in sorted((agents_dir / RULES_DIRNAME).glob("*.md")):
        relative = rule.relative_to(agents_dir).as_posix()
        count = word_count(rule.read_text(encoding="utf-8"))

        if relative not in budgets["files"] and count > budgets["rule"]:
            problems.append(f"{relative}: {count} words, budget {budgets['rule']}")

    for name, package in sorted(skill_packages(skills_dir).items()):
        if name in external:
            continue

        entry_text = (package / SKILL_ENTRY_FILENAME).read_text(encoding="utf-8")
        entry_words = word_count(entry_text)
        reference_words = {
            reference: word_count(reference.read_text(encoding="utf-8"))
            for reference in source_files(package / REFERENCES_DIRNAME, "*.md")
        }

        limit = budgets["workflow"] if name in budgets["workflow_skills"] else budgets["skill"]

        if entry_words > limit:
            problems.append(f"{name}/{SKILL_ENTRY_FILENAME}: {entry_words} words, budget {limit}")

        package_words = entry_words + sum(reference_words.values())

        if name in budgets["workflow_skills"] and package_words > budgets["workflow_package"]:
            problems.append(
                f"{name}: {package_words} words with references, budget {budgets['workflow_package']}"
            )

        frontmatter = FRONTMATTER_PATTERN.match(entry_text)
        fields = frontmatter_field_values(frontmatter.group(0)) if frontmatter else {}
        descriptions += word_count(fields.get(DESCRIPTION_FIELD, ""))

        for reference, count in reference_words.items():
            if count > budgets["reference"]:
                problems.append(
                    f"{reference.relative_to(skills_dir).as_posix()}: {count} words, budget {budgets['reference']}"
                )

    if descriptions > budgets["descriptions_total"]:
        problems.append(
            f"skill descriptions: {descriptions} words in total, budget {budgets['descriptions_total']}"
        )

    return problems


def git_output(root: Path, *arguments: str) -> str:
    """Return a git command's output in the repository."""

    return subprocess.run(
        ["git", "-C", str(root), *arguments], check=True, capture_output=True, text=True
    ).stdout


def default_base(root: Path) -> str:
    """Return the remote's default branch, or the conventional one when the remote names none."""

    completed = subprocess.run(
        ["git", "-C", str(root), "symbolic-ref", "--short", "refs/remotes/origin/HEAD"],
        capture_output=True,
        text=True,
    )

    return completed.stdout.strip() or DEFAULT_BASE


def growth_report(root: Path, agents_dirname: str, base_reference: str | None) -> list[str]:
    """Return net words per changed guidance file, new skills and new skill references against a base."""

    base = git_output(root, "merge-base", "HEAD", base_reference or default_base(root)).strip()
    skills_dir = root / agents_dirname / SKILLS_DIRNAME
    skill_names = set(skill_packages(skills_dir))
    changes = git_output(root, "diff", "--name-status", base, "--", agents_dirname).splitlines()
    lines: list[str] = []
    total = 0
    references: dict[str, tuple[set[str], set[str]]] = {}

    for change in changes:
        status, *paths = change.split("\t")
        path = paths[-1]

        if path.endswith(BUDGETS_PATH.name):
            lines.append(
                f"budgets changed  {path}: review every raised limit or skill dropped from workflow_skills"
            )

            continue

        if not path.endswith(".md") or GENERATED_DIRNAME in path:
            continue

        before_text = "" if status.startswith("A") else git_output(root, "show", f"{base}:{paths[0]}")
        after_file = root / path
        after_text = after_file.read_text(encoding="utf-8") if after_file.exists() else ""
        delta = word_count(after_text) - word_count(before_text)
        total += delta

        if delta:
            lines.append(f"{delta:+6d} words  {path}")

        if path.endswith(SKILL_ENTRY_FILENAME) and status.startswith("A"):
            lines.append(f"new skill  {Path(path).parent.name}")

        parts = Path(path).parts
        in_skill = SKILLS_DIRNAME in parts and len(parts) > parts.index(SKILLS_DIRNAME) + 2
        owner = parts[parts.index(SKILLS_DIRNAME) + 2] if in_skill else Path(path).name
        before_names, after_names = references.setdefault(owner, (set(), set()))
        before_names |= named_skills(before_text, skill_names) - {owner}
        after_names |= named_skills(after_text, skill_names) - {owner}

    for owner, (before_names, after_names) in sorted(references.items()):
        for added in sorted(after_names - before_names):
            lines.append(f"new reference  {owner} -> {added}")

    lines.append(f"{total:+6d} words in total against {base[:12]}")

    return lines
