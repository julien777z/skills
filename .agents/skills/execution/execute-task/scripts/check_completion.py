from argparse import ArgumentParser
from json import JSONDecodeError, dumps, load
from sys import exit, stderr, stdin, stdout

from models.completion import CompletionReceipt, ExitStatus, Outcome, OutcomeState


def text(value: object) -> bool:
    """Identify a nonblank string."""

    return isinstance(value, str) and bool(value.strip())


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

                outcomes[step] = outcome
            case _:
                raise ValueError("Each outcome needs a step, revision, state and evidence")

    return outcomes


def check_completion(value: object, current_revision: str) -> CompletionReceipt:
    """Require current evidence for every applicable completion step."""

    match value:
        case {
            "task": str(task),
            "revision": str(revision),
            "has_source_pull_requests": bool(has_source_pull_requests),
            "has_agent_changes": bool(has_agent_changes),
            "additional_steps": list(additional_steps),
            "outcomes": list(outcome_records),
        } if text(task) and text(revision):
            if not all(isinstance(step, str) and step.strip() for step in additional_steps):
                raise ValueError("Additional completion steps must have nonblank IDs")
        case _:
            raise ValueError("Expected a task, revision, scope flags, additional steps and outcomes")

    if revision != current_revision:
        raise RuntimeError("The completion record does not match the current work revision")

    required = {"verification", "result", "delivery", "ledger", "self-improvement"}

    if has_source_pull_requests:
        required.update(("review", "history"))

    if has_agent_changes:
        required.update(("skill-pass", "guidance-delivery"))

    if required.intersection(additional_steps) or len(set(additional_steps)) != len(additional_steps):
        raise ValueError("Additional completion step IDs must be unique and distinct from built-ins")

    required.update(additional_steps)

    outcomes = parse_outcomes(outcome_records)
    missing = sorted(
        step for step in required if step not in outcomes or outcomes[step]["revision"] != revision
    )

    if missing:
        raise RuntimeError("Missing current completion outcomes: " + ", ".join(missing))

    return CompletionReceipt(task=task, revision=revision, steps=sorted(required))


def main() -> ExitStatus:
    """Validate the ledger's completion input read from standard input."""

    parser = ArgumentParser(description="Check the task's required completion outcomes.")
    parser.add_argument("--revision", required=True, help="Current work revision.")
    arguments = parser.parse_args()

    try:
        receipt = check_completion(load(stdin), arguments.revision)
    except (JSONDecodeError, ValueError) as error:
        stderr.write(f"Invalid completion input: {error}\n")

        return ExitStatus.INVALID_INPUT
    except RuntimeError as error:
        stderr.write(f"Completion blocked: {error}\n")

        return ExitStatus.BLOCKED

    stdout.write(dumps(receipt) + "\n")

    return ExitStatus.ACCEPTED


if __name__ == "__main__":
    exit(main())
