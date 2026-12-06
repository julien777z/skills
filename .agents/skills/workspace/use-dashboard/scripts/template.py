import hashlib
import os
import re
import shutil
import subprocess
import tempfile
import time
from datetime import timedelta
from pathlib import Path
from typing import Final

from models import NodeBuild, TemplateCache, TemplateSources, ToolStep
from page import VERSION_STAMP

SOURCES: Final[TemplateSources] = TemplateSources(
    spec_app="app",
    app_entry=Path("src") / "App.tsx",
    skipped=frozenset({"node_modules"}),
)

CACHE: Final[TemplateCache] = TemplateCache(
    directory="use-dashboard",
    prefix="template-",
    retention=timedelta(days=30),
)

BUILD: Final[NodeBuild] = NodeBuild(
    minimum_node=20,
    version_pattern=re.compile(r"v(\d+)\."),
)

TIMEOUTS: Final[dict[ToolStep, timedelta]] = {
    ToolStep.INSTALL: timedelta(minutes=10),
    ToolStep.BUILD: timedelta(minutes=2),
    ToolStep.CHECK: timedelta(minutes=10),
    ToolStep.DOWNLOAD: timedelta(minutes=1),
}


class TemplateError(RuntimeError):
    """Raised when the page template cannot be built on this computer."""


def web_dir() -> Path:
    """Return the shared web workspace bundled beside the scripts."""

    return Path(__file__).resolve().parent.parent / "resources" / "web"


def cache_dir() -> Path:
    """Return the folder the renderer caches into, under XDG_CACHE_HOME when it names an absolute path."""

    root = Path(os.environ.get("XDG_CACHE_HOME", ""))

    if not root.is_absolute():
        root = Path.home() / ".cache"

    return root / CACHE["directory"]


def skipped_names(directory: str, names: list[str]) -> set[str]:
    """Return the names a build leaves out of directory: build output, and the spec app in the shared sources."""

    top = Path(directory) == web_dir()

    return {
        name
        for name in names
        if name in SOURCES["skipped"] or (top and name == SOURCES["spec_app"])
    }


def source_files(root: Path) -> list[Path]:
    """Return the source files under root that a build copies."""

    files: list[Path] = []

    for directory, subdirectories, names in os.walk(root):
        skipped = skipped_names(directory, subdirectories)
        subdirectories[:] = [name for name in subdirectories if name not in skipped]
        files += [Path(directory) / name for name in names]

    return sorted(files)


def source_fingerprint(app_dir: Path, icon: str) -> str:
    """Return a short hash of the shared web sources, the app's sources and the icon."""

    digest = hashlib.sha256()

    for root in (web_dir(), app_dir / "src"):
        digest.update(b"\0root\0")

        for path in source_files(root):
            digest.update(path.relative_to(root).as_posix().encode())
            digest.update(b"\0")
            digest.update(path.read_bytes())
            digest.update(b"\0")

    digest.update(b"\0icon\0")
    digest.update(icon.encode())

    return digest.hexdigest()[: VERSION_STAMP["length"]]


def tool(name: str) -> str:
    """Return a build tool's full path; Windows needs it to run npm's .cmd shim without a shell."""

    path = shutil.which(name)

    if path is None:
        raise TemplateError(
            f"the dashboard page is built with Node.js {BUILD['minimum_node']} or newer and npm, "
            f"and `{name}` is not on PATH"
        )

    return path


def run(command: list[str], cwd: Path, timeout: timedelta) -> str:
    """Run one build step, turning its failure into a TemplateError that carries the tool's own message."""

    with (
        tempfile.TemporaryFile("w+", encoding="utf-8") as stdout,
        tempfile.TemporaryFile("w+", encoding="utf-8") as stderr,
    ):
        try:
            subprocess.run(
                command,
                cwd=cwd,
                check=True,
                stdout=stdout,
                stderr=stderr,
                timeout=timeout.total_seconds(),
            )
        except subprocess.CalledProcessError as error:
            stderr.seek(0)
            stdout.seek(0)

            raise TemplateError(
                f"`{' '.join(command[1:])}` failed: {(stderr.read() or stdout.read()).strip()}"
            ) from error
        except subprocess.TimeoutExpired as error:
            raise TemplateError(
                f"`{' '.join(command[1:])}` did not finish within {timeout}"
            ) from error

        stdout.seek(0)

        return stdout.read()


def build_template(target: Path, app_dir: Path, icon: str) -> None:
    """Install the pinned packages and build the app's template into target, in a private scratch copy."""

    node = tool("node")
    npm = tool("npm")

    version = BUILD["version_pattern"].match(
        run([node, "--version"], web_dir(), TIMEOUTS[ToolStep.BUILD]).strip()
    )

    if version is None or int(version.group(1)) < BUILD["minimum_node"]:
        raise TemplateError(
            f"the dashboard page needs Node.js {BUILD['minimum_node']} or newer; `node --version` is too old"
        )

    with tempfile.TemporaryDirectory(dir=target.parent, prefix=".build-") as scratch:
        workspace = Path(scratch) / "web"
        output = Path(scratch) / "dashboard.html"

        shutil.copytree(web_dir(), workspace, ignore=skipped_names)
        shutil.copytree(
            app_dir / "src",
            workspace / SOURCES["spec_app"] / "src",
            ignore=skipped_names,
        )

        run(
            [npm, "ci", "--no-audit", "--no-fund", "--loglevel=error"],
            workspace,
            TIMEOUTS[ToolStep.INSTALL],
        )

        run(
            [
                node,
                str(Path("node_modules") / "typescript" / "bin" / "tsc"),
                "--noEmit",
            ],
            workspace,
            TIMEOUTS[ToolStep.BUILD],
        )

        run(
            [
                node,
                str(Path("node_modules") / "@biomejs" / "biome" / "bin" / "biome"),
                "check",
                ".",
            ],
            workspace,
            TIMEOUTS[ToolStep.BUILD],
        )

        run([node, "build.mjs", str(output), icon], workspace, TIMEOUTS[ToolStep.BUILD])

        output.replace(target)


def remove_unused(cache: Path) -> None:
    """Delete templates no render has used for a while, and scratch builds and installs older than every timed step together."""

    now = time.time()
    abandoned = sum(TIMEOUTS.values(), timedelta())

    for template in cache.glob(f"{CACHE['prefix']}*.html"):
        try:
            if now - template.stat().st_mtime > CACHE["retention"].total_seconds():
                template.unlink(missing_ok=True)
        except FileNotFoundError:
            continue

    for scratch in cache.glob(".build-*"):
        try:
            if now - scratch.stat().st_mtime > abandoned.total_seconds():
                shutil.rmtree(scratch, ignore_errors=True)
        except FileNotFoundError:
            continue


def page_template(app_dir: Path, icon: str) -> str:
    """Return the app's page template, building it with Node the first time this computer needs this version."""

    if not (app_dir / SOURCES["app_entry"]).is_file():
        raise TemplateError(
            f"{app_dir} must hold {SOURCES['app_entry'].as_posix()} exporting App({{ data }})"
        )

    cache = cache_dir()
    target = cache / f"{CACHE['prefix']}{source_fingerprint(app_dir, icon)}.html"

    if not target.exists():
        cache.mkdir(parents=True, exist_ok=True)

        build_template(target, app_dir, icon)

    target.touch()

    remove_unused(cache)

    return target.read_text(encoding="utf-8")
