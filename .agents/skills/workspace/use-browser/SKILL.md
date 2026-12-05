---
name: use-browser
description: Select and operate a browser — by default the agent's persistent headless browser; the harness's or an MCP browser only when the user asks for it or gives a URL to inspect — to open pages, fill forms, click, capture, test, sign in, or drive Electron apps and Slack; or show the user a task page or a local preview. Use before any browser operation, and when a browser or app surface reports an availability error.
short_description: 'Pick the browser, bind a task tab, and operate it safely.'
allowed-tools: Bash(agent-browser:*), Bash(npx agent-browser:*)
---

# Use Browser

## Selecting the browser

1. A browser the user names for this operation. Showing an ongoing browser task keeps its browser.
2. Otherwise the agent's own browser, `agent-browser`: public pages, local stacks, walkthroughs,
   captures, recordings, QA and test-account sign-in. Headless for agent-only work. Install with
   `npm i -g agent-browser && agent-browser install`; read `agent-browser skills get core` first.
3. The harness's browser or an MCP browser only when the user asks for it or gives a specific URL to
   inspect or debug; then use their existing browser and profile. In Codex with the user's Chrome,
   use the bundled Browser plugin's Chrome backend. On it, never enable remote debugging, attach a
   debugger or automation CLI, launch a debug browser or substitute another backend.

If the selected browser can't run, report the blocked step with its error and continue other work.
Never move to the user's browser or a harness preview, or ask the user to keep a window open,
unless they asked. The user's personal profile belongs only to their own browser route.

An availability error is scoped to the surface it names: a native-app lock doesn't block browser
automation, and a browser failure doesn't block terminal or API work. Retry the normal recovery
before reporting blocked.

## The agent's browser

- Every command uses session and profile `main` (`$HOME/.agent-browser/profiles/main`), passed
  each time directly or via `AGENT_BROWSER_SESSION` and `AGENT_BROWSER_PROFILE`; `--headed false`
  except during a visible handoff.
- Hold `agent-lock` key `agent-browser/main` while controlling the session, including while the
  user has it.
- Open a task tab, record its target ID from `tab list --json` (filter the output to that metadata),
  and select and verify it before every action and after any reconnect. Leave other tasks' tabs
  alone and coordinate a browser-wide restart with their owners.
- Keep headers, credentials, routes, init scripts and emulation overrides scoped to the task tab;
  restore any shared setting before releasing the lock.
- Send each secret-carrying step (`open` of a one-time link, `fill` of a token or password) to
  `agent-browser batch` as JSON on stdin and discard its stdout, so no secret reaches arguments or
  a transcript.
- **Electron apps and Slack:** launch where no window opens on the user's desktop (isolated runner
  or virtual display), with `--remote-debugging-port=<port>` on 127.0.0.1 and a test profile, then
  `agent-browser --session <name> connect <port>`. Launching on their desktop or attaching to an
  instance they run needs their request.

## Showing the user a page

- **From the agent's browser** (sign-in, an error, a takeover): on a desktop they can see, not a
  private virtual display. If already visible, select the tab and bring it forward. Otherwise check
  the page and step can be restored, save the URL privately, relaunch `main` with `--headed`,
  reopen it and verify the window shows the intended state. If restoring would lose state, keep
  the session and report the blocker.
- When they hand back, return `main` to headless (`--headed false`, same profile) only once the
  state is restorable and no other handoff is interrupted; rebind the tab and verify the signed-in
  state or their action's result.
- In the user's browser, leave their tabs alone: open task tabs in a dedicated tab group (the Chrome
  plugin opens its own task tab), bind each action to the tab's stable ID, and re-verify after
  reconnecting.

## Showing A Local Page

A local preview (a served page, an HTML file you wrote) opens in a task tab in the user's browser;
reload an existing task tab rather than opening another, and bring it forward only when asked. A
`file://` page needs that browser on the machine holding the file; otherwise serve it.
