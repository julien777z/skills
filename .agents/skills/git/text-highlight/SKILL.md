---
name: text-highlight
description: "Show changes as diff-fenced excerpts: each edited line marked + as it now reads, a dropped line -, three unchanged lines of context, and ... where the file continues. Use to show a diff or named paths as excerpts (a plain-fence text mode only when asked), or from a skill that declares it."
short_description: 'Show code changes in small diff-shaped excerpts that are easy to locate.'
---

# Text Highlight

## Mode

Every file, documents included, is fenced ```` ```diff ```` so the marks color. Use a bare fence
(text mode) only when the invocation or caller asks, and then for every file in the call.

## Workflow

1. **Scope.** Named paths' hunks; otherwise the branch's diff against its merge base with the
   remote default branch, plus untracked files it adds. A diff the caller hands over is used as
   given.
2. **Take hunks from `git diff -U3`** (or the caller's diff), never from memory: its own lines,
   three lines of context, its order. A line not in the diff is not in the block.
3. **Shape each block.** Drop diff headers and hunk markers. Keep each line's mark as git writes
   it — a space for unchanged, `-` removed, `+` added — directly followed by the line.
   - Never drop the leading space on an unchanged line: without it a document's `- ` bullet renders
     as a deletion.
   - An edited line shows only what it now says: where removed lines are immediately followed by
     added lines, print only the added ones. Keep `-` for removals nothing replaces.
   - Put `...` alone on a line where the file continues before the first hunk, after the last, or
     between hunks. Hunks whose context touches or overlaps join with no `...`.
   - A file added or deleted whole renders whole, with no `...`. A rename with no content change
     shows the two paths and no block.
4. **Path line.** Precede each block with the repository path in backticks (`old → new` for a
   rename). Order files as the diff does, a blank line between them.

## Output

One entry per file and nothing else:

````markdown
`<path>`

```diff
...
 <unchanged line>
+<line as it now reads>
-<line dropped with nothing in its place>
 <unchanged line>
...
```
````

The outer four-backtick fence belongs to this page: emit only the inner ```` ```diff ```` blocks,
never nested in another fence. With nothing to show, return `No changes to show.`

## Guardrails

- Every line comes verbatim from the diff, mark aside; never invent or paraphrase one.
- Show every hunk; the only omission is a removed run its replacement supersedes.
- No commentary inside or between blocks; callers add headings or links around them.
