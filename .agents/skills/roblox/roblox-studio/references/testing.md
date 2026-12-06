# Studio runner

Studio work runs in a Tart VM per game on macOS or the Linux container runner. Desktop Studio is used only when the user chooses it (then set
`ROBLOX_ALLOW_HOST_STUDIO=1` for that choice). Qualify editor identity, input,
capture, rendering and window isolation separately; each is its own evidence. An unavailable runner
or a lock another session holds waits only the operations needing it; everything else continues.
Repair a failing runner (reinstall Studio, recreate the VM if needed) rather than moving to the host.

## Tart runner

Shared values live in `~/.config/roblox-studio/runner.env` (`ROBLOX_STUDIO_TART`,
`ROBLOX_STUDIO_SSH_USER`, `ROBLOX_STUDIO_SSH_KEY`), each game's in `games/<game>.env`
(`ROBLOX_STUDIO_VM`, `ROBLOX_STUDIO_KNOWN_HOSTS`, `ROBLOX_STUDIO_EDITORS`). `<game>` is
`ROBLOX_STUDIO_GAME` or the main checkout's folder name, so every worktree reaches one VM. The VM is
`<game>-vm`. Discover the machine; never assume its name or address.

| Lock key | Held for |
| --- | --- |
| `<vm>/editor-<n>` | One check in that slot (`acquire_editor_lock`) |
| `<vm>` | Whole-VM work: start, stop, resize, Studio update, sign-in, rename (`acquire_runner_lock` takes it and every editor key) |
| `<vm>/focus` | A step reaching only the frontmost window: an editor launch, CoreGraphics or System Events input, a whole-screen capture, a playtest recording (`focused_input`) |

A rename holds both names' locks through `tart rename`, the env update and the host-key pin move.
A lock unrenewed for five minutes passes to the next waiter; `studio_mcp` calls renew, and a check
spanning several scripts calls `runner_lease(receipt)` about every minute.

Start the VM only when `tart get` shows it stopped, as a launchd job so it outlives agent sessions;
never boot out a running VM:

```sh
runner_ssh="<installed roblox-studio skill>/scripts/runner_ssh.sh"
eval "$("$runner_ssh" --describe)"   # from inside the game's repository
if ! "$ROBLOX_STUDIO_TART" get "$ROBLOX_STUDIO_VM" --format json | grep -q '"State" *: *"running"'; then
job="roblox-studio.runner-vm.$ROBLOX_STUDIO_VM"; state="$HOME/.local/state/roblox-studio"
mkdir -p "$state"
cat > "$state/$job.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$job</string>
  <key>ProgramArguments</key><array><string>$ROBLOX_STUDIO_TART</string><string>run</string>
    <string>$ROBLOX_STUDIO_VM</string><string>--no-graphics</string><string>--no-clipboard</string>
    <string>--no-audio</string></array>
  <key>StandardOutPath</key><string>$state/$ROBLOX_STUDIO_VM.log</string>
  <key>StandardErrorPath</key><string>$state/$ROBLOX_STUDIO_VM.log</string>
</dict></plist>
PLIST
launchctl bootout "gui/$(id -u)/$job" 2>/dev/null
launchctl bootstrap "gui/$(id -u)" "$state/$job.plist"
launchctl kickstart "gui/$(id -u)/$job"
fi
"$ROBLOX_STUDIO_TART" ip "$ROBLOX_STUDIO_VM" --wait 180
```

Reach the VM only through [runner_ssh.sh](../scripts/runner_ssh.sh), which refuses a game with no
configured VM. Its Studio MCP is `runner_ssh.sh /Applications/RobloxStudio.app/Contents/MacOS/StudioMCP`
over stdio. Drive it from scripts with the [studio_mcp](../scripts/studio_mcp/__init__.py) package,
importing only what `__init__.py` exports; no game keeps its own client. Project and place file
names use letters, digits, `.`, `_`, `-`, starting with a letter or digit.

