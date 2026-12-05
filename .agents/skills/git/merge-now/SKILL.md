---
name: merge-now
description: Merge the task's finished source pull requests now, each once acceptance, the combined review of the set and its check gate pass, then review what merged unreviewed and merge the fixes. Run only when the user asks for it.
short_description: 'Merge finished pull requests now, then review what merged unreviewed.'
---

# Merge Now

Merge first and review afterwards: only the combined review of the set and the review of any fix
`merge-gate` makes run before the merge.

## Authorization

- Only the user invoking it directly starts it; a plan step, an earlier run or an automatic caller
  never does.
- The invocation authorizes, for this run: the squash merge of each target, the combined review
  before the first merge, `review-pass` over each merged range, one fix pull request per repository
  for its findings, and their merges. No deployment, release or review of unrelated work.
- Never ask to merge or offer a merge; only a `merge-gate` gate stops one, reported with evidence.

## Targets

1. The pull requests the user names, else every open pull request `list-prs` returns for the task.
   Freeze the set at invocation and verify each head and state on the host.
2. Leave out pull requests confined to agent configuration.
3. A target whose task hasn't produced its reviewed result is finished first through
   `execute-task` and merges at the head that review accepts. A pull request the user named is used
   as it stands.

## Merge

Independent targets merge concurrently; a consumer waits for the target it depends on.

1. **Combined review.** When the task has more than one open pull request whose changes meet
   (agent-configuration ones included), run `review-pass`'s several-pull-requests review over their
   current heads, intents and requirements before any merges. A target goes on once accepted there.
2. **Acceptance.** Reuse `acceptance-gate`'s final-acceptance verdict only when its head (or an
   identical rewrite) and requirements match the current ones; otherwise ask the final-acceptance
   question on the current head. Fix a flag and re-gate it; the target stays draft while a flag
   stands.
3. **Gate and merge.** Run `merge-gate` with the accepted head, requirements, validation receipts,
   exclusions and the fix rule: each fix it makes — a check fix, conflict resolution or someone
   else's commit — gets `review-pass` over its delta; a style fix closes with its author's re-read
   and checks. Record the merge commit and its first parent in the task notes.

## Review what merged

1. Run `review-pass` over each `first-parent..merge-commit` range with the original pull request.
2. Put confirmed findings in one draft fix pull request per repository, cut from the freshly
   fetched default branch. Never amend or reopen the original merge.
3. Each fix pull request completes `review-pass` on its own head, then takes every **Merge** step.

## Report

```markdown
**Merged <n> of <total>.** Review found <count> issue(s); <their fix PRs are merged too | clean>.

| PR | Acceptance | Check gate | Merged at |
| --- | --- | --- | --- |
| [<owner>/<repo>#<number>](<url>) | <reused | accepted on `<sha>`> | <passed | passed; excluded: `<check>` — <evidence>> | `<sha>` or `held: <gate and evidence>` |

**Review of what merged**
- <repo>: <nothing unreviewed | clean | <n> finding(s), <summary>; fixed in [<repo>#<number>](<url>), merged at `<sha>`>

**Not merged:** <none | <PR> — <gate>>

**Next:** <the one action open for the reader>
```

The check-gate column includes CI baseline failures and their disposition.
