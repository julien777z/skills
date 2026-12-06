---
description: Apply when changing Python dependencies, project configuration, package layout, or test setup.
alwaysApply: false
paths:
- pyproject.toml
- poetry.lock
- '**/requirements*.in'
- '**/requirements*.lock'
- '**/requirements*.txt'
- '**/*.py'
---

# Poetry Project Rules

## Dependencies

- Poetry with PEP 621 `[project]` metadata; never legacy `[tool.poetry]` metadata or dependency
  tables.
- Runtime dependencies in `[project.dependencies]`; Python test and repository-automation
  dependencies in the root `[dependency-groups].test` group with the root lockfile; other
  development dependencies in `[project.optional-dependencies].dev`; console entry points in
  `[project.scripts]`. No nested requirements manifests for test or automation directories.
- Every package name goes in `[project.dependencies]`; `[tool.poetry.dependencies]` only adds a
  path, Git or URL source. A package listed only there is not installed.
- Never repair an environment with `pip install`: fix the manifest, regenerate the lock, run
  `poetry install`.

## Poetry Version

- Run the newest stable Poetry everywhere; CI installs it unpinned. Every command that writes or
  checks the lock (`lock`, `add`, `remove`, `update`, a bump script) runs the newest release read
  from PyPI at the time, never memory or the local install:
  `pipx run --spec poetry==<newest> poetry lock`. An older Poetry can reject the hash a newer one
  wrote.
- A change that writes or checks the lock first drops every Poetry pin (version file, CI setup,
  image build) that has no failure comment.
- Hold Poetry back only when an install or test shows the newest failing: pin the last working
  release with that failure in a comment beside the pin, and drop it once a newer release works.
- Before pushing a changed lock, run `pipx run --spec poetry==<newest> poetry check --lock` (the
  held release where a hold stands). Any lock command written into a plan or brief names its release
  the same way; bare `poetry` runs whatever is installed.
- A container build installs from the committed lock; one that runs `poetry lock` first installs the
  newest (or held) Poetry.

## Python and Tooling

- Require Python 3.12+ and run the newest stable release the project works with. A library
  published beyond the owner's projects takes the widest feasible `requires-python`, minimum 3.11.
- The `requires-python` upper bound is the version the project actually runs; Black formats for the
  newest version the range admits and warns when that exceeds the interpreter.
- pytest with automatic asyncio mode (so no `@pytest.mark.asyncio` on `async def test_...`); Black,
  not Ruff, for formatting, with targets inferred from `requires-python`.
- Strict Pyright, except where the Python is only tooling for a project in another language (build,
  test and publishing scripts beside a game or site): that gets no type checker.
- One line length, shared by every tool that wraps or measures lines.
- Configure logging centrally.
- `[build-system]` goes last in `pyproject.toml`:

```toml
[build-system]
requires = ["poetry-core>=2.0.0"]
build-backend = "poetry.core.masonry.api"
```

- Local workflow: `poetry install`, `poetry run black .`, `poetry run pyright` where configured.
  Run tests through the repository's own test-runner entry point when it has one; bare `pytest`
  reaches only what default collection finds.

## Layout

- Prefer focused modules under `clients/`, `services/`, `models/` and `core/` over monoliths.
  Services may be plain functions.
- Tests are small and readable, using pytest and pytest-asyncio.
- Generate no Markdown documents beyond the existing ones unless the user asks.
