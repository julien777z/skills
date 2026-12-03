---
name: merge-now
description: Merge the task's finished source pull requests now, each once acceptance, the combined review of the set and its check gate pass, then review what merged unreviewed and merge the fixes. Run only when the user asks for it.
short_description: 'Merge finished pull requests now, then review what merged unreviewed.'
---

# Merge Now

Merge the work the user has reviewed without a review loop at merge time, apart from the combined
review of the set and the review of any fix `merge-gate` makes, and review afterwards whatever
merged without an earlier `review-pass`.

## Authorization

- Only a direct user invocation starts this workflow. Creating or editing this skill, a plan step,
  an earlier run, or an automatic caller is never an invocation.
- The invocation authorizes, for this run only: the squash merge of each target below;
  `review-pass`'s **Combined Review** before the first merge and `review-pass` over each merged range; the fix pull requests its findings need, one per
  repository; and their merges. It authorizes no deployment,
  release, or review of unrelated work.
- Never ask to merge a target and never end by offering a merge; what stops one is a gate under
  **Merge**, reported with its evidence.

## Dependencies
- `list-prs`
- `acceptance-gate`
- `merge-gate`
- `review-pass`
- `session-ledger`
- `execute-task`
- `scope-of-change`
- `user-facing-output`

## Targets

1. The pull requests the user names, or else every open pull request `list-prs` returns for the
   task. Freeze that set at invocation and verify each head and state on the host.
2. Leave out a pull request confined to agent configuration.
3. A pull request whose task has not supplied its reviewed result is finished first: carry its
   unfinished implementation and verification through `execute-task`, in the task's active run when
   there is one, and use the head that run's review accepts. If the user named the pull request,
   use it as it stands.

## Merge

Targets with no dependency on one another proceed concurrently; a consumer waits for the target it
depends on to merge. This workflow merges first and reviews afterwards, so each target's own
`review-pass` stays deferred to **Review What Merged**. When the set `review-pass`'s **Set and
timing** defines holds more than one of the task's open pull requests, an agent-configuration one in
that set that **Targets** leaves out included, the combined read runs before any of them merges,
over the heads this run can supply in place of the individual reviews that timing waits for: each
target's head **Acceptance** accepted, and an agent-configuration member's head its own delivery
accepted. Invoke `review-pass` in its **Combined** mode with those heads, intent statements and
recorded governing requirements. A target in the set reaches **Check gate** once that round has
accepted it under the current requirements.

1. **Acceptance.** Reuse `acceptance-gate`'s final-acceptance verdict when the accepted head or
   its identical rewrite and recorded governing requirements match the current inputs. When the
   earlier inputs are missing or differ, put the current head to the final-acceptance question.
   A flag is fixed and gated under that skill's **Bounds**. The target waits in draft while a flag
   stands.
2. **Check gate.** Invoke `merge-gate`, which marks the target ready as the last step before the
   merge, with the accepted head, recorded governing requirements, validation receipts, established
   exclusions and the fix rule for every fix it makes — a check fix, a conflict resolution, a commit
   someone else pushed: `review-pass` runs again over that fix's delta, apart from a style fix
   `acceptance-gate`'s **Bounds** closes with its author's checks. If the target already completed
   its pass, carry the receipt for that style-only fix forward as `review-pass`'s **Range** says.
   The fix is pushed through the GitHub rule's **Pre-Push Gate**, whose verdict is its gate. A fix counts only once both have
   passed, a style fix once its author's re-read and checks have. `merge-gate`'s **Check Gate** owns
   complete-diff classification, check inventory, failure handling and the evidence required before
   merging.
3. **Merge.** `merge-gate` squash-merges at the gated head and verifies it. Record the merge commit and its first parent with `session-ledger`.

## Review What Merged

1. Run `review-pass` over each `first-parent..merge-commit` range, giving it the original pull
   request. Resolve reusable coverage through `review-pass`'s **Range** rules. On a clean range,
   finish by verifying the original pull request's full completion receipt as the merged-range
   route requires.
2. Confirmed findings go into one draft fix pull request per repository, cut from the freshly
   fetched default branch. Record each fix pull request and its outcome with `session-ledger`. The original merge is never amended or reopened.
3. Each fix pull request completes `review-pass` on its own head as the merged-range route in that
   skill requires, then takes every step of **Merge**. Record the original and fix pull requests'
   completion receipts as that route says.

## Report

Send exactly this shape. A held target's "Merged at" cell reads `held: <gate and evidence>`, and the
**Not merged** line names it; `none` otherwise. **Next** follows `user-facing-output`'s **Closing
Line**.

```markdown
**Merged <n> of <total>.** Review found <count> issue(s); <their fix PRs are merged too | clean>.

| PR | Acceptance | Check gate | Merged at |
| --- | --- | --- | --- |
| [<owner>/<repo>#<number>](<url>) | <reused (head and inputs matched) | accepted on `<sha>`> | <passed | passed; verified exclusion: `<check>` — <gate evidence>> | `<sha>` |

**Review of what merged**
- <repo>: <nothing unreviewed | clean, no fix PR | <n> confirmed finding(s), <one-line summary>. Fixed in [<repo>#<number>](<url>), accepted, check gate passed, merged at `<sha>`.>

**Not merged:** <none | <PR> — <gate>>

**Next:** <the one action open for the reader>
```

The check-gate column includes CI baseline failures and their disposition; non-essential checks left red follow
`scope-of-change`'s **Encountered Issues** says.
