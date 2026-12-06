---
name: code-simplify
description: Search for an existing owner before adding any function, component, type, constant set, fixture, config entry or logic block, and review a change for duplicated mechanisms, needless abstractions, forwarding layers, suppressions and other slop, then fix what it finds. Use when the user asks to simplify or clean up a change or a workflow names it as a step; its owner search applies before adding anything.
short_description: 'Review a change for duplication and needless abstraction, then fix what it finds.'
---

# Code Simplify

Find what a change should not have added — a second copy of something the repository owns, an
abstraction nothing needs, a forwarding layer, a new suppression — and remove it.
[The rubric](references/rubric.md) holds the criteria and severity scale; read it whole before a
pass.

## Before Choosing A Design

Before writing anything a change adds — a function, component, hook, type, constant set, fixture,
configuration entry or block of inline logic — search for an existing owner by what it does and
extend it, as the rubric's **Reuse And Removal** says. This holds for a planned design, a follow-up,
a bug fix and a delegated worker alike; only an edit that adds nothing and splits or renames no file,
such as a typo fix or a symbol rename, skips it. Note the result in the task notes before the edit,
and search again when a follow-up changes the mechanism.

## Running a pass

A pass runs when the user asks for one or a workflow names it as a step. During an ordinary change,
`review-pass`'s reviewer already applies this rubric: never run a pass after each push.

1. **Scope.** The caller's, or `git diff $(git merge-base <remote default branch> HEAD)` plus the
   untracked files the branch adds. Write the intent in one or two sentences from the user's request;
   nothing it asks for is a removal candidate.
2. **Read.** Every touched file whole and the sibling modules in their packages. When the change
   shares a mechanism or contract with another repository, read that repository's task pull request
   heads (`list-prs`) for the affected-repository map. Tests, fixtures and test support are judged
   with `test-fixture`.
3. **Review.** Run the five greps over added lines first, then the standards, then trace changed
   flows. Make the owner search yourself for each addition and check any recorded result against it.
   Review in process when one reader can hold the scope; otherwise split by package into at most five
   read-only `code-simplify` agents (`subagent-matrix`, cheap tier during implementation, standard for
   a finished pull request), each given its slice's diff and files, the intent, the map and the pull
   request's full file list with added, modified or renamed status. Check each returned finding
   against the code before acting on it.
4. **Fix.** Apply every `blocker` and `should` inside the change completely, consumers included; a
   contract change follows `pre-production`. Fix a `nit` only when it is one line in a line the
   change already touches; list the rest as declined. Outside the change, fix every bug and handle
   cleanup by `scope-of-change`. Check each remedy against the language and layout rules for its
   file. If the pass grew the diff past what the intent needs, cut first.
5. **Rescan** only when a fix added, moved, merged or deleted a module or changed an interface other
   code reads: a fresh reviewer gets the earlier findings and the fix diff.

## Output

```markdown
**Code simplify:** <scope> — <n> finding(s), <clean | fixed | open findings remain>
- **Greps:** <hits per grep, or "no hit for any of the five greps">
- **Fixed:** <S1 [severity] file:line — one clause> or none
- **Declined:** <S2 [nit] — reason> or none
- **Outside the change:** <fixed, or returned for the caller to record> or none
- **Affected repositories:** <repo: disposition, or "current repository only — <search>">
- **Diff:** <shortstat before> → <shortstat after>
```

Detail past five items goes in a file sent with the report.
