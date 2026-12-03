from argparse import ArgumentParser
from hashlib import sha256
from json import dumps, load, loads
from pathlib import Path
from re import Pattern, compile
from sys import exit, stderr, stdin, stdout
from typing import Final

from models.completion import (
    CompletionReceipt,
    CompletionRequirements,
    ExitStatus,
    Outcome,
    OutcomeState,
    ReviewPassReceipt,
)

GITHUB_PULL_REQUEST: Final[Pattern[str]] = compile(
    r"(https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)/pull/[1-9][0-9]*"
)


GIT_COMMIT: Final[Pattern[str]] = compile(r"[a-f0-9]{40}")


def text(value: object) -> bool:
    """Identify a nonblank string."""

    return isinstance(value, str) and bool(value.strip())


def read_review_pass(value: object) -> ReviewPassReceipt | None:
    """Read the distinct records required for a completed review-pass."""

    match value:
        case {
            "head": str(head),
            "review_loop": str(review_loop),
            "acceptance": str(acceptance),
            "checks": str(checks),
        } if GIT_COMMIT.fullmatch(head) and all(map(text, (review_loop, acceptance, checks))):
            if len({review_loop.strip(), acceptance.strip(), checks.strip()}) == 3:
                return ReviewPassReceipt(head=head, review_loop=review_loop, acceptance=acceptance, checks=checks)

            return None
        case _:
            return None


def parse_outcomes(values: list[object]) -> dict[str, Outcome]:
    """Read completion evidence indexed by step, refusing duplicate records."""

    outcomes: dict[str, Outcome] = {}
    seen: set[str] = set()

    for value in values:
        match value:
            case {
                "step": str(step),
                "revision": str(revision),
                "state": str(state),
                "evidence": str(evidence),
            } if all(map(text, (step, revision, evidence))):
                if step in seen:
                    raise ValueError("Duplicate completion step")

                seen.add(step)

                if state not in (OutcomeState.DONE, OutcomeState.WAIVED):
                    continue

                outcome = Outcome(
                    step=step, revision=revision, state=OutcomeState(state), evidence=evidence
                )

                if state == OutcomeState.WAIVED:
                    user_message = value.get("user_message")

                    if not isinstance(user_message, str) or not user_message.strip():
                        continue

                    outcome["user_message"] = user_message

                if step.startswith("review-pass/") and (receipt := read_review_pass(value.get("review_pass"))):
                    outcome["review_pass"] = receipt

                outcomes[step] = outcome
            case _:
                raise ValueError("Each outcome needs a step, revision, state and evidence")

    return outcomes


def ids(values: list[object]) -> list[str]:
    """Validate a list of distinct, nonblank identifiers."""

    result = [value for value in values if isinstance(value, str) and value.strip()]

    if len(result) != len(values) or len(set(result)) != len(result):
        raise ValueError("Requirement IDs must be nonblank and unique")

    return result


def read_requirements(path: Path, expected_digest: str) -> CompletionRequirements:
    """Read the task's pinned completion requirements."""

    data = path.read_bytes()

    if sha256(data).hexdigest() != expected_digest:
        raise RuntimeError("Completion requirements do not match the task ledger")

    document = loads(data)

    match document:
        case {
            "task": str(task),
            "changed_repositories": list(repositories),
            "source_changed_repositories": list(source_repositories),
            "source_pull_requests": list(pull_requests),
            "agent_change_targets": list(agent_targets),
            "held_self_improvement_pull_requests": list(held_pull_requests),
            "additional_steps": list(additional_steps),
        } if text(task):
            heads = document.get("source_pull_request_heads", {})

            if (
                not isinstance(heads, dict)
                or set(heads) != set(ids(pull_requests))
                or any(not isinstance(head, str) or not GIT_COMMIT.fullmatch(head) for head in heads.values())
            ):
                raise ValueError("Every source pull request needs its verified full head commit")

            return CompletionRequirements(
                task=task,
                changed_repositories=ids(repositories),
                source_changed_repositories=ids(source_repositories),
                source_pull_requests=ids(pull_requests),
                source_pull_request_heads=heads,
                agent_change_targets=ids(agent_targets),
                held_self_improvement_pull_requests=ids(held_pull_requests),
                additional_steps=ids(additional_steps),
            )
        case _:
            raise ValueError(
                "Expected a task, changed repositories, target inventories and additional steps"
            )


def pull_request_repository(url: str) -> str | None:
    """Read the repository from a canonical GitHub pull request URL."""

    match = GITHUB_PULL_REQUEST.fullmatch(url)

    return match[1].lower() if match else None


