---
name: run-site
description: Bring an application stack up and repair startup blockers. A change a reader sees rendered is inspected rendered before it is reported, in every execution environment, using the browser selected by use-browser; the full recorded walkthrough applies in cloud execution environments and whenever the user asks for browser work. Use before planning, recommending, delegating or performing browser walkthroughs or rendered UI inspections, when a page is behind sign-in, when services are not running, when a bootstrap or environment problem blocks local work, or when asked to show that the app works. Use before starting container-backed work, to select the local container runtime, and before repairing, resetting or reseeding a local stack, its records or the development data of a disposable non-production deployment.
short_description: 'Start an application stack and perform browser verification where applicable.'
---

# Run Site

Start and verify the stack within the requested scope. Wherever the change is visible on a page,
the cloud walkthrough under **Principles** delivers screenshots and a recording showing signed-in
functionality, and a local inspection delivers its captures; a change no page shows is verified by
request checks, with no capture.

## Dependencies
- `scope-of-change`
- `share-media`
- `use-browser`
- `proton-pass`
- `test-fixture`
- `subagent-matrix`
- `session-ledger`

## Principles

Use `use-browser` for browser control through its supported route. Apply `test-fixture` to any tests the scenario adds or updates.

- Select browser verification before starting its stack, browser or sign-in prerequisites. When
  a plan shown to the user includes a check that needs the real screen and its stack or sign-in
  needs a credential neither the environment nor `proton-pass` supplies, the need is established
  then, and its request goes out with the plan, so the wait overlaps implementation.
  **A change whose effect a reader sees rendered — a page, a panel, a layout, its copy or its
  states — is looked at rendered before it is reported done or ready for review, in every
  execution environment.**
- Use the browser and tab selected by `use-browser`. A local walkthrough skips the recording
  unless the user asks for one.
- **The inspection covers what the change can affect, and its route follows from that.** A change
  confined to a component's own presentation or interaction — its markup, styles, input handling —
  whose behavior does not depend on the page's data, sign-in, routing or server is inspected by
  rendering the shipped component, from the real package with its real styles, on a page the agent
  builds, when the startup command has run, its repairable blockers are fixed, and the stack still
  cannot start or sign in only for credentials or services the session lacks. That page is the
  inspection, not a workaround: report it as checked, and ask the user for no credential or service
  it would not use. A change that reaches the page's data, sign-in, routing, server or its layout
  around the component needs the real screen.
- The full walkthrough below, with its recording, applies when the agent executes in a cloud
  environment. Classify the agent's execution environment, not the application's address: a cloud
  agent checking a service on localhost still follows the cloud requirement. Browser work the user
  explicitly requests, including debugging or verification, applies in either environment;
  reference material, ordinary implementation or plan approval, and delegated reviewer requests do
  not supply that direct user request.
- Setup is agent-agnostic. Any agent must be able to run it, so never hard-code an absolute path,
  a home directory, a machine-specific port, or an assumption about which agent is running.
  Resolve the repository root from the script's own location and read every other path from there.
- When something is not running, fix the owning startup/bootstrap implementation rather
  than working around it with one-off commands in the session. A fix that lives only in a
  transcript is not a fix.
- Values injected into the agent's session (runtime credentials and proxy variables) are not present
  when the environment's own bootstrap runs. Anything depending on them must stay re-runnable and
  must let the live environment win over checked-in defaults.
- **Every command the setup path runs must work from a bare shell** — a fresh clone, no prior
  install, no environment loaded, nothing already running. Setup cannot depend on the state it
  exists to create. Concretely: a bootstrap command must not need a console entry point that only
  a prior install registers, and must not import anything that reads the application's runtime
  settings, because those settings are the thing being configured. Resolve the environment inside
  the command instead of requiring the caller to have exported it.
- **When you find one of these, fix it — do not report it as a caveat.** "Run this other thing
  first" is the defect, not the workaround. A setup step with a documented precondition is a setup
  step that will fail for whoever does not read the document.

## Local Stacks And Development Data

