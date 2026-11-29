---
name: use-browser
description: Show the task's current browser page or open a new preview, or operate a browser — by default the agent's persistent browser, headless during agent-only work, and the harness's or an MCP browser only when the user asks for it or gives a specific URL to inspect or debug — to open websites, fill forms, click, take screenshots, extract data, test web apps, QA and bug hunts, sign in, or automate Electron apps and Slack. Use whenever a task opens, shows, reloads or controls a browser page, before selecting a browser or binding a task tab, and when a browser or app surface reports an inventory or availability error.
short_description: 'Operate a browser or show the user the page in its current browser.'
allowed-tools: Bash(agent-browser:*), Bash(npx agent-browser:*)
---

# Use Browser

Honor a browser the user explicitly names for the current operation. If it lacks the required
account, use its supported sign-in route or report the blocker. A request to show an ongoing
browser task inherits its browser. A separate preview selects its own browser.

## Dependencies

- `agent-lock`

## Showing A Page From The Agent's Browser

When the user asks to open or show a page already being used in the agent's managed
Chrome or Chromium, show its task tab in that browser's own visible window. This applies
to sign-in, error inspection, and any interaction the user needs to take over. Resolve this
continuation before selecting a browser for a new preview. An attached desktop app stays on
its existing route.

Use a desktop the user can access. A headed window on a private virtual display cannot
serve the handoff. If the browser is already visible, select the task tab and bring its window
forward. For a headless task, check that the current page and the step the user needs can be
restored before restarting. Keep the headless session running and report the blocker if the
display is inaccessible or the current document state would be lost. Otherwise capture the
task tab's current URL privately, relaunch with `--headed` and the same `main` profile, and reopen
the task page if needed.

Verify that the accessible window shows the intended page and interaction state. Leave it
open while the user needs it. When the user finishes or hands control back, return the
`main` session to headless before further agent work. Do the same if agent-only work finds
`main` already headed with no active handoff. Under the browser lease, confirm the task page
and required state can be restored and coordinate with other task-tab owners before closing.
If a restart would lose required state or interrupt another handoff, preserve the running
session, report the blocker, and pause browser work until the restart is safe. Otherwise
save the task tab's URL privately, close the headed session, and reopen the page with the
same persistent profile and `--headed false`. Rebind the task tab and verify the signed-in
state or the result of the user's action.

## Showing A Local Page

For a new local preview, including a served page or an HTML file the agent wrote,
such as a rendered dashboard. A `file://` preview needs the selected browser on the machine that holds
the file; when it is not, such as a cloud session, serve the page to that browser instead.

Open the page in a task tab in the user's browser, selected and bound as **Selecting And Binding
A Tab** says for the user's browser. If a task tab already shows it, reload that tab. Bring the
preview to the front only when the user asks to see it. If that browser cannot load the file, use
a local URL served to it or report the preview blocker.

## Operating A Browser

- **The agent's own browser is the default.** Use it for public pages, local stacks, walkthroughs,
  screenshots, recordings, QA and test-account sign-in. Use headless for agent-only work.
  Show the browser when the user asks to see it or needs the visible window to complete a
  step the agent cannot do, such as signing in. Follow **Showing A Page From The Agent's
  Browser** for the handoff and return to headless. Install it with
  `npm i -g agent-browser && agent-browser install` and read `agent-browser skills get core`
  before first use. The user's personal browser profile belongs to the user's browser route.
- **Electron desktop apps and Slack**: the agent launches the app itself where it opens no window
  on the user's desktop, such as an isolated runner or a virtual display, with a DevTools port on
  127.0.0.1 (`--remote-debugging-port=<port>`) and a test profile and test data where the app takes
  them, and binds it as the task's named session below with
  `agent-browser --session <name> connect <port>`, as `agent-browser skills get electron`
  describes. Where no such place exists, the step is blocked as below. Launching it on the user's
  desktop, or attaching to an instance they already run, such as their signed-in Slack, needs their
  request, and is then attached the same way.
- **The harness's browser control or an MCP browser is used only when the user asks for it, or
  gives a specific URL to inspect or debug.** Then connect to their existing browser and the
  relevant profile, as **Selecting And Binding A Tab** says for the user's browser. In Codex, when
  the user names Chrome, an `@Chrome` mention included, or the task selects their existing Chrome
  session, use the bundled Browser plugin's Chrome backend and follow the plugin's setup and Chrome
  troubleshooting for the selected profile. If that backend stays unavailable after supported
  recovery, report the plugin blocker and continue independent work. On that backend, never enable
  or request Chrome remote debugging, attach a debugger or automation CLI to Chrome, launch a debug browser,
  or substitute another browser or backend for that operation.
- If the selected agent browser cannot run, report the blocked step with its error and continue
  any work that can be verified independently. Never move to the user's browser or a harness
  preview, or ask the user to show or keep a window open, unless they asked for that route.

## Selecting And Binding A Tab

Bind the task's browser before reading, navigating or interacting.

In the agent's browser:

- Every agent-owned Chrome or Chromium operation in `agent-browser` uses the session and
  persistent profile named `main`. Use the absolute profile directory
  `$HOME/.agent-browser/profiles/main`. Pass both selectors on every command, directly or through
  `AGENT_BROWSER_SESSION` and `AGENT_BROWSER_PROFILE`. Pass `--headed` only on commands for
  an active visible handoff, including closing that session. Use `--headed false` for agent-only
  commands so inherited settings cannot relaunch a visible window. The profile directory retains
  extensions and site data across launches. Task names belong on tabs. If the persistent profile cannot be used,
  report the blocker.
- Acquire `agent-lock` with key `agent-browser/main` on the browser host before controlling
  the session. Keep the lease while using the browser and while waiting for the user to hand back
  control. Open a task-owned tab and record its stable target ID from `tab list --json`. Filter
  inventory locally to the binding metadata before returning any output. Select and verify that
  target before acting, including after reconnecting. If a restart lost it, reopen the task page
  in `main` and record its new target ID. Leave other tasks' tabs alone, and coordinate any
  browser-wide restart with their owners.
- Keep headers, credentials, request routes, init scripts and emulation overrides scoped to
  the task. A new tab can inherit session-wide settings. Restore temporary shared settings
  before releasing the lock. Use a session-wide setting only when you can restore it without
  interrupting other tabs.
- Send each step that carries a secret, such as the `open` of a one-time sign-in link or the
  `fill` of a one-time token or a password, to `agent-browser batch` as JSON on standard input and
  discard its standard output, which echoes an opened URL, so no secret reaches a command's
  arguments or a transcript. This holds for every session the agent drives, an app it launched and
  attached included.

In the user's browser:

- Inventory browser metadata and select the user's existing browser and relevant profile. Leave
  unrelated tabs and groups alone.
- For the bundled Chrome backend, name the session and open a task-owned tab through the plugin.
  If the user explicitly tags an existing tab, follow the plugin's tab-claiming procedure.
- For other routes, create a dedicated task tab group and open task-owned tabs in it, in the
  background when supported.
- Bind each action and observation to the intended tab's stable ID. Verify the binding after
  reconnecting or switching. A CLI attached to their browser acts on the task tab only once bound
  to its ID; its named session alone selects no tab. If tab creation, claiming or binding fails,
  follow recovery for the selected route or report the blocker.

In either browser:

- Treat an inventory or availability error as scoped to the surface it names. A native-app lock or
  failure does not block browser automation, and a browser failure does not block terminal or API
  work. Before reporting a task blocked by a surface warning, inspect the requested surface
  directly and retry its normal recovery path.
