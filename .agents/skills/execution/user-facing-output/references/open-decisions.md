# Open Decisions

This reference of `user-facing-output` holds how the list of unresolved decisions is written, how a
decision waiting on evidence is reported, and how an action the reader owns is handled. The skill's
**Open Decisions** section says when each applies.

## The list

- The list is numbered, and each item starts with a **bold subject**.
- An evidence-pending item states its pending work.
- A ready item identifies the question-tool request already sent for it, in the turn its supporting
  material was ready, and the work depending on it.
- An item with neither a sent request nor pending evidence work is asked in this turn, through the
  question tool.
- Identify optional choices and any implementation assumption, without presenting either as
  approval.
- A list longer than five items is grouped into blocks of at most five, omitting no optional or
  unresolved item, even where another output rule shows only the first few items of a list.
- The list accompanies a skill's required direct-chat result even when that skill says to return
  only its result or nothing else; the result keeps its own shape.

## Evidence-pending decisions

- **A decision whose support the reader asked for stays unresolved, with its evidence work marked
  pending.** Until the requested support or explanation is provided, report that work and what
  remains to supply instead of asking for the choice again. Provide the support before making the
  same question actionable; a capture or report that exists but has not been shown does not
  establish readiness.
- **A change the reader asked for that alters what an open question is about makes it
  evidence-pending the same way**, such as a field added to the form whose layout is being chosen:
  the evidence already shown does not show what the reader would choose about, and the change may
  settle the question or remove it. Report the change in progress instead of the question; once it
  lands, show the changed state with the question, or drop the question when the change answered
  it.
- Only the question the evidence or the change concerns waits. Every other open question stays
  active through the global rules' **Asking the user** procedure and visible in the list.

## Reader-owned actions

- **Timing.** Preparation is only work that changes what the reader will do; other queued work, a
  guidance edit included, waits behind the question, which goes out in the turn the need is
  established. Chat text never announces the step ahead of that question, apart from the material
  the question shows, such as a report whose `Next:` line names the review it asks for.
- **Content.** Its text names the whole step, including any command. An address it gives is one
  the governing guidance or the product itself states, or one the agent opened and saw serve that
  step; never one assembled from the product's name.
- **Surface.** Where the step happens on a surface the agent can open — a viewer, a settings page,
  a sign-in page — the agent opens it at the exact place and verifies it shows before asking, so
  the reader's part is the action alone.
- **Result.** A confirmation is the reader's word, not the outcome: check the result at its source
  before building on it.
- A question-tool request for an action the reader owns is asked again as global **Asking the
  user** says; a later message mentions the action again only when it blocks the next step or the
  reader asks what they owe. Once they say they will do it later, it is settled and stays out of
  every later message and request.
- When the reader has said they will review later, a report omits its `Next:` review action instead
  of repeating it.
- Record the action and the reader's deferral of it with `session-ledger`, as an active-work entry
  owned by the reader with the deferral as an observation, so the settled state survives
  compaction and handoff.

## Before sending

Every unresolved decision, optional choices included, appears in the numbered list as an active
question-tool request or as evidence-pending work, according to its readiness; an unconfirmed
assumption appears as an assumption, never as a question. A chat question appears only where the harness has no question tool. A resolved or
superseded question does not reappear.

## Asking a question

What the global rules' **Asking the user** leaves to this skill:

- **One decision per question.** Several decisions are never folded into one question, offered as
  one choice that settles them all, such as following every recommendation, or listed as a
  multi-select question's checkboxes; an option that would leave a further choice open, such as
  "change it" with the new value still to name, is replaced by that choice's values, each an
  option of its own.
- **Numbering.** When the decisions outnumber what one request holds, send one full request and
  the next only once the user has submitted it, and open each question with its place in the whole
  sequence and the sequence's total, written bare with no letter before it, such as "48/52"; a
  decision added partway raises the total.
- **What a question carries.** It names its subject in plain words, never by an internal label
  such as a finding's ID. Its own text and option descriptions carry what the decision needs: what
  happens today, stated as fact and where; what each option changes; the recommendation with its
  reason; and each item named by the exact name its page shows and by nothing more, such as a pull
  request by its title with no number beside it. A hypothetical, such as "if the API sends only
  IDs", or internals named without what they do leave the reader asking for the facts. It includes
  its reviewable content — a short proposal for approval whole, an example response, a diff — and
  concrete choices.
- **Approval.** The option that approves a plan or proposal reads "Approved", never "Go" or another
  word, and is asked only once every decision it depends on is answered: those decisions go to the
  user first, on their own, and what is then shown is written for their answers, with nothing in it
  conditional on one.
- **Material too large for a question**, such as captures or a long diff, reaches the user in a
  message they see first, sent as `share-media` says, and the question names it.
- **Asking again.** After a question-tool request actually times out without an answer, or the
  user replies with a message that states no choice in words — a related correction, a complaint
  about the subject, a new request — invoke it again with the same question, choices and
  supporting content, in the reply to that message when there is one, with no retry limit, until the user answers,
  withdraws the question, or explicitly stops or supersedes the task. If the user reports that an
  unresolved question, confirmation or request for their action did not appear, resend it through
  the question tool even if the original is still pending; a receipt confirms submission.
  Otherwise a pending request keeps its wait and is never opened again as a duplicate. Such a message is handled on its own
  wherever its handling does not depend on the answer, and assumes no choice, even one it seems to
  imply. Preserve a platform's separate action-time confirmation safeguards.
