import re
from collections.abc import Iterator
from typing import Final

from scripts.checks import DashboardSpecError, objects
from scripts.models import JsonObject, JsonValue, SectionType
from scripts.text_scan import TEXT_SCAN, displayed_texts

LINK_LEAD: Final[re.Pattern[str]] = re.compile(r"\s*(?:\[[^\]]*\]\(|<?https?://)")
CODE_LEAD: Final[re.Pattern[str]] = re.compile(r"\s*`[^`]+`")
PATH_LEAD: Final[re.Pattern[str]] = re.compile(
    r"\s*[\w.~-]*(?:/[\w.*-]+)+/?(?=[\s,:;.)]|$)|\s*[\w-]+\.[a-z]{1,5}(?=[\s,:;)]|$)"
)
SECTION_LEAD: Final[re.Pattern[str]] = re.compile(
    r"\s*\w+\s+(?:the\s+)?(?:section\s+[*\"“'`]?[A-Z0-9`*]"
    r"|[*\"“'`]?[A-Z][\w-]*[*\"”'`]?(?:\s+[A-Z][\w-]*[*\"”'`]?){0,3}\s+section\b)"
)
REPOSITORY_LEAD: Final[re.Pattern[str]] = re.compile(
    r"\s*[A-Za-z0-9][\w.-]*/[\w-]*[A-Za-z0-9](?:'s?)?(?=[\s,:;)]|$)"
)
REPOSITORY_URL: Final[re.Pattern[str]] = re.compile(
    r"https?://[^/\s)]*github[^/\s)]*/([\w.-]+)/([\w.-]+)"
)
NOT_OWNERS: Final[frozenset[str]] = frozenset(
    {"orgs", "users", "settings", "search", "pulls"}
)
PROPOSAL_TITLES: Final[frozenset[str]] = frozenset(
    {
        "proposed changes",
        "planned changes",
        "proposed edits",
        "proposal",
        "plan changes",
    }
)


def summary_lead(text: str) -> str | None:
    """Return what a summary leads with when it is a link, inline code, a file path or a section name."""

    if LINK_LEAD.match(text):
        return "a link"

    if CODE_LEAD.match(text):
        return "inline code"

    if PATH_LEAD.match(text) and not REPOSITORY_LEAD.match(text):
        return "a file path"

    if SECTION_LEAD.match(text):
        return "a section name"

    return None


def is_bare_name(text: str) -> bool:
    """Return whether a tree label is only a name, such as one file path or code span, with no summary after it."""

    return len(text.split()) == 1 or bool(CODE_LEAD.fullmatch(text))


