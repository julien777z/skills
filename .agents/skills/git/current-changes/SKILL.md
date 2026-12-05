---
name: current-changes
description: Summarize what the current branch changes against the default branch as one paragraph and one sentence per material change, each linked to the code that makes it, with test changes folded into a single line. Use when asked what the branch or its pull request changes.
short_description: 'Summarize the branch''s changes against the default branch with links to the code.'
---

# Current Changes

## Workflow

1. **Target, without asking:** the checked-out branch; its base is the merge base with the remote
   default branch (the local one with no remote); its pull request is the open one for the branch.
   Read the diff itself — `git diff $(git merge-base <base> HEAD)` plus untracked files the branch
   adds — never just its file list.
2. **Group hunks into material changes**: units of intent a reviewer would name (a shared owner
   introduced, a contract broken on purpose, a behavior added, a mechanism replaced), never a file,
   hunk or rename alone.
3. **Fold tests** into one final sentence, unless the branch is about tests or a test change carries
   its own weight (a new harness or fixture layer, an unrelated refactor).
4. **Write each sentence** for what it does and why it matters, in plain words, not files or
   symbols. Name a deliberate break of a route, payload or stored shape as a break.
5. **Link each change once**, to the commit that makes it. Read `git log --oneline <base>..HEAD`
   first: if every commit carries one change, link them as they are. If a commit mixes changes and
   the branch is yours, run `rewrite-git-history` first. If it isn't yours, link the one file at the
   heart of the change: `<pull request url>/files#diff-<anchor>`, the anchor being the SHA-256 hex
   of its repository path. The `Tests:` line links its commit or main test file. With no pull
   request, link commits on the remote branch; with nothing pushed, say it's local and name the
   commit or file.

## Output

Exactly this, with nothing after the list:

```markdown
Changes on `<branch>` — [<pull request title>](<pull request url>)

<one paragraph on the change as a whole>

- <one sentence per material change> ([<commit or file>](<link>))
- Tests: <one sentence> ([<file>](<link>))
```

Without a pull request the first line is `Changes on <branch> against <base>`. Omit `Tests:` when
no tests changed. With no changes, return `No changes against <base>.`
