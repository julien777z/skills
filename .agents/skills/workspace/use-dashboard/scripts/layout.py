import hashlib
import json
import re
import shutil
import tempfile
import urllib.request
from collections import Counter
from datetime import timedelta
from pathlib import Path
from typing import Final

from template import cache_dir, run, tool

LAYOUT_TOOL: Final[Path] = (
    Path(__file__).resolve().parent.parent / "resources" / "layout"
)
PLAYWRIGHT: Final[str] = "playwright-core@1.65.1"
BROWSER: Final[str] = "chromium-headless-shell"
WIDTHS: Final[tuple[int, ...]] = (1440, 390)
PAGE_SCRIPT: Final[re.Pattern[str]] = re.compile(r"https://[\w.-]+/[\w@./-]+\.js")
SCREENSHOT: Final[re.Pattern[str]] = re.compile(
    rf"(?:{'|'.join(str(width) for width in WIDTHS)})-\d{{2}}(?:-[\w-]+)?\.png"
)
TIMEOUTS: Final[dict[str, timedelta]] = {
    "install": timedelta(minutes=10),
    "check": timedelta(minutes=10),
    "download": timedelta(minutes=1),
}


class LayoutError(RuntimeError):
    """Raised when the rendered page shows a layout problem or the browser cannot run."""


def installed(directory: Path) -> bool:
    """Return whether a folder holds a finished install of the pinned browser driver."""

    marker = directory / ".installed"

    return marker.exists() and marker.read_text(encoding="utf-8") == PLAYWRIGHT


def tool_dir() -> Path:
    """Return the folder holding the pinned browser driver, installing it and its headless browser once.

    The install runs in a private scratch folder renamed into place when it finishes, so renders running at
    the same time never share a half-installed folder; a render that loses the race keeps the winner's install.
    """

    target = cache_dir() / "layout-check"

    if installed(target):
        return target

    target.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(dir=target.parent, prefix=".build-") as scratch:
        staging = Path(scratch) / "layout-check"

        staging.mkdir()
        (staging / "package.json").write_text(
            '{"private": true, "type": "module"}', encoding="utf-8"
        )
        run(
            [
                tool("npm"),
                "install",
                "--no-audit",
                "--no-fund",
                "--loglevel=error",
                PLAYWRIGHT,
            ],
            staging,
            TIMEOUTS["install"],
        )
        run(
            [tool("npx"), "playwright-core", "install", BROWSER],
            staging,
            TIMEOUTS["install"],
        )
        (staging / ".installed").write_text(PLAYWRIGHT, encoding="utf-8")

        if not installed(target):
            if target.exists():
                target.rename(Path(scratch) / "outdated")

            try:
                staging.rename(target)
            except OSError:
                if not installed(target):
                    raise

    return target


def page_scripts(page: Path, directory: Path) -> dict[str, str]:
    """Return each script the page loads from the web, downloaded once with the system's trusted certificates.

    The headless browser keeps its own certificate store, so serving these files to it keeps the check from
    depending on that store trusting the network the check runs on.
    """

    folder = directory / "scripts"
    files: dict[str, str] = {}

    folder.mkdir(parents=True, exist_ok=True)

    for url in sorted(set(PAGE_SCRIPT.findall(page.read_text(encoding="utf-8")))):
        cached = folder / f"{hashlib.sha256(url.encode()).hexdigest()[:16]}.js"

        if not cached.exists():
            with urllib.request.urlopen(
                url, timeout=TIMEOUTS["download"].total_seconds()
            ) as response:
                cached.write_bytes(response.read())

        files[url] = str(cached)

    return files


def check_layout(page: Path, screenshots: Path) -> list[str]:
    """Render every page at desktop and narrow width, save a screenshot of each, and return the problems found."""

    directory = tool_dir()

    screenshots.mkdir(parents=True, exist_ok=True)

    for stale in screenshots.glob("*.png"):
        if SCREENSHOT.fullmatch(stale.name):
            stale.unlink()

    with tempfile.TemporaryDirectory(dir=directory) as scratch:
        probe = Path(scratch) / "probe.mjs"

        shutil.copyfile(LAYOUT_TOOL / "probe.mjs", probe)

        results = json.loads(
            run(
                [
                    tool("node"),
                    str(probe),
                    str(page.resolve()),
                    str(screenshots.resolve()),
                    json.dumps(list(WIDTHS)),
                    json.dumps(page_scripts(page, directory)),
                ],
                directory,
                TIMEOUTS["check"],
            )
        )

    problems = Counter(
        f"{result['width']}px {result['page']}: {problem['kind']}: {problem['where']}"
        + "".join(
            f" {key}={problem[key]}"
            for key in ("height", "median", "max", "by")
            if key in problem
        )
        for result in results
        for problem in result["problems"]
    )

    return (
        [
            f"{line} (x{count})" if count > 1 else line
            for line, count in problems.items()
        ]
        + mixed_colors(results)
        + sorted(set(diagram_colors(results)))
        + sorted(
            {
                f"{result['width']}px {result['page']}: diagram not drawn, so its colors went unchecked: {title}"
                for result in results
                for title in result.get("undrawn", [])
            }
        )
    )


def diagram_colors(results: list[dict]) -> list[str]:
    """Return a problem for each diagram whose states share a color, fall back to the unchanged color, or lack a legend entry."""

    problems: list[str] = []
    colors: dict[str, set[str]] = {}

    for result in results:
        for diagram in result.get("diagrams", []):
            where = f"{result['width']}px {result['page']} {diagram['diagram']}"
            states: dict[str, set[str]] = {}

            for part in diagram["parts"] + diagram["legend"]:
                states.setdefault(part["state"], set()).add(part["color"])
                colors.setdefault(part["state"], set()).add(part["color"])

            legend = {part["state"] for part in diagram["legend"]}

            for state in sorted({part["state"] for part in diagram["parts"]} - legend):
                problems.append(f"{where}: state {state} has no legend entry")

            for state, shades in states.items():
                if len(shades) > 1:
                    problems.append(
                        f"{where}: state {state} renders in {len(shades)} colors: {', '.join(sorted(shades))}"
                    )

            for first, first_shades in states.items():
                for second, second_shades in states.items():
                    if first < second and first_shades & second_shades:
                        problems.append(
                            f"{where}: states {first} and {second} share color {min(first_shades & second_shades)}"
                        )

    for state, shades in colors.items():
        if len(shades) > 1:
            problems.append(
                f"diagram state {state} renders in {len(shades)} colors across the dashboard: {', '.join(sorted(shades))}"
            )

    return problems


def mixed_colors(results: list[dict]) -> list[str]:
    """Return a problem for each badge label that renders in more than one color anywhere on the dashboard."""

    seen: dict[str, dict[str, str]] = {}

    for result in results:
        for badge in result["colors"]:
            seen.setdefault(badge["label"], {}).setdefault(
                badge["color"], f"{result['width']}px {result['page']}"
            )

    return [
        f"label {label} renders in {len(colors)} colors: "
        + ", ".join(f"{color} on {where}" for color, where in colors.items())
        for label, colors in seen.items()
        if len(colors) > 1
    ]
