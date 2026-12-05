---
name: engineering-conventions
description: "The conventions every change follows in what it writes: code, configuration, manifests, documentation, comments, commit messages, pull-request text and product copy. Read before writing or editing any of them: whose standards govern a repository, naming and terminology, code layout and one way per kind, configuration and per-environment values, logging, versions and pins, data contracts, American English, example values and paths, documentation, repository text, and text or forms a product's reader meets."
short_description: 'Write code, configuration, manifests, documentation and repository text the way every change writes them.'
user-invocable: false
---

# Engineering Conventions

Apply these to every line a change writes. Read each reference before reaching its subject:

- [versions](references/versions.md): a runtime, base image, dependency release, hold or pin, or a
  tag or branch reference to external code;
- [data contracts](references/data-contracts.md): a field, a column, a partial update, or a read
  that can find a value absent;
- [product copy](references/product-copy.md): text or a form a product's reader meets;
- [repository text](references/repository-text.md): docs, comments, commits, branches and
  pull-request text.

## Whose Standards Apply

- These standards govern repositories under the owner's account or organizations they run. In
  anyone else's, a change carries only what the request asks plus defects it meets, in that
  repository's own conventions: none of the owner's style, structure, testing, tooling, CI, runtime
  or documentation standards and no incidental cleanup, neither fixed nor deferred. Rules on how the
  agent acts (authorization, merging, posting, publishing context, secrets, reporting) hold
  everywhere.
- **Never carry another repository's domain vocabulary into this one**: its product name, services,
  table and column names, record types or business nouns, in source, tests, fixtures, examples or
  docs. This holds most strongly in a library.
- Name symbols, comments, docstrings, model descriptions, logs, docs and test examples for behavior
  or domain, so a product rename touches only branding sources and documented contracts. Runtime text
  needing the product name (metadata, accessibility labels, emails, their tests) reads it from the
  branding configuration; literal names live only in canonical sources, branded assets, company
  information and legal documents. Keep identifiers the current contract requires.
- A library owns the vocabulary of the protocol it wraps, and helpers encoding its conventions
  belong there even when one consumer prompted them; an application modeling provider data keeps its
  own field names.
- **Identify an environment by its full domain name** in code, configuration, docs, labels and enum
  or constant names (`garden.example` → `GARDEN_EXAMPLE`), tailnet included. Never drop the suffix,
  use a bare apex or product label, or append an owner or organization alias. Repositories, service
  IDs, provider accounts, projects, products, companies and marks keep their own names even when they
  share an apex label.

## Code Layout

- Separate setup, validation, transformation, side effects and returns with blank lines, in every
  language; keep adjacent statements together only for one small operation. Apply this to every line
  written or edited.
- Use current syntax for simple operations: one-off Python interpolation uses f-strings, not
  concatenation or `.format()`, with spacing inside the final string.
- **The repository does one thing one way.** Before writing a router, client, helper, test, fixture,
  configuration entry or error handling, read how existing instances do it and follow that shape. A
  better shape is proposed, not swept in, and an existing shape a standing rule names a defect is
  repaired on every instance (`scope-of-change`). Only a difference a contract requires stays, named
  in the report.
- A bootstrap or setup folder keeps its entrypoint and config at its root, helpers and data in
  `resources/`.
- **Executable scripts and entrypoints are consumers, never owners** of reusable data or helpers.
  Shared behavior lives with its application, utility, test-support or bootstrap-resource owner and
  is imported from there; move reusable definitions and all their consumers to it. A test imports a
  command only to exercise that command. Classify a module by its role, not its directory.
- **Every prompt an application gives a model** (a template, MCP server instructions, an agent
  definition) **is its own Markdown file in its prompts folder** that code loads and fills.

## Configuration

- **A configuration value is required unless it has a safe default or its owner documents a
  supported absence.** Configuration is anything a deployment or operator supplies: an environment
  variable, settings field, secret, config or manifest key, workflow input. A default is safe only if
  production running on it gets the full behavior the value exists for. Otherwise loading without the
  value fails at startup or deploy, naming it.