def check_completion(
    value: object,
    requirements: CompletionRequirements,
    current_revision: str,
    requirements_digest: str,
) -> CompletionReceipt:
    """Require current evidence for every recorded completion step."""

    match value:
        case {"task": str(task), "revision": str(revision), "outcomes": list(outcome_records)}:
            if not text(task) or not text(revision):
                raise ValueError("Task and revision cannot be blank")
        case _:
            raise ValueError("Expected a task, revision and outcomes")

    if task != requirements["task"] or revision != current_revision:
        raise RuntimeError("Completion outcomes do not match the current task and revision")

    source_pull_requests = requirements["source_pull_requests"]
    source_repositories = {pull_request_repository(url) for url in source_pull_requests}
    pull_requests = set(source_pull_requests)
    pull_requests.update(
        target
        for target in requirements["agent_change_targets"]
        if pull_request_repository(target)
    )
    agent_targets = requirements["agent_change_targets"]
    held_pull_requests = set(requirements["held_self_improvement_pull_requests"])
    source_pr_identities = {url.lower() for url in source_pull_requests}
    held_pr_identities = {url.lower() for url in held_pull_requests}

    if not held_pull_requests.issubset(set(agent_targets) & pull_requests) or (
        held_pr_identities & source_pr_identities
    ):
        raise ValueError("Held self-improvement pull requests must be listed only as guidance targets")

    repositories = {pull_request_repository(url) for url in pull_requests}

    if None in repositories:
        raise ValueError("Source pull requests must be canonical GitHub pull request URLs")

    uncovered = sorted(
        repository
        for repository in requirements["changed_repositories"]
        if repository.lower() not in repositories
    )

    if uncovered:
        raise RuntimeError(
            "Missing pull requests for changed repositories: " + ", ".join(uncovered)
        )

    uncovered_source = sorted(
        repository
        for repository in requirements["source_changed_repositories"]
        if repository.lower() not in source_repositories
    )

    if uncovered_source:
        raise RuntimeError("Missing source pull requests: " + ", ".join(uncovered_source))

    required = {"verification", "result", "delivery", "ledger", "resources", "self-improvement"}
    required.update(f"delivery/{url}" for url in pull_requests)
    required.update(
        f"{step}/{target}"
        for target in source_pull_requests
        for step in ("review-pass", "history")
    )

    acceptance_steps = {f"acceptance-gate/{target}" for target in pull_requests - held_pull_requests}
    required.update(acceptance_steps)
    required.update(f"guidance-delivery/{target}" for target in agent_targets)
    required.update(
        f"skill-pass/{target}" for target in agent_targets if target not in held_pull_requests
    )

    additional_steps = requirements["additional_steps"]

    if required.intersection(additional_steps):
        raise ValueError("Additional completion step IDs must be distinct from built-ins")

    required.update(additional_steps)

    outcomes = parse_outcomes(outcome_records)
    missing = sorted(
        step for step in required if step not in outcomes or outcomes[step]["revision"] != revision
    )

    if missing:
        raise RuntimeError("Missing current completion outcomes: " + ", ".join(missing))

    waived_acceptance = sorted(
        step for step in acceptance_steps if outcomes[step]["state"] != OutcomeState.DONE
    )
    if waived_acceptance:
        raise RuntimeError("Acceptance gate verdicts cannot be waived: " + ", ".join(waived_acceptance))

    for target, head in requirements["source_pull_request_heads"].items():
        outcome = outcomes[f"review-pass/{target}"]
        receipt = outcome.get("review_pass")

        if (
            outcome["state"] != OutcomeState.DONE
            or receipt is None
            or receipt["head"] != head
            or receipt["acceptance"] != outcomes[f"acceptance-gate/{target}"]["evidence"]
        ):
            raise RuntimeError(f"Missing completed review-pass for {target} at {head}")

    return CompletionReceipt(
        task=task, revision=revision, steps=sorted(required), requirements_sha256=requirements_digest
    )


def main() -> ExitStatus:
    """Validate the ledger's completion input read from standard input."""

    parser = ArgumentParser(description="Check the task's required completion outcomes.")
    parser.add_argument("--revision", required=True, help="Current work revision.")
    parser.add_argument("--requirements", required=True, type=Path, help="Recorded requirements file.")
    parser.add_argument("--requirements-sha256", required=True, help="Requirements digest in the ledger.")

    arguments = parser.parse_args()

    try:
        requirements = read_requirements(arguments.requirements, arguments.requirements_sha256)

        receipt = check_completion(
            load(stdin), requirements, arguments.revision, arguments.requirements_sha256
        )
    except (OSError, ValueError) as error:
        stderr.write(f"Invalid completion input: {error}\n")

        return ExitStatus.INVALID_INPUT
    except RuntimeError as error:
        stderr.write(f"Completion blocked: {error}\n")

        return ExitStatus.BLOCKED

    stdout.write(dumps(receipt) + "\n")

    return ExitStatus.ACCEPTED


if __name__ == "__main__":
    exit(main())
