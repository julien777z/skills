---
name: finish-pr
description: Review and fix the whole of each selected pull request, then merge it at its accepted head. Use when the user asks to finish pull requests, or chooses to fix a CI failure established on the default branch and its repair is the whole pull request.
short_description: 'Review and fix the whole pull request, then merge it.'
---

# Finish PR

Each selected pull request runs `review-pass`, then `merge-gate`, with nothing in between.

## Authorization

- Starts only on the user's own request in the current message — never from a plan, checklist,
  quote, or a request to review, validate, fix CI or merge. It also starts when the user chooses to
  fix a CI failure established on the default branch and the task pull request holds only that fix
  (its only target); a mixed pull request keeps its own merge authority.
- The invocation authorizes `review-pass` and the squash merge of every selected target at its
  accepted head, unless the user withholds the merge (then each ends at its accepted head, draft).
  Never ask to merge or offer it; diff size or unease never reopens it.
- It authorizes no release workflow, deployment or unrelated provider change.
- Interruptions and status questions don't end the run; only a pause, stop, handoff or terminal
  results do.

## Targets

- Pull request links or identifiers in the user's message are the whole set, plus the task's open
  pull requests holding only deferral records. Never add one mentioned earlier, a dependency, or one
  a bare "yes" might answer. When the session has other done pull requests (no open plan step,
  question or active worker on them), send them first as links with one sentence each, then ask
  through the question tool, one per pull request, whether to add it. Never offer in-progress ones.
- With no explicit target, take every open pull request the session created or worked on
  (`list-prs`), drafts and ones with open work included; the checkout or singular wording never
  narrows it. With none open, commit reviewable task changes per repository and open a draft each.
- Record every target in the task notes and verify its head and state on the host. Targets stay
  draft until `merge-gate` readies them. Build open recorded work before reviewing.

## Workflow

Before starting, follow `stop-gates`' **Asking While Paused** once for the whole selection. Each
target is its own unit; a held unit holds only itself.

1. **Review.** Run `review-pass` over the whole pull request — complete merge-base diff, touched
   files, related code, siblings — with its intent and the task notes' open work and evidence. When
   targets meet, its several-pull-requests review runs before any merges. Review a dependency first
   and its consumer against the head it uses.
   - A `self-improvement` target has had no review or test: run `test-skill` over its whole diff
     instead (it ends in `review-pass`), plus `review-pass` on any source it holds, and remove the
     label before merging.
2. **Merge.** Unless merge is withheld, run `merge-gate` with the accepted head, its requirements,
   local check results with command and head, exclusions with evidence, and the delivery-dependency
   step skipped (review and CI judge those references). Its fix rule: each fix it makes — a check
   fix, conflict resolution or someone else's commit — gets `review-pass` over its delta, intent
   refreshed if scope changed; a style fix closes with its author's re-read and checks. If a
   dependency merges first, the consumer is repointed and that delta reviewed.
3. **Record** the merge commit and checkout head, or the holding gate.

## Checks

- Merge only when the accepted head's applicable CI finished with no failure the pull request
  introduced or worsened. A failure established on the default branch is excluded with comparison
  evidence, without a question or repair unless the user assigned it; pass the exclusion to both
  skills.
- Own every other CI failure wherever it surfaces: fix its cause on the owning pull request,
  revalidate, and resume at the affected step.
- Unavailable or failed local setup, Docker included (its resources are disposable), never holds
  review or merge; report the missing evidence. A defect a local check reveals goes to the review.
- Never bypass branch protection or an unresolved conflict.
- An assigned baseline repair goes on the task pull request in the owning repository, with a test
  (`test-fixture`), and runs the failing check by manual dispatch. A pull request holding only that
  repair may go ready early or enable the check temporarily; restore the workflow, verify coverage
  at the final head, and restore draft if merge is withheld.

## Done

A unit is terminal only on a verified merge, an accepted head with merge withheld, or a verified
external blocker. Before calling it blocked, trace each finding to its owning action and do the
authorized repairs and retries. Record the outside action, its evidence and the resume step, and
keep the unit draft. A readiness failure counts only on the host's terminal refusal; head lag and
rate limits keep it pending, as does an active worker or a required result. Before reporting,
reconcile targets with dispositions and resume any without one.

## Report

Link every pull request touched as clickable Markdown, never a bare number or URL. Per unit:
`review-pass`'s output in full, the merge commit or holding gate, and the checkout outcome. List
in-progress session pull requests left out, with link and reason.