| Call | Does |
| --- | --- |
| `acquire_editor_lock`, `acquire_runner_lock(priority=)`, `release_runner_lock` | Take a slot or the whole VM; `expired_owner` names a predecessor whose leftovers must be stopped first. Close everything the segment started before release |
| `runner_lease`, `editor_slots` | Renew locks; list slots with their keys and `editor-<n>` folders |
| `open_place`, `open_cloud_place` | Launch an editor (holding the focus lock) and return once its Edit model runs code; refuse more editors than slots |
| `close_place`, `close_cloud_place` | End that editor (deleting the place copy) or the `EditPlace` editors on that place, without saving |
| `stop_guest_processes` | SIGTERM then SIGKILL test servers and clients a multiplayer test left |
| `wait_for_studios`, `listed_editor_ids`, `new_editors`, `listed_place_editors` | List editors, waiting out a new connection's empty list; snapshot before a launch and poll new ones on the same connection |
| `guest_screenshot`, `run_in_runner` | Whole-VM screenshot for diagnostics; shell command in the VM |

A `Studio` runs Luau, captures, reads the console, sends keys, clicks by instance path and calls
any MCP tool (`Studio.tool`); its waits answer "plugin is not responding" alerts.

- **Editors launch one at a time**: simultaneous launches rotate the shared sign-in token, Roblox
  revokes the session, and the VM starves. Every launch goes through `open_place` or
  `open_cloud_place`.
- **No fallback to the host.** A client or helper that drives host Studio when its target is unset
  is not a runner route. Before a connection's first call, confirm `list_roblox_studios` names the
  editors `"$runner_ssh" 'pgrep -fl RobloxStudio'` shows in the VM.
- **One `StudioMCP` that never exits** runs in the VM (`tail -f /dev/null | StudioMCP`, as
  `studio_mcp` does); when the port holder exits every editor drops its connection.
- Never mount the home directory, transfer a session cookie, or reset a working VM as routine.

### Size, add and provision

- **Size**: 6 cores, 50 GB disk, 4 GB plus 4 GB per editor. Judge VM memory by swap and load, not
  free pages. Before starting or growing a VM read host free memory and swap (`vm_stat`,
  `sysctl vm.swapusage`), leave 8 GB for the host, need free disk above VM disk plus 20 GB, and run
  at most two macOS VMs. Shut an idle VM down first (see end of session); a size change is proposed
  to the user with measurements, then applied under `acquire_runner_lock(priority=True)` with
  `tart set <vm> --memory <MB> --cpu <cores>` and confirmed with `tart get`.
- **Add a VM** when `runner.env` exists but the game's file does not (or it says
  `ROBLOX_STUDIO_QUALIFIED=0`, resuming at the first failing step), without asking, holding the
  VM's key through `agent-lock` until the env file exists: (1) `tart clone` the Cirrus Labs base
  image or a stopped qualified VM you hold, `tart set` the size, start; (2) pin the host key under
  the VM name in `games/<game>_known_hosts`, verify its fingerprint through `tart exec`, confirm a
  `BatchMode=yes` login; (3) write `games/<game>.env` with `ROBLOX_STUDIO_QUALIFIED=0`; (4) remove
  another game's leftovers or install Studio, and turn off unused daemons; (5) sign in and qualify,
  with the geometry cap and fixed graphics quality confirmed, then set `ROBLOX_STUDIO_QUALIFIED=1`.
  No other Studio work runs in an unqualified VM. Release the lock while waiting on the user for a
  sign-in code.
- **Provision** (no `runner.env`, after the user agrees): install Tart (or the GitHub release,
  checksum and code signature verified); clone a Cirrus Labs image confirming its auto-login user
  (`defaults read /Library/Preferences/com.apple.loginwindow autoLoginUser`); generate a dedicated
  key, record the host key under the VM name (`ssh-keyscan -t ed25519`), compare its fingerprint
  with `tart exec <vm> ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` (a mismatch stops setup),
  append the public key with `tart exec -i` (no password on a command line); install Studio from
  the official installer after checking its code-signing team; then sign in, enable MCP and
  qualify, including a large place drawing meshes correctly.

### Fixed VM settings

- **Geometry cap.** The paravirtual Metal driver corrupts meshes past 65,536 vertices per buffer.
  Write `~/Library/Roblox/ClientSettings/ClientAppSettings.json` from the host copy
  `~/.config/roblox-studio/studio-client-settings.json`, with `FIntGeometryBufferMaxBytesMesh`,
  `...Model`, `...Parts`, `...FCSkinned`, `...FCStandard` at `524288` and
  `FIntSuperClusterFastClusterMeshVertexSize` at `60000`. Confirm
  `settings():GetFVariable("GeometryBufferMaxBytesMesh")` returns `524288` before a rendering
  check; relaunch any editor reporting another value. With the cap, stretched wedges or black slabs
  are defects, not VM artifacts. The published player has no such setting: its 3D is untested.
