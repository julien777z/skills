---
name: docs-doctor
description: Find and fix documentation that no longer matches the code — paths, commands, symbols, variables and flags that don't exist, behavior the code no longer has, history narration, repeated explanations, descriptions of inputs and options that don't say what the value is, one-machine paths, and README structure against the README rules. Use to audit docs, READMEs, docstrings or stale references across a repository. Run only when the user asks for it.
short_description: 'Find and fix documentation that no longer matches the code.'
---

# Docs Doctor

Documentation describes what exists now; this doctor finds every sentence that describes something
else. Run `doctor-protocol` with this rubric, applying the repository's documentation and README
rules (`readme.md`).

## Scope

- Every README and docs tree, docstring, and manifest, action, workflow or settings-model
  description of an input, option or field, with every path, command, symbol, variable, flag, URL
  and behavior each names, resolved against the current tree, manifest-declared commands, runner
  targets and settings models.
- Exclude agent guidance (the guidance doctor's), generated docs (correct their generator) and
  vendored documents.

## Pre-pass

- A script in the run's files extracts every backticked token, link target and fenced command from
  each Markdown file and docstring, classified as path, command, symbol, env name, flag or URL.
- Resolve paths against the tree; check relative links and heading anchors with an offline link
  checker; check each command's program and script against manifest scripts, runner targets and
  shipped executables; env names and flags against settings models and argument declarations;
  symbols by whole-word source search.
- Compare each README inputs table with the declared action or workflow inputs, by name and default.
- Search docs for history words (formerly, used to, no longer, replaces, deprecated, kept for,
  backwards compat, previously) and one-machine paths (`/home/`, `/Users/`, `/tmp/`, drive letters).
- A resolved reference needs no reader; reviewers judge only unresolved rows and what no step covers.

Measures: documents and docstrings in scope; references extracted and unresolved by kind; broken
links and anchors; history-word and machine-path hits; inputs-table disagreements. Unresolved counts
reach zero.

## Lenses

- **Unresolvable References:** fix every unresolved path, link, anchor, command, env name, flag and
  symbol to what exists, or delete the sentence when the thing is gone; fix inputs-table rows whose
  name or default disagrees with the declared input and fenced commands whose subcommand, script or
  flag doesn't resolve. Leave angle-bracket placeholders; external URLs are checked only with
  network, otherwise reported unchecked.
- **Retired Behavior:** check every stated default, limit, step order, response and error against its
  declaration or handler, each documented command's effect against its script, every setup or usage
  sequence against manifests and bootstrap, and each docstring summary against its body. Rewrite to
  what the code does or delete what is gone. Where a document states intended behavior the code
  fails to meet, fix the code, not the document.
- **History Narration:** delete — not reword as history — formerly, used-to and replaces text,
  migration tables, upgrade notes, deprecation prose and before-and-after tables, stating what still
  holds. Keep changelogs and release records. Code-comment history is the code-slop doctor's.
- **Structure:** restructure each README to the README rules (heading, sections and their order,
  local development commands; for an action or library, features, examples and an inputs table)
  rather than patching headings one at a time. Collapse an explanation repeated across documents
  into one home plus a link, losing no distinct fact; move content whose reader is an agent,
  operator or designer (runbooks, design specs) out of the README to a document that reader uses.
  Short point-of-use restatements that link home stay.
- **Descriptions:** rewrite each input, output, option, setting or field description as a plain
  sentence saying what the value is, and what each value of a fixed set does — not the flag's name
  restated, value grammar in place of words, or a list of callers. Route handler docstrings state the
  operation, not the router's prefix, tag, guard or caller (`fastapi.md`). External actions' and
  libraries' own descriptions stay; docstring length and style are the code-slop doctor's.
- **Machine And Example Values:** replace home, temp, checkout and drive-letter paths with
  repository-root paths or a file named for what it is and how to get it; name environments by their
  full domain; replace sample values shaped like real identifiers, addresses or amounts with plainly
  synthetic ones keeping only the trait the example turns on. Keep protocol- and provider-defined
  literals; values in source code are the code-slop doctor's.

## Reviewers

A partition is a docs tree plus the docstrings of the packages it documents. The cross-cutting
reviewer owns Structure and finds one command, path or behavior described differently in two
places. The final review re-resolves every retained reference and confirms collapsed explanations
lost no distinct fact.

## Boundary

- Change only documentation, docstrings and descriptions, against the target contract
  (`pre-production`). A document that is right about what the code should do is evidence of a code
  defect, fixed at its owner.
- A documented command that ought to exist but doesn't: declare it in the manifest where the code
  shows what it runs, else delete the sentence, else `council` decides; the report names the outcome.
- Each finding's fix is the corrected reference or the sentence to delete; its proving check is the
  pre-pass step returning nothing for that row.

## Report

Per document: references checked, fixed and deleted by kind; structural changes and collapsed
explanations with their homes; descriptions rewritten; machine paths and sample values replaced.
