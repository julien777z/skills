---
name: run-site
description: Start an application stack, repair startup blockers, and inspect a visible change rendered before reporting it. Use before a walkthrough or rendered inspection, when services aren't running, a page is behind sign-in or bootstrap blocks work, before container work, and before resetting local or disposable data.
short_description: 'Start the stack and inspect visible changes rendered.'
---

# Run Site

## Principles

- **A change a reader sees rendered** (page, panel, layout, copy, states) is inspected rendered
  before it is reported done, in every environment, however small. Tests, type checks and a clean
  build never replace this. It follows the push rather than holding it.
- A change confined to a component's own markup, styles or input handling may be inspected by
  rendering the shipped component, with its real styles, on a page you build, once the startup
  command ran and the stack still can't start only for credentials the session lacks. A change
  reaching data, sign-in, routing, the server or surrounding layout needs the real page.
- A change no page shows (route, middleware, request shape) is verified by requests against the
  running stack, allowed and refused cases, reading each status, header, redirect and body. A pure
  rewording is verified by finding the new text in the build and the old text nowhere.
- Tests or runs that open windows or apps run headless or isolated, never taking focus on the user's
  desktop; ask first when that is impossible.
- Record the walkthrough only in a cloud execution environment (where the agent runs, not the app's
  address) or when the user asks for browser work.

## Start and verify the stack

- Detect which repositories are checked out (this one and siblings). Backend only: start it, check
  health, exercise the API. Frontend only: drive it as far as it goes. Both: backend first. Never
  fail because one is absent; say what didn't run.
- Read startup commands, ports, health probes and recovery from each repository's tooling and
  README, run the owning startup command, and check real readiness. Never decide the stack is out of
  reach without running it.
- On macOS use OrbStack when installed, whatever the Docker context; pass `DOCKER_CONTEXT` to
  launchers. Never fall back to Docker Desktop.
- Fix a startup failure in the owning bootstrap code, never with a one-off command. Setup must run
  from a bare shell (fresh clone, nothing installed or exported), use no absolute or machine paths,
  and let live session environment values win over checked-in defaults. "Run this first" is a
  defect to fix.
- Keep secrets out of logs. Common causes: a checked-in placeholder shadowing the environment
  (401s); unprovisioned schemas; a page off `localhost` (no `crypto.subtle`); a proxy resetting TLS.

## Local data and resources

- Local databases, containers, caches, their records, scenario commands, test accounts and seeds,
  and non-production data the project marks disposable: repair, reset or reseed as the work needs
  and report it; never ask.
- Production data, records other people own and shared remote environments stay with the user.
  Never stop a resource another run is using.
- Before the first command that can start a resource, record running containers in every Docker
  context. Record each stack, server, tunnel or process you start, with its ports, in the task
  notes. Only what you recorded or labeled is yours; never stop an unattributed container.
- Stop what you started once its verification passes and before reporting (the repository's
  teardown, else `docker compose -p <project> down` only when every container in that project is
  yours; otherwise stop your containers by name), then re-read every context and probe its
  ports. Leave running what you found running, what the outcome deploys, and what the user asked
  to keep.

## Walk the change

- Use the browser `use-browser` selects. Drive the local production build, never a dev server or the
  deployed site. Snapshot after every navigation.
- Reach states with the repository's scenario command, never by hand-seeding; a new state adds its
  scenario in the same change. Reach provider-dependent states through provider modes, never a live
  call with real credentials.
- Sign in through the normal flow with the test identity the repository names, as each role the
  change reaches; prefer a one-time link. Keep secrets out of arguments and transcripts as
  `use-browser` says. Never read saved passwords, cookies, local storage or session files. Never
  bypass the sign-in wall (preview route, stub, widened public matcher); if sign-in can't complete,
  report the walkthrough as not done.
- Operate the touched control with real input on every page that mounts it, read the resulting
  state, and reload where it persists. Read the request's result back through the API or database;
  a health check proves only that the process is up.
- Read the changed page against the interface rules and a comparable flow; a violation is a defect
  unless the user approved it.
- A frontend change reading a new route or field is walked again against an API without it: each
  failing section shows its own error, the rest works, nothing refetches or reloads in a loop.
- Anything wrong the run shows (failed request, console error, lost value, broken layout) is a
  defect: find its cause, fix it, re-run the step.
- Send captures as made via `share-media`: the changed view, each width, the API-less run, each
  defect with its fix, the recording when owed. Report the widths and whether the
  API-less run happened.

## Widths and full-page captures

When layout can move, walk 1280, 1536 and 2000 px (and phone width): no sideways scroll, everything
touched usable. Other states: one capture at 1280. Always capture the full page height.
