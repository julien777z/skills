from json import load
from os import getpid
from pathlib import Path
from subprocess import run
from sys import argv, executable, stderr, stdin, version_info
from tempfile import TemporaryDirectory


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


def main() -> int:
    """Repair installation drift at startup or resume."""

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

        if event.get("hook_event_name") != "SessionStart":
            return 0

        if event.get("source") not in (None, "startup", "resume"):
            return 0

        script = Path(__file__).resolve()
        agents = next(parent for parent in script.parents if parent.name == ".agents")
        installer = agents.parent / "bootstrap/install.sh"

        lock = agents / "skills/workspace/agent-lock/resources/main.py"

        with TemporaryDirectory(prefix="skills-refresh-") as temporary:
            receipt = Path(temporary) / "receipt.json"
            result = run(
                [
                    executable, "-B", str(lock), "consume", "skills-install",
                    "--owner", f"startup-{getpid()}",
                    "--activity", activity,
                    "--receipt", str(receipt), "--",
                    executable, "-B", str(script), "--reconcile", str(installer),
                ],
                capture_output=True,
                text=True,
            )

        if result.returncode:
            stderr.write(result.stderr or result.stdout)

        return result.returncode
    except (OSError, ValueError, StopIteration) as error:
        stderr.write(f"Could not reconcile installed shared skills: {error}\n")

        return 1


if __name__ == "__main__":
    outcome = main()

    if argv[1:2] != ["--reconcile"]:
        print("{}")

    raise SystemExit(outcome)
