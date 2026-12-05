# Repository Text

## Documentation

- **Each document holds only what its reader needs for its purpose.** An operator's runbook in a
  README, an incident timeline in a skill and a design spec in a code comment are each in the wrong
  document. Add only what changes that reader's work; being nearby is no reason.
- Docs, comments and docstrings describe current behavior: what the code does, and a constraint only
  when the code must uphold it. Never describe history — removed, renamed, deprecated, "formerly",
  "replaces", "kept for backwards compatibility" — or write migration tables or upgrade notes.
- Explain behavior another party owns once, beside the line that first handles it; nowhere else
  restates it.

## Commits And Pull Requests

- Commit messages, pull-request text, comments, docs, workflow metadata and config descriptions are
  written for their reader: behavior, configuration, contracts and validation. Never narrate the task
  or attribute it to the user ("as requested", "per your instructions"). Record an exchange only when
  the user asks for that record, in a document meant for it.
- Describe an input, output, option, setting or field in a plain sentence of what the value is ("Commit
  the changes are compared against"), never by restating its flag name, a bare grammar such as
  `a | b`, or which caller uses it. For a fixed set, say what each value does.
- Commit subjects follow the repository's history: conventional-commit prefixes only where the
  repository uses them, otherwise a plain sentence-case imperative subject. Keep commits atomic.
- Name a branch, commit or pull request by its category of change in generic nouns (page, request,
  button). A branch takes the repository's required prefix and a slug. Leave automation-owned branch
  names and pull-request metadata alone.
- A pull request has a short title and a descriptive body (bullets, validation notes), leads with
  what changed for whom ("a change, not a refactor" goes first), and covers only its own changes: no
  rejected alternatives, deferred work or reasons for not doing something. Request reviewers where
  the workflow requires.
- Write the description from what you know: your record of the change, the existing description,
  `git log --oneline` and `git diff --stat`; open a commit or file only to settle one unclear line. A
  worker writing one gets the change list in its brief.
