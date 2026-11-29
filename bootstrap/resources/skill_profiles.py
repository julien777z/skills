from enum import StrEnum
from fcntl import LOCK_EX, flock
from json import dump, loads
from os import chmod, replace
from pathlib import Path
from sys import argv, stderr
from tempfile import NamedTemporaryFile


class ProfileOperation(StrEnum):
    """An operation on the installation profile registry."""

    LIST = "list"
    REGISTER = "register"


def profile(value: str) -> tuple[str, Path]:
    """Read a provider and physical configuration path."""

    provider, separator, root = value.partition("=")
    location = Path(root)

    if (
        not separator
        or provider not in {"claude", "codex", "cursor"}
        or not location.is_absolute()
        or any(character in root for character in "\n\r\t")
    ):
        raise ValueError("Expected a profile in provider=/absolute/path form")

    return provider, location.resolve()


def read_profiles(path: Path) -> list[tuple[str, Path]]:
    """Read the persisted profile roots."""

    if not path.exists():
        return []

    values = loads(path.read_text())

    if not isinstance(values, list) or not all(isinstance(value, str) for value in values):
        raise ValueError("Invalid installation profile registry")

    return [profile(value) for value in values]


def register(path: Path, additions: list[tuple[str, Path]]) -> None:
    """Persist new profiles without replacing profiles from another install."""

    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)

    with path.with_name("profiles.lock").open("a") as lock:
        flock(lock, LOCK_EX)
        profiles = list(dict.fromkeys([*read_profiles(path), *additions]))

        with NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as file:
            temporary = Path(file.name)
            dump([f"{provider}={root}" for provider, root in profiles], file, indent=2)
            file.write("\n")

        try:
            chmod(temporary, 0o600)
            replace(temporary, path)
        finally:
            temporary.unlink(missing_ok=True)


def main() -> int:
    """List or register installed profiles for the selected home."""

    try:
        home, operation, *values = argv[1:]
        path = Path(home) / ".config/agent-skills/profiles.json"
        additions = [profile(value) for value in values]

        match ProfileOperation(operation):
            case ProfileOperation.REGISTER:
                register(path, additions)
            case ProfileOperation.LIST:
                for provider, root in dict.fromkeys([*read_profiles(path), *additions]):
                    print(f"{provider}\t{root}")
    except (OSError, ValueError, RuntimeError) as error:
        stderr.write(f"Could not read or register installation profiles: {error}\n")

        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