def summary_problems(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each tree or change entry whose summary leads with a path, link, code or section name."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from summary_problems(entry, f"{path}[{index}]")

        return

    if not isinstance(value, dict):
        return

    if value.get("type") == SectionType.CHANGES:
        for index, item in enumerate(objects(value.get("items"))):
            yield from lead_problem(item.get("detail"), f"{path}.items[{index}].detail")
    elif value.get("type") == SectionType.TREE:
        yield from node_problems(value.get("items"), f"{path}.items")

    for key, entry in value.items():
        yield from summary_problems(entry, f"{path}.{key}")


def node_problems(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each tree entry, children too, whose label or detail leads with a reference instead of plain words."""

    for index, node in enumerate(objects(value)):
        where = f"{path}[{index}]"
        label = str(node.get("label", ""))

        if not is_bare_name(label):
            yield from lead_problem(label, f"{where}.label")

        yield from lead_problem(node.get("detail"), f"{where}.detail")
        yield from node_problems(node.get("children"), f"{where}.children")


def lead_problem(text: JsonValue, path: str) -> Iterator[str]:
    """Yield the problem with one summary text, if it leads with a reference."""

    if not isinstance(text, str):
        return

    lead = summary_lead(text)

    if lead:
        shown = text if len(text) <= 60 else f"{text[:60]}…"
        yield (
            f"{path} ({shown}) leads with {lead}; say briefly what changes in plain words first, "
            "and leave the file, link or section to the entry's name or links"
        )


def repositories(value: JsonValue) -> set[tuple[str, str]]:
    """Return every owner and repository name the spec's GitHub links name."""

    found: set[tuple[str, str]] = set()

    if isinstance(value, str):
        for owner, name in REPOSITORY_URL.findall(value):
            if owner.lower() not in NOT_OWNERS:
                found.add((owner, name.removesuffix(".git")))
    elif isinstance(value, list):
        for entry in value:
            found |= repositories(entry)
    elif isinstance(value, dict):
        for entry in value.values():
            found |= repositories(entry)

    return found


def label_texts(value: JsonValue, path: str) -> Iterator[tuple[str, str]]:
    """Yield every pill and badge label in the spec with its path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from label_texts(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        for key, entry in value.items():
            where = f"{path}.{key}"

            if (
                key == "badge"
                and isinstance(entry, dict)
                and isinstance(entry.get("label"), str)
            ):
                yield entry["label"], f"{where}.label"
            elif key in ("pills", "badges"):
                for index, pill in enumerate(objects(entry)):
                    if isinstance(pill.get("label"), str):
                        yield pill["label"], f"{where}[{index}].label"

            yield from label_texts(entry, where)


def initials(words: list[str]) -> str:
    """Return the first letters of a list of words."""

    return "".join(word[0] for word in words if word).lower()


def shortens(text: str, name: str) -> bool:
    """Return whether text keeps a name's first letter and some of its later letters in order, as a shortened name does."""

    if len(text) < 2 or len(text) >= len(name) - 1 or text[0] != name[0]:
        return False

    letters = iter(name)

    return all(letter in letters for letter in text)


NAMED_FIELDS: Final[frozenset[str]] = frozenset({"title", "label", "tab"})
SEPARATED: Final[re.Pattern[str]] = re.compile(r"[-_.]")


def named_texts(value: JsonValue, path: str) -> Iterator[tuple[str, str]]:
    """Yield every page, tab and section title and every pill, badge and tree label with its path."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from named_texts(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        for key, entry in value.items():
            if key in NAMED_FIELDS and isinstance(entry, str):
                yield entry, f"{path}.{key}"
            elif key not in TEXT_SCAN["unscanned_fields"]:
                yield from named_texts(entry, f"{path}.{key}")


def declared_repositories(dashboard: JsonObject) -> set[tuple[str, str]]:
    """Return every repository the page declares: each owner/name its GitHub links name."""

    return repositories(dashboard)


def repository_label_problems(dashboard: JsonObject, path: str) -> Iterator[str]:
    """Yield each title or label naming a repository in another form than its owner/name.

    A page names each repository one way throughout: owner/name, or its bare name only on a page where two
    repositories share that name and so no label could carry both owner/names. Prose naming a repository whose
    name is distinctive, one with a separator, bare is refused too.
    """

    repos = declared_repositories(dashboard)
    names = [name.lower() for _, name in repos]
    owners = {owner.lower() for owner, _ in repos}
    full = {f"{owner}/{name}".lower() for owner, name in repos}

    pill_labels = {where for _, where in label_texts(dashboard, path)}

    for label, where in named_texts(dashboard, path):
        text = label.strip().lower()

        if text in full:
            continue

        heading = where in pill_labels or not where.endswith(".label")

        bare = [(owner, name) for owner, name in repos if text == name.lower()]

        if bare and names.count(text) == 1:
            owner, name = bare[0]
            yield f"{where} `{label}` names a repository bare; write `{owner}/{name}`, as the page names it elsewhere"
            continue

        if bare:
            continue

        if not heading:
            continue

        if text in owners:
            yield f"{where} `{label}` names a repository owner alone; write the repository's owner/name"
            continue

        for owner, name in repos:
            parts = [part for part in SEPARATED.split(name) if part]
            short = {
                initials(parts),
                initials([owner, *parts]),
                initials([owner, name]),
            }

            if (
                len(text) >= 2
                and text not in names
                and ((len(parts) > 1 and text in short) or shortens(text, name.lower()))
            ):
                yield f"{where} `{label}` abbreviates the repository {owner}/{name}; write `{owner}/{name}`"
                break

    distinctive = {
        name: f"{owner}/{name}"
        for owner, name in repos
        if SEPARATED.search(name) and names.count(name.lower()) == 1
    }
    patterns = {
        name: re.compile(rf"(?<![\w./-]){re.escape(name)}(?![\w/-])", re.IGNORECASE)
        for name in distinctive
    }

    for shown in displayed_texts(dashboard, path):
        prose = re.sub(r"`[^`]*`", "", shown["text"])

        for name, written in distinctive.items():
            if patterns[name].search(prose):
                yield f"{shown['path']} names the repository `{name}` bare; write `{written}`"


def proposal_titles(value: JsonValue, path: str) -> Iterator[str]:
    """Yield each page, tab or section titled as proposed changes rather than Proposals."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from proposal_titles(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        title = value.get("title")

        if isinstance(title, str) and title.strip().lower() in PROPOSAL_TITLES:
            yield f"{path}.title `{title}` presents a plan; title it Proposals"

        for key, entry in value.items():
            yield from proposal_titles(entry, f"{path}.{key}")


def check_wording(dashboard: JsonObject, path: str) -> None:
    """Require plain-word summaries, repository labels by repository name, and Proposals titles."""

    for problem in [
        *summary_problems(dashboard, path),
        *repository_label_problems(dashboard, path),
        *proposal_titles(dashboard, path),
    ]:
        raise DashboardSpecError(problem)
