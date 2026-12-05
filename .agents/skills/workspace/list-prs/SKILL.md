---
name: list-prs
description: Use when a user asks to list, show or link pull requests — "list the open PRs", "open PRs", "current PRs", "what PRs are open" — before any repository-wide query. By default lists the open pull requests created or worked on for the ongoing task, across its chats and hand-offs; honors an explicit scope or state.
short_description: 'List the ongoing task’s open PRs.'
---

# List Pull Requests

1. Read the task's pull-request records from the task notes (`session-ledger`) and reconcile them
   with continuation and hand-off records and workers' receipts; rebuild missing entries from
   verified task evidence. A missing or partial record is never an empty or complete result: report
   the lookup as incomplete instead.
2. Include a pull request only with evidence the task created or acted on it (pushed, updated,
   reviewed, reopened, resolved conflicts). A reference, incidental read, automation output, or a
   "touched" label without that evidence does not count; correct its attribution in the notes. Never
   infer membership from a directory, branch, author, date or repository-wide search, and widen past
   the task only when asked.
3. Verify each canonical URL's state with read-only hosting tools. Default to open (draft and ready);
   include closed or merged only when the request asks.
4. Deduplicate in first-recorded order.

Reply with only this — `- None` when verified records hold none, or one bullet naming the missing
evidence for an incomplete lookup:

```markdown
Pull requests

- https://github.com/owner/repository/pull/123
```
