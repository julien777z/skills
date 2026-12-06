---
description: Apply when writing or changing GitHub Actions workflows, actions, or the scripts they run.
alwaysApply: false
paths:
- '.github/workflows/**'
- '.github/actions/**'
- '.github/scripts/**'
- '**/action.yml'
- '**/action.yaml'
---

# GitHub Workflows

## Branch Runs and Dispatch

- A workflow that builds, tests, publishes, migrates or deploys application code supports running
  an authorized selected branch wherever the operation allows, with native manual dispatch where
  that route needs it, executing the selected branch's workflow and checked-in entrypoint.
  Default-branch-only execution is never a substitute for an available branch route.
- Keep scheduled and default-branch automatic behavior, and every repository, environment and source
  authorization binding, intact.
- A new manual workflow ships with its implementation on the task's pull request. GitHub offers
  dispatch only once the default branch holds the file: validate configuration and entrypoint on the
  branch, and report the registration dependency with what was verified. Merging and dispatching
  each need their own authorization.

## Steps and Inputs

- `run` steps stay declarative. Control flow, validation, filesystem changes and other logic go in
  checked-in scripts under `.github/scripts/`, preferably Python.
- Don't hard-code runtime versions a shared action, reusable workflow or version file supplies: omit
  `python-version` when shared Python automation provides it, and use `node-version-file: ".nvmrc"`.
  Comment any explicit override with its reason.
- Pass version files and inputs straight to the action that uses them; no glue step that only reads
  versions or forwards setup data.
- Merge related setup and install commands into one clearly named generic step when order and
  conditions allow; don't split installs per dependency.
- Tool-tuning environment settings (retries, timeouts, cache locations, path entries) are written at
  the end of the step that installs or runs that tool, never in a step whose whole body writes
  `$GITHUB_ENV`.
- A required input is `required: true` with no `default`, and no step is skipped when it is empty.
  An input is required unless it has a safe default or a documented supported absence. GitHub does
  not enforce `required` on action inputs, so an action's script fails, naming the input, when the
  value is empty.
- Repository-owned Boolean inputs are named `use-<capability>`; rename declarations, conditions and
  callers together with no old alias. Such toggles are for capabilities that really vary between
  jobs. Keep external actions' input contracts.
- An owned package the repository depends on is part of every job's setup, unconditionally: placed at
  the path the dependency manifest declares (the same one the local bootstrap uses), requiring the
  credentials that read it. No input that opts into it, no condition that skips it without
  credentials, no separate CI path.
- No job, build step or manifest places, installs or imports agent configuration (skills, rules,
  agent definitions), except the workflow that syncs or validates it.
- A job under a GitHub environment reads each secret and variable by one plain name and lets the
  environment supply the stage's value. Selecting `FEED_URL_STAGING` or `FEED_URL_PRODUCTION` by an
  expression is a defect: move the job under `environment:` and read `secrets.FEED_URL`.

## Names

- A job `name` is plain static text. Never interpolate matrix values or other expressions into it:
  a skipped matrix job shows the raw expression. Matrix values stay in `strategy`.
- Name workflows and jobs as the owner's other repositories name the same kind, for the role served,
  not the language, package or suite present today. Read those workflows first.

## Dependency Installation

- Declare workflow dependencies in the project's manifests and commit the lockfiles.
- Run project-level installs (`poetry install`, `npm install`); never install individual project
  packages or embed their versions in workflow commands.

## Test Jobs

- Pull-request test jobs skip drafts: trigger `types` add `ready_for_review` to `opened`,
  `synchronize` and `reopened`, and each test job has
  `if: github.event.pull_request.draft == false`. Add this once, as a permanent change in the
  repository's source pull request. Cheaper checks such as lint may still run on drafts.
- This bounds draft cost only. Never skip, disable or quarantine a test to reach green.
- A job that runs a test suite stays within the suite's time budget.
