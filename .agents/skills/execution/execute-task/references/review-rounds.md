# Review rounds

**A change gets at most 3 review rounds in total, in every review loop: the first review and 2
re-reviews after repairs.** A change that has failed 3 rounds is not repaired again: findings that
keep coming on one change say the approach is wrong, not that the next patch will land. The stop
exists to end wasted rounds, never to add questions, and the task stays active.

## Counting

- A change, its rounds and each flag's own repair rounds are counted as `acceptance-gate`'s
  **Bounds** sets. Any change counts, whether source, tests, tooling, configuration, guidance or
  interface. A skill test keeps its own tighter limit, one round, one repair and rerun and one
  final council, as `test-skill`'s **Repair once, rerun once, then one final council** sets, and
  its rounds do not count toward the change's 3.
- `review-proposal`'s attack rounds on a proposal keep their own count.

## Disposition At The Limit

- Put the disposition to `council` in **Ask** mode as **Bounds** says, with the change and each
  round's findings and remedies. Record its ruling and follow it.
- If the authorized outcome still needs work, update the active plan and start the replacement, a
  new change with its own rounds, at its first step **Priority** permits, under the existing
  authorization and without a new plan. A different implementation idea is not a new
  approval boundary.
- Ask only when the replacement needs an unresolved product, scope, security, disclosure or
  authorization decision, and join that question to the questions already open rather than sending
  it separately.
- Report the decision in plain words, with current captures where the change is visible.