- **Local stack resources are disposable, and repairing them is part of the work, never a question
  for the user.** Local databases and their migration state, Redis, Docker containers, volumes,
  networks, images and the daemon itself can be repaired, reset, dropped or recreated whenever the
  task needs them working. A database stuck on a revision a branch has since regenerated, a stale
  cache, a wedged container: fix it and carry on. The same holds for each of these:
  - **The records a local stack holds:** create, edit, reset, reopen or convert them whenever the
    work needs them in a given state — a test account to sign in with, a submission held in review
    to show a banner, a record a new rule no longer accepts — as the repository's data policy says,
    report what was done, and never put the choice to the user.
  - **The tooling that brings a local stack to a state:** a scenario command, the test accounts and
    records it creates, and what each scenario seeds are added, changed or redesigned as the work
    needs, never put to the user in a plan, a question or a gate's remedy, and never a product
    choice, since no user of the product meets them.
  - **What the session's own work leaves behind when disk, memory or a port runs short:** build
    caches and the leases and snapshots holding them, stopped containers, orphaned processes and
    build output.
  - **Development data in a non-production deployment**, when the project's guidance or its release
    stage marks it disposable: an unreleased product's staging saves, its test profiles and
    accounts, and the records a staging environment holds for its testers are reset, converted or
    recreated whenever the work needs them, such as a test save that no longer loads after an
    item's ID changed, then reported, never put to the user.
- **The limits on that rule:**
  - **A resource another run is actively using is never stopped**, such as a test runner holding
    the stack's lock. Wait for it or use a separate resource. A route that limit rules out, such as
    restarting a daemon a running test still uses, leaves narrower ones, such as removing only the
    leases, records or processes the session's own work created; recovery is exhausted, and
    reported as a gate, only once no route remains. A resource the session started that another
    run still uses when the session ends is stopped once that run releases it, the session waiting
    for the release, or handed to the session's own coordinator or worker named in that run's brief
    or ledger record, never to a run outside the session.
  - **Production data, and records real users or other people own, stay with the user.**
  - **Deployed and shared remote environments are otherwise not local**; `test-fixture`'s **Running
    Tests Safely** governs a verification or test write sent to one.
- **Stop what the session started before its work is reported done.** Each resource the session or
  its workers start is stopped once the verification that needed it has passed, and before the
  task's final report or a handoff.
  - **First read.** Before the session's first command that can start one, a test suite, scenario
    command or launcher included, record the containers running in every Docker context.
  - **Record** each container stack, Compose project, dev or preview server, tunnel, background
    process and container engine the session starts, with its command and published ports, in the
    task's private ledger through `session-ledger`, one a command brings up as a side effect
    included, as soon as the command that started it returns. A session with no ledger yet creates
    one as `session-ledger`'s **Storage** says; a record kept only in the reply or the report is no
    record.
  - **What counts as the session's:** what the ledger records, a container carrying a run label the
    session's command set, and, in a worktree the session created or alone uses, a container
    missing from the first read whose Compose `working_dir` or config-file labels resolve inside
    it. Nothing else does, timing and a shared project name included; with no first read, only the
    ledger and run labels count, and an unattributed container is reported, never stopped.
  - **Stop** it with the repository's own teardown command where its tooling names one, otherwise
    `docker compose -p <project> down` or ending the process, once every container of that project
    is the session's; otherwise stop only the session's own containers. A project the tooling keeps
    between runs on purpose is stopped with `docker compose -p <project> stop`. An engine the
    session started beside the selected one is quit only when the final read shows it hosts
    nothing but the session's own resources.
  - **Final read** in every Docker context `docker context ls` lists, and a probe of every port each
    stopped stack or server published, read from the ledger or, where it holds none, from the
    stack's compose file or `docker port`: nothing the session started is still running, and the
    report states both reads.
  - **What stays running:** what the session found running or does not own; a host service the
    task's own outcome deploys to stay up for the machine, recorded as that outcome, since a restart
    policy in a compose file never makes a stack one; what an owning skill keeps warm, such as an
    emulator or a language server; what the user's request asks to be left running, with their words
    recorded as its evidence; and a resource another run still uses, under the active-use limit
    above.
  - A worker states each resource it started in its report's `RESOURCES` line.

