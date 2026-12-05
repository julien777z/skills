---
name: agent-lock
description: Coordinate exclusive use of a shared resource between agents using an exact string key. Use as a dependency when concurrent agents would conflict over one VM desktop, browser session, or other shared mutable resource. Consume ownership for a command, which renews it while the command runs, or delegate a lock for a multi-tool agent task, whose holder keeps renewing it.
short_description: 'Coordinate exclusive use of a shared resource between agents using an exact string key.'
---

# Agent Lock

- Every agent competing for a resource uses exactly the same nonempty, case-sensitive key on the same
  coordinator host. Never add an assignment ID, agent name, branch or checkout to a key meant to
  serialize them. Different keys run concurrently.
- Run [resources/main.py](resources/main.py) (Python 3.12+, macOS or Linux) by absolute path, held in
  `AGENT_LOCK`. State lives in `~/.local/state/agent-lock/`, shared by every checkout; `--state-dir`
  only for tests or an explicitly shared coordinator. For a VM or remote machine, lock on the
  coordinator host, not the guest. It is a cooperative local lock, not a distributed one.
- A lease lasts five minutes from the last acquire or renewal; holders renew about every minute, so
  nobody picks a duration and a dead holder loses the lock within minutes.
- Give each acquisition its own receipt under the task's working-files folder
  (`.agent_sources/locks/`), shared only with its worker and orchestrator; never commit lock state.

## One command: `consume`

```sh
python3 "$AGENT_LOCK" consume "shared-resource" \
  --owner "task/researcher-1" --activity "Describe this operation" \
  --receipt .agent_sources/locks/researcher-1-lock.json --wait-seconds 50 \
  -- python3 path/to/actual_worker.py
```

It acquires, renews every minute while the command runs, and releases when it ends. It stops the
command and its process group on SIGINT/SIGTERM or a lost lock (exit `124`); otherwise the command's
exit code is kept. The command gets `AGENT_LOCK_RECEIPT` and writes to stderr; the JSON result goes
to stdout. Never detach the protected operation or wrap a sleeping dummy to stand in for an agent.

## A multi-tool task: `acquire` / `check` / `release`

The orchestrator owns the scope: acquire right before the protected part (not before unrelated
research), record agent ID, key and receipt, and hand the worker the receipt.

```sh
python3 "$AGENT_LOCK" acquire "shared-resource" --owner "task/researcher-1" \
  --activity "Interactive research" --receipt .agent_sources/locks/researcher-1-lock.json --wait-seconds 50
python3 "$AGENT_LOCK" check --receipt <receipt>      # worker: about every minute and before each group of actions
python3 "$AGENT_LOCK" release --receipt <receipt> --resource-idle
```

- A failed `check` means the lock is lost: stop at once — the old receipt can't release a
  successor's lock. Acquisition is non-reentrant.
- On the worker's completion, failure or cancellation, the orchestrator finishes or cancels the
  external operation, releases held controls, verifies the resource is idle, then releases (unless
  the worker already did at a natural boundary). Use a host finalization callback when one exists;
  never describe this as automatic process tracking. Expiry is the fallback.
- Acquire several keys in lexicographic order; release in reverse.

## Pools

- Any one of several equal resources: name every key once in one call with `--any`; the first freed
  goes to the oldest waiter across the pool, `ownership.key` says which, and the receipt releases
  only that key. Several keys without `--any` are refused.
- Work on the whole pool: take a parent key (`shared-pool`), then each member key in order.

## Waiting and expiry

- Exit `0`/`acquired` grants ownership; `2`/`busy` means held — never touch the resource while
  waiting; `1` is an error. `consume` also passes through command failures, so read the result.
- Waiters are served in arrival order (`queue_position`). A bounded-call waiter keeps its place only
  by calling again at once with the same `--receipt`; the place lapses when its process dies or 30
  seconds after a busy result. Never sleep outside the tool between calls.
- `--priority` puts a ticket ahead of ordinary waiters, only for work on the resource that lets them
  in (resize, restart, repair) — never for ordinary work.
- `status "<key>"` reports `available`, `held` or `expired`, remaining seconds and
  `last_activity_at`. Expired locks are claimable automatically; never delete mutex files (waiters
  rely on their inode).
- Expiry cannot close a desktop or browser session another tool left open. On `expired_owner`, the
  orchestrator stops any old worker and brings the resource to a known idle state before the
  successor acts; the old owner never cleans up after the successor starts. Keep expiry and cleanup
  blockers in the task notes.
