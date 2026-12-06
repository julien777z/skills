# Shared Rules

Use these rules in any repository. Open a relevant file from your agent's user-level `rules/`
directory before working in its area. This repository keeps the source files in `.agents/rules/`.
The descriptions also cover work that file patterns alone cannot identify.

| Rule | Read it when… |
| --- | --- |
| `biome.md` | Formatting or linting TypeScript and TSX, or changing `biome.json`. |
| `fastapi.md` | Changing Python routes, dependencies, request handling, or responses. |
| `general-python.md` | Editing Python typing, imports, modules, constants, functions, control flow, or logging. |
| `general-react.md` | Building components, hooks, rendering and events, or Next.js App Router surfaces. |
| `github-workflows.md` | Writing or changing GitHub Actions workflows, actions, or the scripts they run. |
| `github.md` | Working with branches, pull requests, merges, comments, commits, or pushes. |
| `http.md` | Designing or changing HTTP clients, provider calls, server API operations and policy, or response statuses. |
| `poetry.md` | Changing Python dependencies, project configuration, or test setup. |
| `pydantic.md` | Defining Pydantic models and settings, placing or converting models, or changing validation and serialization. |
| `python-boundaries.md` | Changing Python settings, client injection, service layering, dead code and guards, caching, external API calls, or error handling. |
| `python-formatting.md` | Formatting Python code or writing its docstrings and comments. |
| `react-copy-and-forms.md` | Writing interface copy, confirmation dialogs, or forms in React. |
| `react-feedback.md` | Building or changing loading states, refresh, banners, toasts, errors, or status tone in React. |
| `react-layout.md` | Building or changing shared surfaces, page layouts, spacing, responsive behavior, navigation, controls, dialogs, or flows in React. |
| `readme.md` | Writing or editing a README or other reference documentation. |
| `sqlalchemy.md` | Defining tables or relationships, writing queries, or handling sessions. |
| `typescript.md` | Editing types, modules, imports, functions, or external-data boundaries. |

## Verification

- Do not add or maintain tests, test fixtures, test-support modules, test runners, or test CI in this repository, including for bootstrap and tooling code. Validate changes with source checks and temporary, untracked execution checks; do not commit those checks or introduce a replacement test suite.
