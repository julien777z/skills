# Reviewer Brief

The `review-pass` skill's brief for each **Review Loop** round, and its **Combined review** form for
a **Combined Review** round. The reviewer gets no history, so the brief carries every fact of the
round; fill every `<…>` field. What the reviewer checks and how it replies is the
[reviewer protocol](reviewer-protocol.md), which the reviewer reads whole: the brief names it and
never copies, selects or adds to its instructions.

```text
Protocol: read <installed path of review-pass's references/reviewer-protocol.md> whole before the material, and reply in its shape; read <installed path of subagent-matrix's references/worker-brief.md>'s Turn End section too.
Repo: <abs path> Base: <sha> Round: <n> of 3
Intent: <intent> Out of scope: <scope> Checks: <results>
Governing requirements: <user requirements, project guidance and scoped rules for the complete change, with sources>
Target contract: <affected owned boundary, its target shape and current producers and consumers; retention scope and revision for affected stored data; supported third-party omissions; or no contract change with evidence>
Whole: <each skill or rule the diff touches, or none>
Guidance intent: <base guidance, user's explicit requirements and corrections in their words, and the editor's statement of scope, or none>
Reuse receipts: <the author's receipt line per addition, and for a shared design its Source, Smallest change and Proof fields with the sources they cite, or none written>
Review: <the unreviewed delta: git range-diff <base>..<reviewed head> <base>..HEAD, or git diff <base> [-- <paths>] when the delta is the complete merge-base diff>
Context: git diff <base> [-- <paths>]; git status --short
Ledger (later rounds): <fixed:, disagree:, declined: entries with evidence, and the change since the last round, or first round>
```

A later round goes to the same reviewer where the host can continue an agent, with the `Ledger`
field and the change since the last round. Where the host cannot continue it, a new reviewer gets
this whole brief again with the ledger, the same base diff and the change since the last round.

## Combined review

```text
Protocol: read <installed path of review-pass's references/reviewer-protocol.md> whole, its Combined Review section for this round, and reply in that section's shape; read <installed path of subagent-matrix's references/worker-brief.md>'s Turn End section too.
Set: for each pull request: <repo abs path> Base: <sha> Head: <accepted sha> Intent: <intent>
Governing requirements: <for each head, the current user, project and scoped rule sources that govern the combination>
Target contracts: <changed owned boundaries, migrations for retained data, and supported third-party inputs>
Description: <title and body> See: git diff <base>...<head>
Changed since the last combined round: <per head, diff and changed governing requirements, or first round>
```
