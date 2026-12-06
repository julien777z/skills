#!/usr/bin/env python3

import logging
import sys
from argparse import ArgumentParser, Namespace
from json import JSONDecodeError, loads
from pathlib import Path
from typing import Final

from assemble import assemble, cite_origin
from checks import DashboardSpecError
from layout import LayoutError, check_layout
from models import FilledPage, JsonObject
from page import PageDataError, embed_data, fill_page, write_page
from spec import validate_dashboard
from template import SOURCES, TemplateError, page_template, web_dir

PAGE_TITLE_TEMPLATE: Final[str] = "Dashboard - {title}"
DEFAULT_ICON: Final[str] = "LayoutDashboard"

logger = logging.getLogger(__name__)


def parse_arguments() -> Namespace:
    """Parse and cross-check the command line for spec mode or app mode."""

    parser = ArgumentParser(
        description="Render a dashboard spec, or a skill's own dashboard app, into an HTML page"
    )
    source = parser.add_mutually_exclusive_group(required=True)

    source.add_argument(
        "--input",
        type=Path,
        help="dashboard spec JSON file, or a folder whose index.json opens it",
    )
    source.add_argument(
        "--app",
        type=Path,
        help="web source folder whose src/App.tsx exports App({ data })",
    )

    parser.add_argument(
        "--data", type=Path, help="app mode: JSON file passed to App as data"
    )
    parser.add_argument("--title", help="app mode: the page's name in the browser tab")
    parser.add_argument(
        "--icon",
        help=f"app mode: lucide icon name for the tab icon, {DEFAULT_ICON} by default",
    )
    parser.add_argument("--output", type=Path, help="HTML file to write")
    parser.add_argument(
        "--check",
        action="store_true",
        help="spec mode: validate the spec and write nothing",
    )
    parser.add_argument(
        "--fragment",
        action="store_true",
        help="omit the document preamble, for hosts that wrap the page in their own document",
    )
    parser.add_argument(
        "--layout",
        type=Path,
        metavar="SCREENSHOTS",
        help="after writing --output, render it in a headless browser, save a screenshot of each page to this folder "
        "and fail on wrapped pills, overflow, clipped text, uneven or tall table rows, or mixed link cells",
    )

    arguments = parser.parse_args()

    if arguments.layout and not arguments.output:
        parser.error("--layout checks the page --output writes")
    if arguments.check and (arguments.app or arguments.output or arguments.fragment):
        parser.error("--check validates an --input spec and writes nothing")

    if not arguments.check and not arguments.output:
        parser.error("--output is required unless --check is given")

    if arguments.input and (arguments.data or arguments.title or arguments.icon):
        parser.error(
            "--data, --title and --icon go with --app; a spec page takes its title from the spec"
        )

    if arguments.app and not (arguments.data and arguments.title):
        parser.error("--app needs --data and --title")

    return arguments


def validated_spec(source: Path) -> JsonObject:
    """Return the spec a file or folder holds, assembled and validated, an error citing the file its field came from."""

    assembled = assemble(source)

    try:
        return validate_dashboard(assembled["spec"])
    except DashboardSpecError as error:
        raise cite_origin(error, assembled) from error


def render(arguments: Namespace) -> FilledPage:
    """Return the page the arguments describe."""

    if arguments.input:
        app_dir, icon = web_dir() / SOURCES["spec_app"], DEFAULT_ICON
        data = validated_spec(arguments.input)
        title = PAGE_TITLE_TEMPLATE.format(title=data["title"])
    else:
        app_dir, icon = arguments.app.resolve(), arguments.icon or DEFAULT_ICON
        data = loads(arguments.data.read_text(encoding="utf-8"))
        title = arguments.title

    data_json = embed_data(data)

    return fill_page(page_template(app_dir, icon), data_json, title, arguments.fragment)


def configure_logging() -> None:
    """Send info records to standard output, where callers read the written path, and warnings and errors to
    standard error."""

    output = logging.StreamHandler(sys.stdout)
    problems = logging.StreamHandler(sys.stderr)

    output.addFilter(lambda record: record.levelno < logging.WARNING)
    problems.setLevel(logging.WARNING)
    logging.basicConfig(
        level=logging.INFO, format="%(message)s", handlers=[output, problems]
    )


def main() -> None:
    """Render a dashboard page from a spec or from a skill's own app."""

    configure_logging()

    arguments = parse_arguments()

    try:
        if arguments.check:
            validated_spec(arguments.input)

            return

        write_page(arguments.output, render(arguments))

        if arguments.layout:
            problems = check_layout(arguments.output, arguments.layout)

            logger.info("screenshots: %s", arguments.layout.resolve())

            if problems:
                raise LayoutError("layout check failed:\n  " + "\n  ".join(problems))
    except (
        OSError,
        JSONDecodeError,
        UnicodeError,
        DashboardSpecError,
        PageDataError,
        TemplateError,
        LayoutError,
    ) as error:
        logger.error("use-dashboard: %s", error)

        raise SystemExit(1) from error

    logger.info("%s", arguments.output.resolve())


if __name__ == "__main__":
    main()
