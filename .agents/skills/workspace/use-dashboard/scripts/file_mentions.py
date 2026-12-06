import re
from functools import cache
from json import dumps
from typing import Final

from scripts.checks import DashboardSpecError
from scripts.models import FileMentions, JsonObject
from scripts.text_scan import displayed_texts, reference_scopes

FILE_MENTIONS: Final[FileMentions] = FileMentions(
    reference=re.compile(
        r"(?<![\w/.-])/?(?:[\w.-]+/)*\.?[\w-][\w.-]*\."
        r"(?:cs|csproj|props|lua|luau|ts|tsx|js|jsx|mjs|py|proto|json|ya?ml|toml|md|go|rs|kt|swift|java|html|css|scss|sql"
        r"|sh|ps1|xml|rb|cpp|txt|gradle|vue|tf)"
        r"(?:\s+L\d+(?:-L\d+)?)?(?![\w(])(?!\.\w)"
    ),
    product_name=re.compile(
        r"(?i:node|next|nuxt|vue|express|react|three|d3|chart|ember|backbone|angular|alpine|moment|day|solid|deno)\.js"
        r"|docs\.rs"
    ),
    inline_code=re.compile(r"`[^`\n]+`"),
    unresolved=re.compile(r"\b(?:unresolved|proposed)\b", re.IGNORECASE),
    clause_end=re.compile(r"[.;!?](?=\s|$)|\n"),
    table_cell=re.compile(r"\.rows\[\d+\]\[\d+\]$"),
    whole_link=re.compile(r"\[[^\]]+\]\(https?://[^)\s]+\)"),
)


@cache
def link_pattern(known: frozenset[str]) -> re.Pattern[str]:
    """Return the pattern matching any references entry, longest entry first, as the page links them."""

    alternatives = "|".join(
        re.escape(entry) for entry in sorted(known, key=len, reverse=True)
    )

    return re.compile(rf"(?<![\w/#])(?:{alternatives})(?![\w#])")


def linked_spans(text: str, known: set[str]) -> list[tuple[int, int]]:
    """Return the spans of text that a references entry links, longest entry first, as the page links them."""

    if not known:
        return []

    return [match.span() for match in link_pattern(frozenset(known)).finditer(text)]


def unresolved_code_spans(text: str) -> list[tuple[int, int]]:
    """Return the spans of inline code whose own clause says it is unresolved or proposed."""

    ends = [match.end() for match in FILE_MENTIONS["clause_end"].finditer(text)]

    def _clause(code: re.Match[str]) -> str:
        """Return the clause of text that holds code."""

        start = max((end for end in ends if end <= code.start()), default=0)
        stop = min((end for end in ends if end >= code.end()), default=len(text))

        return text[start:stop]

    return [
        code.span()
        for code in FILE_MENTIONS["inline_code"].finditer(text)
        if FILE_MENTIONS["unresolved"].search(_clause(code))
    ]


def whole_cell_link_spans(text: str, path: str) -> list[tuple[int, int]]:
    """Return the span of a table cell that is one whole Markdown link, which the page renders as that link."""

    if not FILE_MENTIONS["table_cell"].search(path):
        return []

    stripped = text.strip()

    if not FILE_MENTIONS["whole_link"].fullmatch(stripped):
        return []

    start = text.index(stripped)

    return [(start, start + len(stripped))]


def check_linked_files(dashboard: JsonObject, path: str) -> None:
    """Require every file a page's text names to sit inside a link, so the reader never has to find it."""

    for scope in reference_scopes(dashboard, path):
        for field in displayed_texts(scope["value"], scope["path"], sources=False):
            text = field["text"]
            covered = (
                linked_spans(text, scope["known"] if field["linked"] else set())
                + unresolved_code_spans(text)
                + whole_cell_link_spans(text, field["path"])
            )

            for match in FILE_MENTIONS["reference"].finditer(text):
                if FILE_MENTIONS["product_name"].fullmatch(match.group()):
                    continue

                if any(
                    start <= match.start() and match.end() <= end
                    for start, end in covered
                ):
                    continue

                if not field["linked"]:
                    raise DashboardSpecError(
                        f"{field['path']} names {match.group()} in a control, such as a tab or a fold title, "
                        "which shows it without links; name it in text that links it, "
                        "or write it as inline code and say it is unresolved or proposed"
                    )

                raise DashboardSpecError(
                    f"{field['path']} names {match.group()}, which no link covers; link it with a Markdown link, "
                    f"the item's url, or a references entry with text {dumps(match.group())} and its url, "
                    "or, when no link can be verified, write it as inline code and say it is unresolved or proposed"
                )
