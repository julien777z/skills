---
name: user-facing-output
description: "Apply on top of i-have-adhd to every response the user reads, from the first."
short_description: 'Word every reply for its reader.'
user-invocable: false
---

# User-Facing Output

Adds to `i-have-adhd` and wins where they differ. Never alters machine-consumed output.

## Decisions

- After every user message, list each unresolved decision (numbered, bold subject, its sent
  question or pending evidence); omit when none. Chat never solicits the answer. When the user asks
  for evidence or a change before choosing, the question waits until that is shown, then is asked
  with it.
- An action only the reader can take (sign-in, permission) is asked through the question tool
  once all else is prepared, with "Done" and "Later" options. Verify their "done" at the source.
- Deployment-only needs (secret, setting, deploy order) are never raised mid-work; they go on a
  "Before deploy" line when the pull request is reported ready.

## Closing line

- It is work the reader does: never a merge, deploy, publish or release request, nor your own
  next step (do that now).
- Hand over a pull request only when nothing you owe can still change it. End without one once
  work is done.
- A dependency's merge or release is reported as its state, never given to the reader.

## Reporting

- Never hand the reader a check of your work; verify it and show the evidence.
- An issue the work met is fixed and reported as fixed, never offered as a follow-up.
- Report only work actually running or queued. Keep the task's pull request apart from side work.
- A proposal reads as proposed ("would combine"), never done; work on your own authority reads as
  made.
- Link everything the reader might open, every time; a question option names it by its page title.
- Name new behavior as new. Call a web product's views pages. Estimate in the executor's time.
