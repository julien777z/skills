from hashlib import sha256
from json import JSONDecodeError, load, loads
from os import environ, getpid
from pathlib import Path
from subprocess import DEVNULL, Popen, run
from sys import argv, executable, stderr, stdin, stdout, version_info


def reconcile(installer: Path) -> int:
    """Check and repair the installed source under the shared installation lock."""

    command = ["bash", str(installer), "--local-only"]
    checked = run([*command, "--check"], capture_output=True, text=True)

    if checked.returncode != 3:
        if checked.returncode:
            stderr.write(checked.stderr)

        return checked.returncode

    repair = run(command, capture_output=True, text=True)

    if repair.returncode:
        stderr.write(repair.stderr)

        return repair.returncode

    verified = run([*command, "--check"], capture_output=True, text=True)

    if verified.returncode:
        stderr.write(verified.stderr)

    return verified.returncode


def previous_run_failed(receipt: Path) -> bool:
    """Report whether the last background repair recorded a failure."""

    try:
        outcome = loads(receipt.read_text())
    except (OSError, JSONDecodeError):
        return False

    return outcome.get("status") != "completed" or outcome.get("command_exit_code") not in (0, None)


def main() -> int:
    """Start the installation drift repair in the background at startup or resume."""

    if version_info < (3, 12):
        return 0

    try:
        if len(argv) == 3 and argv[1] == "--reconcile":
            return reconcile(Path(argv[2]))

        activity = "Reconcile installed shared skills"

        if argv[1:]:
            if len(argv) != 3 or argv[1] != "--installation-root" or not Path(argv[2]).is_absolute():
                raise ValueError("Expected an absolute installation root")

            activity = f"{activity} for {argv[2]}"

        event = load(stdin)

        if not isinstance(event, dict):
            return 0

        if event.get("hook_event_name") not in ("SessionStart", "sessionStart"):
            return 0

        if event.get("source") not in (None, "startup", "resume"):
            return 0

        script = Path(__file__).resolve()
        agents = next(parent for parent in script.parents if parent.name == ".agents")
        installer = agents.parent / "bootstrap/install.sh"

        lock = agents / "skills/workspace/agent-lock/resources/main.py"

        log_dir = Path(environ.get("XDG_STATE_HOME") or Path.home() / ".local" / "state") / "agent-hooks"
        log_dir.mkdir(mode=0o700, parents=True, exist_ok=True)

        name = f"skills-refresh-{sha256(activity.encode()).hexdigest()[:8]}"
        receipt = log_dir / f"{name}.json"
        log_path = log_dir / f"{name}.log"

        if previous_run_failed(receipt):
            stdout.write(f"The last background repair of the installed skills failed; read {log_path}.\n")

        with log_path.open("w") as log:
            Popen(
                [
                    executable, "-B", str(lock), "consume", "skills-install",
                    "--owner", f"startup-{getpid()}",
                    "--activity", activity,
                    "--receipt", str(receipt), "--",
                    executable, "-B", str(script), "--reconcile", str(installer),
                ],
                stdin=DEVNULL,
                stdout=log,
                stderr=log,
                start_new_session=True,
            )

        return 0
    except (OSError, ValueError, StopIteration) as error:
        stderr.write(f"Could not reconcile installed shared skills: {error}\n")

        return 1


if __name__ == "__main__":
    raise SystemExit(main())