## Work out which repositories are present

A stack can span repositories, such as a backend and a frontend, and any may be absent. Detect what is checked out — from this repository's root and its sibling directories —
and scale the work to match:

| Present | What to do |
|---|---|
| Backend only | Start the services, verify the health and API documentation endpoints its tooling names, exercise the API directly |
| Frontend only | Serve the site and drive the UI as far as it goes without a live API, through the inspection **Principles** selects |
| Both | Start and verify both, then perform the walkthrough or local inspection **Principles** selects |

Never assume the other repository exists, and never fail because it does not. Name whatever did not
run, and why, beside the result.

## Start and verify the stack

Read each present repository's startup and schema-provisioning commands, services, ports, health
probes, log locations, and recovery facts from its startup tooling — the command, its help output
and the README — and the rules its project guidance sets.
Start the backend first when both are present. Run the owning startup command with the authorized
environment and inspect actual readiness. Reuse healthy dependencies; repair the startup owner rather
than relying on an unrecorded workaround. Never conclude the stack is out of reach by reasoning about
what it probably needs: run the startup command and let it fail first.

If Docker is required, inspect its current state and use the host's supported startup procedure; a
restored snapshot restores files, not a running daemon. Check ownership before touching existing
services; a running container does not prove another test is active. Keep secrets out of logs and
preserve configured ports.

- **Use OrbStack for local containers when it is installed.** Before starting container-backed
  work for any application on macOS, check whether OrbStack is installed even if the current Docker
  context points elsewhere. Start OrbStack if it is stopped, then verify that Docker can reach its
  engine. Use the OrbStack context for Docker and Compose. Pass it through `DOCKER_CONTEXT` when an
  application launcher invokes those commands, then verify the containers are running in OrbStack.
  If its engine is unavailable, diagnose startup and context selection without falling back to
  Docker Desktop. When OrbStack is absent, follow the host's configured container runtime.

| Symptom | Likely cause | Fix at the owner |
|---|---|---|
| Every authenticated request returns 401 | A checked-in placeholder shadowed the real value from the session environment | Make the environment win over the dotenv layers; read the running process's environment to confirm |
| A service starts but every query fails | The database has no schemas | Run schema provisioning before launch and read its output for the failing service |
| A module is missing at import though the manifest names it | It is declared where the package manager does not install it | Declare it in the manifest's install list, regenerate the lock, and install; never patch the environment by hand |
| A setup command reports missing settings before doing anything | It imports something that builds the application config at import time | Import only what build tooling needs, and keep a test guarding it |
| A `run`-style script reports command not found | Its entry point is registered only by an install that has not run since | Invoke bootstrap commands as modules so they need no registration |
| A dependency service refuses connections | It is not in the started set | Start it through the launcher's service selection |
| The browser reaches loopback but no external host | The egress relay accepts only HTTPS CONNECT tunnels | Bypass the proxy for loopback in the browser configuration |
| The browser fails with a connection reset where `curl` succeeds | An inspecting proxy resets the browser's TLS 1.3 handshake | Cap the browser's TLS version in its configuration; never read this as no browser egress |
| Signed in, but mutations no-op and the console reports a cookie failure | The page is not a secure context, so `crypto.subtle` is undefined | Serve and browse on `localhost`, not a wildcard bind address |
| A click reports success and no request follows | The ref resolved but the event never reached the handler | Click the element through `eval` and confirm the request in the service log |

## Prove it works in a browser

### When a walkthrough is owed