- **Daemons.** Disable `com.apple.airportd` and `com.apple.audioanalyticsd`
  (`sudo launchctl disable` then `bootout`) under the runner lock; leave `bluetoothd`. Check
  `launchctl print-disabled system`, `pgrep -x` finds neither, `en0` keeps its address.
- **Login apps.** Replace the persistent-apps file
  (`~/Library/Group Containers/group.com.apple.loginwindow.persistent-apps/persistantApps`) with an
  empty file and `chflags uchg` it, so Studio is not reopened at login.
- **Graphics quality** is a fixed level that draws shadows, never Automatic.

### Published Roblox player

Add it where `/Applications/Roblox.app` is missing: read `clientVersionUpload` from
`https://clientsettingscdn.roblox.com/v2/client-version/MacPlayer`, download
`https://setup.rbxcdn.com/mac/arm64/<clientVersionUpload>-RobloxPlayer.zip` in the VM, unpack with
`ditto -x -k`, verify `codesign --verify --deep --strict`, a team matching Studio's, and a notarized
`spctl -a -vv`. Sign in by QR code: capture it just before showing it (codes expire in about two
minutes), then ask through the question tool with Done, New code and Later options. Launch with
`open "roblox://experiences/start?placeId=<id>"` and qualify input on a neutral place. Disable the
Dictation shortcut (symbolic hot key 164 in `com.apple.symbolichotkeys`, then
`activateSettings -u`). Quit with `pkill -KILL -x RobloxPlayer` and confirm from a capture that no
game is on screen.

### Play a published experience

A player session holds no editor lease, so it takes `<vm>/focus` through `agent-lock consume` per
burst of input and capture, each under 50 seconds. Each burst brings the player to the front,
exits before any input unless System Events reports it frontmost, and releases every held key. Use
the current game's VM (or set `ROBLOX_STUDIO_GAME` to a configured one); never add a VM for the
experience it plays. A study's dedicated game VM is a configured game, created through **Size, add
and provision**. Read free disk and swap before the first launch and at each new worker. Follow a
player with `open "roblox://experiences/start?userId=<id>"`; the newest `*Player*.log` records
each join and teleport with place and server ID. End by quitting the player,
leaving the VM running and clearing task files.

## Linux container runner

The project's setup script installs Studio under Wine on Xvfb; launch through the project's command
or `wine RobloxStudioBeta.exe` with `DISPLAY` and `WINEPREFIX` set, and confirm a Studio window in
an X screenshot (rerun setup if it fails). Logs are under
`$WINEPREFIX/drive_c/users/$USER/AppData/Local/Roblox/logs`. `Embedded Web Browser fail to load`
means sign in by code. Only Login via Browser is a sign-in blocker; report it with the screen and
log line.

## Direct VM control

Prefer MCP inside the VM. Every other UI step uses input posted inside the VM, which needs no user
authorization; the hidden viewer is next, the user's Screen Sharing last. Never drive the host's
game input.

- Qualify before relying on it: fresh capture, click a real button, hold and release a movement
  key, capture the result. Permission checks and screenshots alone do not qualify input. Also
  launch the most multiplayer clients the work needs and confirm none appears on the host.
- Studio MCP input and VirtualInput reach an editor whichever window is in front;
  `screencapture -x -o -l <window-id>` grabs a covered window. CoreGraphics or System Events input,
  whole-screen captures and recordings, and launches run under the focus lock. Whole-screen stills
  are diagnostics only.
- Coordinates are points (a HiDPI capture is twice `NSScreen.mainScreen.frame`). Set Studio's window
  position and size through System Events before clicking. Move the pointer first and give each
  press a click count from the HID event source. Web panels toggle per click: capture after each.
- Permission grants in the VM are the agent's step, made in System Settings through the viewer;
  never disable authentication or edit privacy databases.
- Toggle Studio's MCP server with [guest_studio_mcp.js](../scripts/guest_studio_mcp.js)
  (`osascript -l JavaScript guest_studio_mcp.js <studio-pid> on`; `read` prints what it sees).
  Enable it yourself; never infer failure from an empty inventory or toggle repeatedly.