- Being new, unused locally or in tests, lacking credentials, or having a mock never makes absence
  supported; set the value in the example env file, test settings or local stack, synthetic if
  secret.
- A supported absence (such as ambient platform credentials) is declared and enforced by the
  configuration owner. No consumer checks whether a value is set, and nothing falls back to weaker
  behavior: a webhook check that passes everything without its key, or a rate limit that turns off
  without its store address, is the defect.
- **A value that differs by environment has one name**, supplied by whatever already scopes values
  per environment (environment secrets, per-environment config, a deployment registry). Never
  `FEED_URL_STAGING` beside `FEED_URL_PRODUCTION`, nor an expression choosing between names. Before
  adding a value, read how its siblings are supplied; move a sibling that picks per-environment names
  onto one name.

## Logging

- **Never censor error messages or tracebacks, in any environment.** Keep the exception's type,
  message, notes and full traceback, and the values a warning or error was given. A disclosure policy
  conceals only typed secrets and credentials (a key, a URL's password or query string). It never
  replaces failure text with a placeholder, renders only the type or message, drops a provider's
  error response, or redacts a warning or error wholesale for possible personal data. Records that
  report no failure may withhold personal data.

## Language

- **Write everything in American English**: code, identifiers, comments, docs, guidance, records,
  commits, pull-request text, product copy and replies. `color`, `behavior`, `center`, `catalog`,
  `canceled`, `organize`, "cell phone" not "mobile". Only verbatim quotations and names a language,
  framework, protocol or provider defines (an HTML attribute) keep their own form.

## Naming

- **Choose names a reader understands at the point of use**, in familiar product, domain and
  repository words, naming the subject and the distinction that matters (a saved versus a delivery
  address). Names people see or hear should read, sound and shorten well.
- **One term for one concept.** A technical term needs a real guarantee or an established domain
  concept behind it. Respect protocol and provider names and the project's vocabulary.
- **Name a mechanism for what it does, never its first case.** A check, filter, flag, hold, queue,
  review or integration seam that would carry a second case unchanged takes the general name in its
  symbols, tables, enums, API and RPC descriptions, messages and docs; the current case is named only
  where its rule lives. This settles names, not scope.
- **Trace a confusing name before renaming it**, by old wording and by behavior, through
  declarations, callers across languages, API and RPC names, authorization registrations, generated
  bindings, tests, fixtures, docs and other operations using the term. Rename together, regenerate
  bindings from source and run the owning checks.

## Examples And Paths

- **Never reproduce an example the user gives** (a name, address, amount, ID, message, record,
  capture or log) in anything you write, code to commits, posts, briefs and reports. Use a newly
  invented, plainly synthetic value that keeps only the relevant trait (`FERN-EXAMPLE-0042` becomes
  `PLANT-SAMPLE-0001`). Swap it at the first retelling later work copies from (plan, notes, brief). A
  value derived from it is still the user's.
  - Quoting the user's words keeps them exact and names such a value by kind in brackets:
    `[the reported plant code]`.
  - A record or account value the work operates on, or one code must match, appears only where the
    work acts on it (a query, command, brief, matching code); committed or posted text uses an
    invented one.
  - Fixed product text the user asks to add or reword, and literals a protocol or provider defines,
    keep their exact text. Every other sample value is synthetic, never shaped like another system's
    real identifier.
- **Never commit or post a path only one machine has** (a home, temporary or scratch directory, a
  checkout location, a drive letter), captured output and pull-request text included. Name
  repository files from the repository root, read per-machine locations from configuration or the
  environment, trim captured output to repository-relative paths, and name outside files by what
  they are and how to get them.

## Documentation

Docs, comments and docstrings describe current behavior only, for their one reader; never history,
migration notes or "kept for backwards compatibility". Detail in
[repository text](references/repository-text.md).

## Repository Text

Before writing a commit, branch, pull-request description, comment, config description or workflow
metadata, read [repository text](references/repository-text.md). Write for the reader, never narrate
the task or say "as requested", and follow the repository's commit style.
