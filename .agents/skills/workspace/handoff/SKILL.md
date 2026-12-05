---
name: handoff
description: Move the session's work to another session with nothing lost, or pick up work another session handed off. Send when the session is too bloated to continue; receive when the user pastes a hand-off message or names pull requests to continue. Run only when the user asks for it.
short_description: 'Hand the session''s work to another session, or continue work handed off.'
---

# Handoff

The next session has only the pull requests and the private task notes. With pull-request
arguments, run **Receive**; otherwise **Send**.

## Send

Invoking this authorizes the hand-off comment, stale closing comment and body rewrite on each open
pull request the session created or changed, in every repository. Do no new work: a red check,
finding or lint report goes into the queue.

1. Run `list-prs`; read each pull request's head, base, mergeability, checks and threads.
2. Tell each running worker to finish its step, commit, push to its pull request's branch and reply
   with its remaining queue (ordered, exact files, the user's words). Wait for every reply.
3. Sweep the conversation, summaries and task list for deferred work, unanswered plans and
   questions, the user's decisions in their words, the agent's own calls on what the user asked its
   view on, standing constraints, unkept promises and temporary outside state. Record deferred repository work with `defer-scope`; a confirmed defect goes first in
   the queue instead.
4. Get every commit onto the pull request the work continues, merging the moved branch in first.
   Commit uncommitted work stating its state (`wip:` when incomplete), including any stash. Run the
   pre-push checks report-only and push even when they fail — failures go first in the queue,
   because unpushed work dies with the session. Never rewrite history or force-push. Before
   integrating `lock-revision`'s held commits, ask the user whether to unlock; on no, ask what
   happens to those commits and wait.
5. Close a pull request this session opened whose work lives elsewhere, saying where. Never close,
   retarget or fold one it did not open.
6. Rewrite each body, read whole first, to describe everything the branch changes
   (`engineering-conventions`).
7. Post the comment below on each pull request, for an agent with no other context, never in the
   user's voice. A user decision becomes "ask and wait"; an unauthorized merge, deploy or release is
   "report as remaining", never asked for. Never name or link another repository — write "a consumer
   of this API repoints once it merges"; cross-repository facts, secrets and the notes' contents
   stay out.
8. Transfer the task notes through `session-ledger` and verify the receiver's complete file and
   ownership; keep the source until verified.
9. Release every subscription, watch, wake-up and monitor, confirming each by a listing; arm none.
10. Never merge, mark ready or re-request review. Verify every URL and check state with a read.
    Report done only after every step succeeded; otherwise report the blocker.

```markdown
## Hand-off

Head `<sha>` on `<branch>` → `<base>`. Checks: <state> · Mergeable: <yes|conflict> · Threads: <n>
Task: `<task token>`

### Queue
1. <item> — <exact files> — <the user's words, where from the user>
### Ask the user before acting
- <question, options as put, recommendation> — <what waits>
### Decided by the agent
- <question> — <answer and why> — <what was built on it>
### Decisions and constraints
- <in the user's words or this repository's terms>
### Depends on
- <as this repository's own contract>
### Plan waiting on the user / Recorded elsewhere
### Outside the repository
- <resource> — <temporary state, what restores it>
```

Final reply: one line per pull request, closed-as-stale, released, then the paste line
`/handoff <url> <url>` in work order.

## Receive

1. Without arguments, ask "Which pull requests should this session continue?" and wait. Attach or
   clone a missing repository. Skip and report merged or closed pull requests.
2. Resolve the task notes through `session-ledger` and take over ownership; never start an empty one
   (the hand-off's task token identifies its backups).
3. Per pull request: fetch, check out tracking the remote, pull fast-forward only, and confirm the
   local head equals the pull request's head. A dirty or diverged checkout gets a separate worktree
   on the remote head — never stash, discard, reset or force.
4. Read base, draft state, checks, threads, the body and the latest `## Hand-off` comment. Carry
   each "Outside the repository" item by a route this harness reaches, never as a user step.
5. Inherited facts are leads: verify one at its source before it drives an action, report or
   question; repetition is not proof, and branch contents never show deployed state. Mark
   unsupported claims unverified; never turn one into an approval need or a done status.
6. Report per pull request branch, head, checks, mergeable, threads and queue size, the skipped
   ones and the inherited agent calls.
7. Reassess each open question: answer what evidence or guidance settles, keep the user's earlier
   answers, ask the rest. A "Decided by the agent" call stays an assumption, re-asked only when
   evidence contradicts it. Ask rather than choosing between plausible readings of a queued item.
8. Work the queues in order on the existing branches — never a new branch or pull request for queued
   work. Quoted user words bind only as far as they go; a merge, deploy, publish or release needs
   the user's authorization in this session. Never edit a hand-off comment.