- On a macOS host, native input and capture need Accessibility and Screen Recording granted to the
  app the agent runs under (by process ancestry); check `AXIsProcessTrusted()` and name that app.
- File pickers: focus the field, verify the rendered full path (type per character if bulk entry
  drops some), and verify an import's terminal result.

## Sign-in

Viewer, VM login and Roblox sign-in are separate steps, all the agent's. Keep secrets out of files,
commands, URLs and reports; never disable authentication or change credentials. The Roblox session
survives VM restarts. Before signing in again, read the newest `~/Library/Logs/Roblox/*Studio*.log`:
`Token has been revoked` means editors launched together — fix that first.

1. Choose Quick Sign-in yourself.
2. Read the code immediately before each ask (log line `awaitQuickSignIn via polling: code=` or a
   capture).
3. If the VM's Safari is signed in to the same account, confirm the code there yourself.
4. Otherwise ask through the question tool to enter it at
   <https://www.roblox.com/crossdevicelogin/ConfirmCode>, with Done, New code and Later. A worker
   whose question may arrive late first asks the user to say when ready, then reads a fresh code.
5. Finish later screens yourself; only acceptance prompts go to the user. Confirm
   `Authenticated : YES` and the account on the start page, then close that window.

Never ask the user to sign in through a viewer or for a password or second factor.

## Warm editors

Each slot keeps one editor open on the built place, with its own lock, folder
`studio-places/editor-<n>/`, slot-named place copy and MCP connection.

- A slot runs one editor; the VM no more than its slots. Before a launch close stray Studio
  processes (start windows, places outside slot folders).
- Each check sets its device in Edit and restores the game's default after, reading both back.
- Sync code over the editor's own MCP connection: compare script digests with the checkout, write
  only differing scripts, prune removals, read each written digest back, and record the revision
  and manifest in the editor. Rojo live sync does not fit the pool (its port can serve another
  checkout's code).
- Rebuild and reopen only for what the sync cannot write: terrain, generated models, mesh
  properties, mapped-container changes, unconfirmed writes, unremovable fixtures.
- An editor stuck in Play: stop Play through each listed entry under its place; if none answers in
  Edit, close and reopen only that editor.
- Delivery evidence still comes from the built place.

## Leave the runner as found

- **Settings** are the runner's configuration: changed from Edit, read back from a newly opened
  editor, restored after a test that needed another value. Host Studio settings are the user's:
  record and restore them.
- **Files**: everything the task writes in the runner (places, captures, scratch, locks) is
  removed when its runner work ends.
- **Resources**: before a heavy run read `df -h /` and `sysctl vm.swapusage` (`free -h` on Linux);
  remove what the task left, report others' leftovers without deleting, and run a watchdog that
  stops the Play session above a memory ceiling.
- **Closing editors**: stop Play and multiplayer tests through MCP first; `close_place` or
  `close_cloud_place`; list multiplayer processes with `pgrep` before and after and stop the added
  ones with `stop_guest_processes`. Any other task-owned editor quits through its own window:
  Don't Save for a disposable build, Save for unique work, confirm exit with `pgrep`. Force-stop only
  task-owned processes holding nothing unsaved; never touch other sessions'.

## End of session

Leave the VM running and warm editors open. Shut a VM down only when the user asks, or the host
needs memory and a VM has had no lock held or `last_activity_at` within 30 minutes on every key,
checked again just before. Hold the VM lock, close Studio normally, run
`"$runner_ssh" sudo -n shutdown -h now`, wait for `tart run` to exit; `tart stop` only if it will
not shut down. Take only steps the agent can undo with the host locked. Never tear down persistent
state (uninstall Studio, log out, delete or reset the VM, clear keychains), and never publish or
commit the authenticated image or keys.

## VM desktop viewer

Optional, when captures are black or a VM UI step needs it. Run trusted noVNC and websockify from
`~/.local/share/roblox-studio/tools`, bound to a free loopback port, targeting the VM's port 5900
(derive the address from `tart ip`); never serve the repository or home directory or forward
publicly. Open `http://127.0.0.1:6080/vnc.html?autoconnect=1&resize=scale&shared=1&bell=0` in a
background tab and log in through the normal form; credentials never go in URLs, commands or files.
This transport is not encrypted; never describe it as such. Close the tab and stop the proxy and any
forward afterward.
