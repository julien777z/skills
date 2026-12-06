import re
from functools import partial
from json import dumps
from typing import Final

from scripts.checks import DashboardSpecError, check_choice, check_text, objects
from scripts.models import (
    JsonObject,
    JsonValue,
    ObjectShape,
    PullRequestMentions,
    PullRequestShapes,
    PullRequestState,
)
from scripts.text_scan import displayed_texts, entry_texts, reference_scopes

PULL_REQUEST_MENTIONS: Final[PullRequestMentions] = PullRequestMentions(
    data_fields=frozenset({"pr", "prs", "pull_requests"}),
    reference=re.compile(
        r"(?<![\w/#.-])(?:[A-Za-z0-9_.-]+/)?(?=[\w.-]*[A-Za-z])[A-Za-z0-9_.-]{2,}#\d+(?![\w#])"
    ),
)
SHORT_MENTION: Final = re.compile(
    r"(?<![\w/#.&-])#\d+(?![\w#])|(?<![\w/#.@:=-])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}(?![\w/#.-])"
)
LINK_TARGET: Final = re.compile(r"\]\([^)]*\)|https?://\S+")
PULL_REQUEST_SHAPES: Final[PullRequestShapes] = PullRequestShapes(
    state=partial(check_choice, choices=PullRequestState),
    mark=ObjectShape(
        fields={"state": partial(check_choice, choices=PullRequestState)},
        required=frozenset({"state"}),
    ),
    frame=ObjectShape(
        fields={"ref": check_text, "url": check_text},
        required=frozenset({"ref", "url"}),
    ),
    badge=ObjectShape(
        fields={
            "text": check_text,
            "url": check_text,
            "state": partial(check_choice, choices=PullRequestState),
            "title": check_text,
        },
        required=frozenset({"text", "url", "state"}),
    ),
)


def check_diagram_frames(diagram: JsonObject, path: str) -> None:
    """Require each diagram node's pull request to name a ref the diagram's `prs` lists."""

    refs = [entry["ref"] for entry in objects(diagram.get("prs"))]

    for index, node in enumerate(objects(diagram["nodes"])):
        if "pr" in node and node["pr"] not in refs:
            raise DashboardSpecError(
                f"{path}.nodes[{index}].pr must name a ref listed in {path}.prs"
            )


def check_mentions(
    value: JsonValue, path: str, known: set[str], badges: set[str]
) -> None:
    """Require every pull request mention in value's displayed text to be a known reference text or a rendered badge."""

    for field in displayed_texts(value, path, PULL_REQUEST_MENTIONS["data_fields"]):
        unbadged = field["text"]

        for badge in badges if field["badged"] else set():
            unbadged = unbadged.replace(badge, " ")

        mentions = (
            match.group()
            for match in PULL_REQUEST_MENTIONS["reference"].finditer(unbadged)
        )
        unlinked = next(
            (
                mention
                for mention in mentions
                if not field["linked"] or mention not in known
            ),
            None,
        )

        if unlinked and not field["linked"]:
            raise DashboardSpecError(
                f"{field['path']} mentions {unlinked} in a control, such as a tab or a fold title, "
                "which shows it without links; mention it in text that links it"
            )

        if unlinked:
            raise DashboardSpecError(
                f"{field['path']} mentions {unlinked}, which no references entry links; "
                f"add a references entry with text {dumps(unlinked)} and its url"
            )

        short = next(
            (
                match.group()
                for match in SHORT_MENTION.finditer(LINK_TARGET.sub(" ", unbadged))
                if not field["linked"] or match.group() not in known
            ),
            None,
        )

        if short:
            raise DashboardSpecError(
                f"{field['path']} mentions {short}, a short reference or commit hash no references entry links; "
                "write a pull request in full as owner/repo#123 and give it or the hash a references entry with its url"
            )


def check_linked_pull_requests(dashboard: JsonObject, path: str) -> None:
    """Require each pull request mention in page text to name a references or pull_requests entry in scope."""

    badges = {f"`{text}`" for text in entry_texts(dashboard.get("pull_requests"))}

    for scope in reference_scopes(dashboard, path):
        check_mentions(scope["value"], scope["path"], scope["known"], badges)