After selecting browser verification under **Principles**, perform the following walkthrough
where it applies. Passing tests, type checks, and a clean build show the code runs, never what the
reader meets, and do not replace it. A change that can alter what a page shows — new or reordered
UI, layout or spacing, a component's props or state, a hook, a redirect or an auth round trip the
reader sees — is walked end to end before it is reported done, however few lines it took, apart
from a change confined to a component's own behavior that **Principles** lets the agent check on a
page it builds; the walkthrough follows the push rather than holding it. **A change no page shows
is verified by request checks, with no capture or recording**: for a route, middleware or the shape
of a request, make the requests the change affects against the running stack, allowed and refused
cases alike, and read each status, header, redirect target and body against the intended behavior;
the report states those requests and results in words. It is captured only when the user asks. An
edit that provably cannot reach behavior — rewording text already rendered in its existing slot, a
comment, prose in Markdown — is verified by reading it and by finding the new text in the build
output and the old text nowhere in the tree. Judge by what the edit touches, not how small it looks:
moving text into a shared constant stays a copy change only while every call site keeps its slot. Where a component has no surface in the running app,
say so and name what only a harness rendered.

### Scenarios

Where the repository provides commands to start an isolated stack instance, bring it to a named
state (a scenario) and capture pages, the walkthrough reaches its state with the scenario command
and captures with the capture command, as its tooling and README name them, never by seeding records by
hand; the control the change touches is still operated as **Drive the change** says. A list of
pages the capture command reads holds only the pages the change reaches. A long capture list can
go to a capture worker at the capability `subagent-matrix` names for one, and every image it
returns is read whole before it is used.

**The scenario command grows with the product.** A change that adds a state a person would want to
test — a new status, a flow step, a kind of record a page shows — adds its scenario, with its tests,
in the same change, and a change that alters a state updates its scenario. A walkthrough that needs
a state no scenario reaches adds that scenario rather than seeding it by hand. A state that rests
on a third-party provider's answer, such as a model's verdict, is reached through the repository's
provider modes or by the scenario recording it through the operations the product uses, never by a
live call with real credentials. The agent designs
each scenario and the test accounts and records it needs, and never puts that design to the user.

### Sign in

Use the repository's normal sign-in flow and the test identity, tenant, fixtures, provider modes,
and persistence checks its tooling, seed configuration and README name. **Walk the change as each kind of user whose
pages it reaches**, signing in with the identity its seed configuration or README names for each role: one role's
walkthrough says nothing about what another sees. Where the repository provides a one-time sign-in
link or token, sign in with it and leave the identity's password alone. Use those facts exactly and
reuse what exists: never invent a test identity or turn a provider fixture into a generic workflow.
**Never work around the sign-in wall for a change that reaches the screen behind it**: a preview
route, a stubbed page, a component mounted where it does not ship, or a widened public-route matcher
proves the component renders and nothing about the screen a user reaches. A change confined to a
component's own behavior is the exception **Principles** names: its rendered page is the check. If
sign-in genuinely cannot complete for a change that needs the real screen, report the walkthrough as
not done.
Sign in in the browser `use-browser` selected, keeping passwords and one-time tokens out of
command arguments and transcripts. In the agent's browser, send each step that carries a secret
as `use-browser` says, the test identity's password taken from the source `proton-pass` names for
it. Reuse a sign-in only when it is the required identity. In the user's
browser, use the harness's credential entry or handoff route, and reuse an available signed-in
session of the required identity. Never read saved passwords, cookies, local storage or session
files.

### Drive the change

- The final walkthrough drives the **local** production build the startup command serves, never a
  dev server and never the deployed domain: prefetching, caching, and middleware behave differently
  under a dev server, and a deployed site proves nothing about this checkout. The component page
  **Principles** allows renders the shipped package's build output, served however that page needs.
  Interim captures while the work is in flight may come from dev servers. Snapshot after every
  navigation; refs do not survive it.
- **Operate the control the change touched, not the page that holds it**, with real input events on
  every screen that mounts it, or on the page the agent builds for a change **Principles** confines
  to a component, then read the state it was meant to leave — where the element landed,
  what the field holds, whether the list closed up — and reload where it persists something. A drag
  is several moves, not one jump: press, move through the points between, release.
- A library doing the work is a reason to exercise it, never an exemption: the arguments handed to it
  and the state handed back belong to the change.
- Distinguish tool success from application success: confirm the intended request happened, then read
  its result back through the documented API or the database rows it created. A health response
  proves the process is up, never signed-in rendering or behavior.
