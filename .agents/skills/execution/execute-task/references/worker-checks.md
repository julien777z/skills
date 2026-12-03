# Worker checks

How `SKILL.md`'s **Assigning Work** keeps watch over each worker the session starts while it runs:
whether it is alive, whether what it makes looks right, and whether its pull requests follow the
branch rules.

**A running worker is never assumed healthy until it reports.** Each worker the session started is
checked on a schedule that backs off from its launch, since most stalls happen right at the start.
This is the user's standing instruction and holds over a harness default against polling a delegate.

- **Schedule:** 10 seconds, 30 seconds and 5 minutes after it starts, then every 30 minutes while
  it runs, the first check armed with the launch as `subagent-matrix`'s **Dispatch** says. A
  worker's checks end when it finishes.
  - **Timers.** A short background timer or the host's scheduler, such as a recurring scheduled
    prompt, sets each check, and each early check arms the next, so a recurring 30-minute timer
    never stands in for them. Each check ends by confirming the next timer is still scheduled and
    setting it again when it is gone. One scheduled check covers every worker the session has
    running and names none: each run reads every running worker, and the timer is set for the
    soonest check any worker is due. The scheduled check is removed once no worker runs.
  - **A listed timer has not fired.** The 30-minute check is backed by a second wake route of a
    different kind, such as a scheduled prompt plus a background watch whose expiry wakes the
    session, and every turn while a worker runs compares the last check's time with its schedule:
    a late check runs at once and its timers are set again.
  - **Lapses.** A session-only timer can also lapse across a restart, compaction, handoff or a turn
    waiting on the user, so the first turn after one confirms and re-arms it the same way.
- **Reading:** each check reads the worker's latest activity from whatever the host exposes for
  it: its thread items, the files it writes, the processes or background tasks it runs. A worker
  whose host shows nothing until it finishes is judged by those other signals before it is
  cancelled, never by the empty thread alone.
- **Look-over:** each 30-minute check also looks at what the worker produced since the last one: its
  commits, its reported progress and every capture or other media it made that the coordinator has
  not already read, each read whole, compared with its brief and the design it carries. It also runs
  `self-improvement-protocol`'s **Process** list over the session since the last check, as that
  skill's **While The Task Runs** says. The look-over is a backstop for captures, never their route
  to the user: they arrive and are shown as each is made, by the route `share-media` gives a
  worker's captures, and one the look-over finds unsent means that route failed and is repaired. The
  early checks only read liveness. The look-over is a coordinator's quick read, never a review pass,
  a gate, or a request that the worker record or test more, since its own workflow runs those.
  Something wrong, odd or unclear goes to the worker as a queued question or a request to look into
  it, and its answer is read when it arrives.
- **Pull-request spot check:** each 30-minute check also lists, from the host, the open pull
  requests in every repository the session's workers push to. It compares them with the session's
  own creation receipts and its workers' briefs, never with the ledger alone. A pull request a
  worker opened carries no receipt, and the comparison is how the coordinator sees one. It
  spot-checks the session's pull requests against the GitHub rule's **Branches and Pull Requests**.
  Each repository should have at most one open side pull request for the session, based on the
  task's pull request where the repository has one. Nothing the user asked for should sit on the
  side pull request, and guidance edits follow the GitHub rule's **Branches and Pull Requests**.
  No pull request should be outside its brief, and none should
  be another session's pull request carrying the session's commits. A miss goes to the running
  worker that made it, or the coordinator fixes its own, with the consolidation that rule requires.
  Like the look-over, this is a quick read, never a review pass.
- **Finished:** a worker has finished once it reports its own task done and awaits nothing that
  task needs, even while its thread stays open, as much as when the host shows it ended. One that
  handed up a step its task needs, such as a review or gate it could not launch, waits for that
  answer as `subagent-matrix`'s **Dispatch** says and is still running. A finished worker has its
  result checked as [reported outcomes](outcomes.md) says, its captures held to its brief and
  design as the look-over holds them, and its pull requests spot-checked, before its result is
  relayed. A miss it left goes to a fresh worker as **Dispatch** says for a follow-up, never back
  to the finished one.
- **Rate-limited:** a worker a rate limit or quota stopped is not stalled. It is resumed at once
  as `subagent-matrix`'s capacity rule says for a running worker, never scheduled for the reset
  time the refusal names.
- **Stalled:** at an early check, one with no activity at all since launch, or whose last step
  failed and nothing followed. At a later check, one with no activity for 30 minutes, counted
  from its last activity and not before. Only these excuse it at a later check, and waiting on
  anything else does not:
  - a long command doing its own work, such as a build or a test suite;
  - a command that waits on outside state, such as checks or a job, while the host still shows
    that state pending; once the host has shown it finished for 5 minutes, longer than a working
    wait takes to return, the worker is stalled;
  - a hand-up it waits on that the coordinator has not answered.
- **Ended with work left:** a worker whose turn ended while its task still had work left, such as
  one that said it will continue when a background job reports, is neither finished nor stalled.
  As soon as a check sees it, it is resumed as `subagent-matrix`'s **Dispatch** says for an
  execution that stopped, unless it ended on a hand-up the coordinator has not answered, which
  waits as **Finished** says.
- **Response:** a stalled worker is cancelled and relaunched, through `subagent-matrix`'s
  **Dispatch**, with its brief plus what stalled it, such as a failed command it never
  recovered from, input it waits on that nobody sees, or a provider error it never reported. One
  that finished without its completion arriving has its result collected.
- **Scope:** the check is scheduled for workers only. Its pull-request spot check reads pull
  requests without waiting on any; a pull request is still waited on as `merge-gate`'s **Pull
  Request Activity** says. A question put to the user is not a worker.