- Read the whole changed screen against the repository's interface rules while it is on screen:
  judge the headings, labels and hints as rendered, whether related controls belong together, and
  whether controls with comparable roles have a consistent shape, spacing and recovery from errors.
  Open a comparable existing flow for each recurring interaction the change adds or moves,
  including how related items are selected,
  changed and removed; compare the placement and editing path as well as the result. A violation is
  a defect the walkthrough found unless the user has approved the departure or the guidance already
  permits it. Where a departure would serve the reader better, recommend it, name the rule, and
  propose its change; keep the departure pending until the user agrees, as the global rules'
  standing-guidance bullet says of design rules.
- A daemon restart can change which browser context a tool controls. Rebind to the task's
  selected browser session or tab through `use-browser` after reconnecting. Preserve task-owned
  context only through the browser's native route when the flow requires it; never export user
  cookies, local storage, or session files.

### Widths and full-page captures

**Widths are for what the change can do to layout.** Walk a screen at several widths — at least 1280,
1536 and 2000 pixels, plus a phone width when the screen is reachable on one — when the change can
move it: an element added, removed or moved, spacing, sizing or responsive rules, or a slot whose
content now runs to a different length. Every other screen and state the change touches — what a
screen shows or permits inside its unchanged layout, such as a permission, a value, or copy in its
existing slot — is walked and captured once, at 1280. Each state is one capture, never one per width,
unless its layout is what changed. At each width walked, confirm the document does not scroll sideways
and everything the change touched is visible and usable. **Capture the full page, always.** A capture
taken while the window is shorter than the page draws fixed chrome such as a sidebar only as tall as
the window, leaving an empty band that reads as a layout bug, so size the viewport to the page's full
height before each capture — the larger of the document's and its scrolling container's scroll
height — and restore it before interacting again. The loop runs over the widths walked for that
state: 1280 alone when its layout did not change.

Use the selected browser tool's viewport and screenshot controls. Restore any temporary viewport
setting when the check ends.

### Without the API changes it relies on

A frontend change that reads a new route, field, or value deploys independently of the API, so walk
every page it touches again against an API without those changes — the deployed API, or those
requests made to fail. A failing request can surface anything, so read the whole page against the
intended behavior: each failing section shows its own explicit error, the rest stays usable, and the
page settles after its first load with nothing refetching, reloading, or navigating on its own. Watch
the network panel for the whole wait. A refetch loop, a blank page, a section shown as empty rather
than failed, an action enabled on data that never arrived, or a mode derived from a missing response
is a defect in the change.

### Defects

Anything the run shows that the product should not do — an error the run did not ask for (a
failed request, an empty section, an error boundary, an unwritten redirect, a console error) or
wrong behavior on screen (a value shown altered or lost, data in the wrong place, a broken
layout) — is a defect the walkthrough found, and `scope-of-change`'s **Encountered Issues** decides
what happens to it. Diagnose it to its cause through the service log, the network response, and the
rendering code, fix it, and re-run the step. The one exception is the failure you induced on the
run above; say which kind each capture shows, since the two look identical.

### Evidence

Record and capture only a change that is visible on a page; a change verified by request checks, as
**When a walkthrough is owed** says, sends none. A local inspection sends its stills as the last
paragraph below says and skips the recording; the cloud walkthrough and one the user asks for
record as follows. Record the flow until the feature is exercised to its end — the form submitted
and its result read back, the item seen in its list, the setting confirmed after a reload. Record
in the selected browser's existing session or tab, preserving its authenticated state, through
that browser's own recording: in the agent's browser, the recording its CLI guide from
`use-browser` gives, and the harness's recording only when the walkthrough runs in the user's
browser. Deliver it with `share-media`. If recording is unavailable, capture stills and report the
recording gap.

Send the recording, where one is owed, and a still of the view the change touched, unasked, plus a
still per width walked, the page with its requests failing, and each defect with the fix that
resolved it — as the run produces them, as `share-media` requires and through it. Captures left on
disk are a walkthrough the reader never saw. The report names the widths checked, whether the run
without the API changes was done, and what the screens were read against.
