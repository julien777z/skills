# Skills

Shared agent skills, agents, and reusable rules for every repository, in one place.

One canonical copy of each skill lives under `.agents/skills/`. [Agent
Sync](https://github.com/julien777z/agent-sync-action) mirrors them to Claude, Cursor and Codex,
vendors the third-party skills and reference collections registered under `.agents/`, and
`bootstrap/install.sh` links the result into user-level agent roots.

## Quick Start

The shared startup hook uses the same installer to repair drift in the local installation. It
checks the selected local checkout or overlay and applies repairs when needed. To check without
changing installed files, run `bash bootstrap/install.sh --check`. Exit 3 means repairs are needed.

Register an additional configuration root with
`bash bootstrap/install.sh --register-profile codex=/absolute/path`. Registered roots are also
checked on startup and resume. Use `claude` or `cursor` for their configuration roots. The startup
hook and profile registration require Python 3.12 or newer.

For a local installation, run `bash bootstrap/install.sh` from the main checkout. User-level links
point into that checkout; pull `main` there after a merge to update installed guidance. While skill
changes are pending, the agent's refresh links them into an overlay worktree beside the checkout
instead, and installed guidance updates when the next refresh rebuilds it. Installing from an
overlay regenerates its provider mirrors with the sync tool the Agent Sync workflow pins. That
needs Python 3.12 or newer as `python3`, and network access on every overlay install to resolve the
pinned revision, then to install the tool when that revision is new. Edit skills on a separate
branch or worktree.

To approve the shared hooks in Codex as part of installation, run
`bash bootstrap/install.sh --approve-owned-hooks` with the Codex CLI on your PATH.
The installer records approval for all its shared Codex hooks, including startup repair. Personal
hooks keep their existing trust settings.

For Claude cloud, put this at the start of the environment setup script, before project-specific
setup commands:

```bash
set -e
install -d -o claude -g claude /home/claude/.local/share
if [ ! -d /home/claude/.local/share/agent-skills/.git ]; then
  runuser -u claude -- git clone https://github.com/julien777z/skills.git /home/claude/.local/share/agent-skills
fi
bash /home/claude/.local/share/agent-skills/bootstrap/install.sh
```

For Codex cloud, create an environment for the repository with this setup script:

```bash
set -e
mkdir -p "$HOME/.codex" "$HOME/.local/share"
if [ ! -d "$HOME/.local/share/agent-skills/.git" ]; then
  git clone https://github.com/julien777z/skills.git "$HOME/.local/share/agent-skills"
fi
bash "$HOME/.local/share/agent-skills/bootstrap/install.sh"
```

Use `bash "$HOME/.local/share/agent-skills/bootstrap/install.sh"` as the Codex cloud maintenance
script so a resumed container refreshes the installation. Each installer invocation fetches the
cloud setup clone's current branch once and fast-forwards it. It then selects a single attached
Skills checkout when one is available and links the result into existing agent roots. In Claude
cloud it also searches Claude's session checkout and links the root home used by the runtime. The
installer exits on update, conflict, or installation failure.

The local installer links skills, reference collections, reusable rules, hooks, and applicable agent definitions into existing
Claude, Codex, and Cursor user roots. Codex's global `AGENTS.md` links to the same canonical
`global.md` rule used by the other harnesses. Repository-specific rules stay in each repository's
`project.md`. Re-running reconciles user skill entries to the selected catalog, replacing extra
entries and collisions while preserving hidden provider packages, Claude account-synced skills, and
the `session-start-hook` skill a Claude cloud session supplies.
Other artifact types retain their owned-link pruning and conflict checks.

The installer needs `python3` to validate installation roots. Hook registration needs Python 3.11
or newer. The `ledger` hook needs PyYAML in the registered Python environment to check a ledger
with recorded entries. At session start or prompt submission it creates a private session
ledger if needed. At turn end it checks for missing backups and creates the ledger if neither
entry event did. Backup findings
remain diagnostics. The Stop hook uses the shared Agent Sync protocol to ask the task owner to
continue once if an owned task lacks a current completion receipt or checkpoint. At session end
it removes only an empty ledger it created for that session.

The installer also merges the settings in Claude's generated `settings.json` other than its hooks
into the user-level `~/.claude/settings.json`, so they apply in every repository:

| Setting | What the installer does |
|---|---|
| Set in the generated file | Written to the user file, replacing the user's value. |
| Not set in the generated file | Left as the user has it. |
| Removed from the generated file | Removed from the user file, or restored to the value the installer replaced, unless the user has changed it since. |

`~/.claude/.skills-installer-settings.json` records which settings the installer wrote and the
values they replaced.

## Layout

| Path | Purpose |
|---|---|
| `.agents/skills/<category>/<name>/` | One skill: `SKILL.md`, with `references/`, `scripts/`, `assets/`, or `resources/` beside it. The categories sort the skills and reach no provider — each one still installs as `<name>`, so a name is unique across the whole tree. |
| `.agents/agents/` | Subagent definitions; the tier each runs on is stated by the skill that launches it. |
| `.agents/rules/` | Reconciled reusable rules; technology-specific rules retain their file scopes. |
| `.agents/hooks/<name>/` | One hook: its `main.py` entry point and supporting modules, linked into each user-level root under `hooks/<name>/`. `ledger/` creates each session's ledger at turn end when none records the session, checks that every task ledger entry owing a backup comment has one, and at session end deletes the session's ledger while nothing was recorded in it. `session-skills/` starts each session with one installed skill's text loaded, and is registered once each for `i-have-adhd` and `user-facing-output`; for a skill longer than 10,000 characters it names the installed file to read instead, and for one that is not installed it does nothing. |
| `.agents/hooks/hooks.json` | The event each hook runs on, with any arguments it takes. Agent Sync turns it into each provider's registrations: Claude's `settings.json` and Codex's and Cursor's `hooks.json`. The installer reconciles those into each user-level root, pointing them at the linked hooks: it adds new registrations, replaces its earlier ones, and removes its own that no longer have a hook. |
| `.agents/external_resources.json` | Third-party skills and reference directories vendored by the workflow. |
| `.agents/resources/<name>/` | Vendored reference files, linked into each supported user-level root under `resources/<name>/`. |
| `.agents/.auto_generated/` | Provider mirrors the workflow generates on `main`; never edited by hand. |
| `AGENTS.md` | Repository instructions the workflow generates at the root; never edited by hand. |
| `bootstrap/install.sh` | Refreshes a cloud setup clone when used there, then links skills, resources, agents, rules, and hooks into user-level roots, registers the hooks, and merges Claude's generated settings. |

## Skills

The two groups differ in who starts a skill: a user-invoked one ends its description with "Run only
when the user asks for it.", and every other one an agent starts on its own. Generated from each
skill's front matter — edit the skill, not the listing.

<!-- skills:start -->

### User-Invoked

These run only when you ask for them, by name, such as `/code-slop-doctor`, or in your own words.

- [`code-slop-doctor`](.agents/skills/doctors/code-slop-doctor/SKILL.md) — Remove unneeded layers, wrappers, abstractions, duplicates, legacy paths, dead and suppressed code, hand-written styling, code that reads as slop, and stale configuration, workflows and dependencies.
- [`continue-handoff`](.agents/skills/workspace/continue-handoff/SKILL.md) — Pick up work another session handed off.
- [`defer-execution`](.agents/skills/deferrals/defer-execution/SKILL.md) — Schedule separate work on its own branch, either now or after the current pull request merges.
- [`docs-doctor`](.agents/skills/doctors/docs-doctor/SKILL.md) — Find and fix documentation that no longer matches the code.
- [`execute-defer-scope`](.agents/skills/deferrals/execute-defer-scope/SKILL.md) — Review and resolve recorded deferred work for a chosen issue, path, or pull request.
- [`handoff`](.agents/skills/workspace/handoff/SKILL.md) — Move the current session's work to another session with nothing lost and nothing left for the user to do.
- [`improve-dashboards`](.agents/skills/workspace/improve-dashboards/SKILL.md) — Render, use and improve every dashboard skill until satisfied.
- [`interface-doctor`](.agents/skills/doctors/interface-doctor/SKILL.md) — Find and fix interface copy, form and layout defects across a product, and pages that draw one thing two ways.
- [`lock-revision`](.agents/skills/python/lock-revision/SKILL.md) — Lock the current migration revisions before a test deploy; revision changes are held unpushed until the user unlocks.
- [`merge-now`](.agents/skills/git/merge-now/SKILL.md) — Merge finished pull requests now, then review what merged unreviewed.
- [`new-doctor`](.agents/skills/doctors/new-doctor/SKILL.md) — Create a doctor skill on the shared doctor-protocol for one class of repository hygiene.
- [`placeholder-data`](.agents/skills/workspace/placeholder-data/SKILL.md) — Turn a pasted API payload into the same shape with obviously fake values.
- [`research-games`](.agents/skills/roblox/research-games/SKILL.md) — Research Roblox charts for the requested audience and region.
- [`resume-gates`](.agents/skills/workspace/resume-gates/SKILL.md) — Restart the paused gates, checks and workers on the corrected state.
- [`roblox-game-overview`](.agents/skills/roblox/roblox-game-overview/SKILL.md) — Explain and audit a Roblox game in a dashboard with pictures staged in the game.
- [`schema-doctor`](.agents/skills/doctors/schema-doctor/SKILL.md) — Check models and schemas for unnecessary nulls, complexity, keys, and indexes.
- [`security-doctor`](.agents/skills/doctors/security-doctor/SKILL.md) — Find and fix the exploitable vulnerabilities in a codebase, each proven by a concrete attack.
- [`skill-doctor`](.agents/skills/doctors/skill-doctor/SKILL.md) — Audit rules, skills and their flows for what to cut, fix, or add.
- [`tests-doctor`](.agents/skills/doctors/tests-doctor/SKILL.md) — Audit tests for contract value, redundant proof, weak assertions, runtime, provider rate limits, and determinism.
- [`where-time-went`](.agents/skills/workspace/where-time-went/SKILL.md) — Show where session working time went, as a dashboard.

### Model-Invoked

An agent reaches for these on its own whenever the work calls for them.

- [`acceptance-gate`](.agents/skills/review/acceptance-gate/SKILL.md) — Have an independent reviewer decide whether a proposed change fits the task and the repository.
- [`agent-lock`](.agents/skills/workspace/agent-lock/SKILL.md) — Coordinate exclusive use of a shared resource between agents using an exact string key.
- [`banned-terminology`](.agents/skills/review/banned-terminology/SKILL.md) — Choose clear names and apply terminology rules.
- [`brag`](.agents/skills/media/brag/SKILL.md) — Turn the current project website into a short, polished, shareable launch video using Hyperframes.
- [`brag-slim`](.agents/skills/media/brag-slim/SKILL.md) — Turn a project directory or a website URL into a short, shareable launch video with music, motion, and share copy.
- [`build-types`](.agents/skills/web/build-types/SKILL.md) — Regenerate generated API types from an OpenAPI document, using the API contract this branch deploys with.
- [`clerk-nextjs-patterns`](.agents/skills/web/clerk-nextjs-patterns/SKILL.md) — Advanced Next.js patterns - middleware, Server Actions, caching with Clerk.
- [`code-simplify`](.agents/skills/review/code-simplify/SKILL.md) — Review a change for duplication and needless abstraction, then fix what it finds.
- [`council`](.agents/skills/review/council/SKILL.md) — Ask three strong models what they think, or review with them in rounds until they agree.
- [`current-changes`](.agents/skills/git/current-changes/SKILL.md) — Summarize the branch's changes against the default branch with links to the code.
- [`database-migrations`](.agents/skills/python/database-migrations/SKILL.md) — Guide for authoring, rebasing, and troubleshooting Alembic database migrations, including how to avoid and fix branched migration graphs.
- [`defer-scope`](.agents/skills/deferrals/defer-scope/SKILL.md) — Record unfinished work in the repository it affects, or read its active records.
- [`design-taste-frontend`](.agents/skills/web/design-taste-frontend/SKILL.md) — tasteskill 2.5.1, the anti-slop frontend skill.
- [`doctor-protocol`](.agents/skills/doctors/doctor-protocol/SKILL.md) — Set the audit, fix, review, and reporting process used by every doctor skill.
- [`edit-skill`](.agents/skills/authoring/edit-skill/SKILL.md) — Edit a skill, rule, or agent file and fix the guidance gap that prompted the change.
- [`engineering-conventions`](.agents/skills/execution/engineering-conventions/SKILL.md) — Write code, configuration, manifests, documentation and repository text the way every change writes them.
- [`execute-task`](.agents/skills/execution/execute-task/SKILL.md) — Plan source and product changes and show the plan; validate canonical guidance changes through their delivery gates.
- [`finish-pr`](.agents/skills/git/finish-pr/SKILL.md) — Review and fix the whole pull request, then merge it.
- [`frontend-design`](.agents/skills/web/frontend-design/SKILL.md) — Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one.
- [`get-doctors`](.agents/skills/doctors/get-doctors/SKILL.md) — List every doctor skill with what it audits, and the order to run several in a row.
- [`guidance-flow`](.agents/skills/workspace/guidance-flow/SKILL.md) — Show how the skills and rules run, or interrogate a flow to tune it.
- [`i-have-adhd`](.agents/skills/execution/i-have-adhd/SKILL.md) — Shape output for a reader with ADHD: lead with the next action, number multi-step work, restate state across turns, suppress tangents, give specific time estimates, make wins visible.
- [`image-to-code`](.agents/skills/web/image-to-code/SKILL.md) — Elite website image-to-code skill for Codex.
- [`impeccable`](.agents/skills/web/impeccable/SKILL.md) — Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, settings, onboarding, empty states, and native iOS or Android screens.
- [`interactive-skill`](.agents/skills/workspace/interactive-skill/SKILL.md) — Offer a skill’s choices as a menu, skipped when the request already says.
- [`linear`](.agents/skills/workspace/linear/SKILL.md) — Create, find, and update Linear issues through the available Linear integration with dynamic team, workflow, project, and label discovery.
- [`list-prs`](.agents/skills/workspace/list-prs/SKILL.md) — List the ongoing task’s open PRs.
- [`list-skills`](.agents/skills/workspace/list-skills/SKILL.md) — List shared and repository skills with who can invoke each and what it does.
- [`luau`](.agents/skills/roblox/luau/SKILL.md) — Apply Roblox Luau conventions when reading or changing game code and tooling.
- [`merge-conflict`](.agents/skills/git/merge-conflict/SKILL.md) — Bring the base branch into a work branch, resolve conflicts, and validate the result.
- [`merge-gate`](.agents/skills/git/merge-gate/SKILL.md) — Take a reviewed pull request out of draft, gate its exact head, and merge it.
- [`no-text-ai-slop`](.agents/skills/review/no-text-ai-slop/SKILL.md) — Edit drafts into sharper, more human writing while preserving the writer's personal voice, or detect AI-slop patterns without rewriting.
- [`play-marble-simulator`](.agents/skills/roblox/play-marble-simulator/SKILL.md) — Play the public Roblox marble game Marble Elimination Ultimate (a marble race where the last marbles each level are eliminated) in the isolated Roblox runner, alone or in the same server as a Roblox player the user names, playing to win and collecting the game's coins, and sending screenshots as play goes on.
- [`play-roblox-protocol`](.agents/skills/roblox/play-roblox-protocol/SKILL.md) — Set how an agent joins, plays and reports a published Roblox game.
- [`pre-production`](.agents/skills/execution/pre-production/SKILL.md) — Build the target contract for the product before it ships, with no compatibility for obsolete owned shapes.
- [`prisma-client-api`](.agents/skills/web/prisma-client-api/SKILL.md) — Prisma Client API reference covering model queries, filters, operators, and client methods.
- [`process-ledger`](.agents/skills/execution/process-ledger/SKILL.md) — Process verified private-ledger records into durable outcomes.
- [`progress`](.agents/skills/workspace/progress/SKILL.md) — Show the task’s progress as a dashboard.
- [`proton-pass`](.agents/skills/workspace/proton-pass/SKILL.md) — Retrieve credentials from Proton Pass with pass-cli.
- [`publish-to-roblox`](.agents/skills/roblox/publish-to-roblox/SKILL.md) — Publish the session’s game build to its Roblox staging experience at each milestone, or when asked.
- [`reverse-engineer-anything`](.agents/skills/workspace/reverse-engineer-anything/SKILL.md) — Reverse engineer native, managed, Electron/JavaScript, packaged, firmware, and browser targets with REA, and build agent environments (AgentEnv bundles) of web applications from a live instance or a capture, and of Linux desktop apps with a task from a request.
- [`review-pass`](.agents/skills/review/review-pass/SKILL.md) — Review and fix what a pull request has not had reviewed yet, then record the reviewed head.
- [`review-proposal`](.agents/skills/review/review-proposal/SKILL.md) — Challenge a proposal and obtain independent acceptance before the user sees it.
- [`rewrite-git-history`](.agents/skills/git/rewrite-git-history/SKILL.md) — Rework your branch into focused commits while preserving and checking its content.
- [`roblox-characters`](.agents/skills/roblox/roblox-characters/SKILL.md) — Make Roblox NPCs, creatures, and avatars look, move, and present convincingly.
- [`roblox-gameplay`](.agents/skills/roblox/roblox-gameplay/SKILL.md) — Apply every time actively modifying a Roblox game, including mechanics, progression, rewards, controls, presentation, UI, and world content.
- [`roblox-studio`](.agents/skills/roblox/roblox-studio/SKILL.md) — Create, polish, and playtest Roblox games in Studio.
- [`roblox-ui`](.agents/skills/roblox/roblox-ui/SKILL.md) — Design and change Roblox interfaces, including HUDs and menus.
- [`roblox-worldbuilding`](.agents/skills/roblox/roblox-worldbuilding/SKILL.md) — Build and improve Roblox worlds, terrain, structures, props, and assets.
- [`run-site`](.agents/skills/workspace/run-site/SKILL.md) — Start an application stack and perform browser verification where applicable.
- [`scope-of-change`](.agents/skills/execution/scope-of-change/SKILL.md) — Decide what a change fixes, carries and leaves, and which of its choices go to the user.
- [`security-audit`](.agents/skills/review/security-audit/SKILL.md) — Security guidance for writing code and reviewing a change for exploitable vulnerabilities.
- [`self-improvement-protocol`](.agents/skills/authoring/self-improvement-protocol/SKILL.md) — Judge and fix the agent's own interfaces, process and guidance from evidence.
- [`session-ledger`](.agents/skills/workspace/session-ledger/SKILL.md) — Keep verified task artifacts in one private task file.
- [`share-media`](.agents/skills/media/share-media/SKILL.md) — Show captures, option previews, spoken replies and the material a reply relies on where the user reads.
- [`skill-pass`](.agents/skills/authoring/skill-pass/SKILL.md) — Apply the writing, placement, conflict and source checks to agent guidance.
- [`stop-gates`](.agents/skills/workspace/stop-gates/SKILL.md) — Pause the task, its workers, reviews, gates and checks until the user resumes them.
- [`storyline`](.agents/skills/roblox/storyline/SKILL.md) — Create or improve a coherent game story with playable beats, resolved arcs and room to continue.
- [`subagent-matrix`](.agents/skills/execution/subagent-matrix/SKILL.md) — Select a model capability level for live verification chats or subagent delegation.
- [`t3-code`](.agents/skills/workspace/t3-code/SKILL.md) — Manage T3 Code configuration and provider environment variables.
- [`tailscale-config`](.agents/skills/workspace/tailscale-config/SKILL.md) — Reconcile Tailscale authority and every affected execution consumer.
- [`tailwind-design-system`](.agents/skills/web/tailwind-design-system/SKILL.md) — Build scalable design systems with Tailwind CSS v4, design tokens, component libraries, and responsive patterns.
- [`test-fixture`](.agents/skills/execution/test-fixture/SKILL.md) — Check test data and fixtures before changing tests or running tests after a fixture change.
- [`test-skill`](.agents/skills/authoring/test-skill/SKILL.md) — Exercise new guidance processes safely in one advisory round and record what misses.
- [`text-highlight`](.agents/skills/git/text-highlight/SKILL.md) — Show code changes in small diff-shaped excerpts that are easy to locate.
- [`triage-prs`](.agents/skills/git/triage-prs/SKILL.md) — Decide what happens to open pull requests — finish, revive, rework, close or hold — judging each idea against the current base, and bring the revived ones up to date.
- [`update-skills`](.agents/skills/workspace/update-skills/SKILL.md) — Refresh installed skills to the latest default branch, keeping pending skill changes in effect.
- [`use-browser`](.agents/skills/workspace/use-browser/SKILL.md) — Operate a browser or show the user the page in its current browser.
- [`use-dashboard`](.agents/skills/workspace/use-dashboard/SKILL.md) — Turn a dashboard spec into the shared HTML page and deliver it.
- [`user-facing-output`](.agents/skills/execution/user-facing-output/SKILL.md) — Keep open decisions visible, ask through the question tool, and word every reply for its reader.
- [`vercel-composition-patterns`](.agents/skills/web/vercel-composition-patterns/SKILL.md) — React composition patterns that scale.
- [`vercel-react-best-practices`](.agents/skills/web/vercel-react-best-practices/SKILL.md) — React and Next.js performance optimization guidelines from Vercel Engineering.
- [`vercel-react-view-transitions`](.agents/skills/web/vercel-react-view-transitions/SKILL.md) — Guide for implementing smooth, native-feeling animations using React's View Transition API (`<ViewTransition>` component, `addTransitionType`, and CSS view transition pseudo-elements).
- [`web-design-guidelines`](.agents/skills/web/web-design-guidelines/SKILL.md) — Review UI code for Web Interface Guidelines compliance.

<!-- skills:end -->

## Repository-Provided Skills

A shared skill that needs something only one repository can supply names the role and finds the
skill through the skill listing; the repository's `project.md` says which local skill fills it.

| Role | What the repository provides |
|---|---|
| product constraints | `pre-production` is shared, so a repository supplies only the answers it leaves open: its product state, and what a requiredness change owes the rows already stored. |
| `run-tests` | Its test runner and browser walkthrough, under that exact name. |
| migrations | The skill that authors and validates its schema migrations. |
| finalization | The skill that runs before and after a merge: migration preflight, rollout. |
| deployment | The skill that operates its hosting provider. |
| deferral label | The issue-tracker label `defer-scope` records deferrals under. |

## Editing

Invoke `edit-skill`. It resolves whether the target is shared or repository-owned, edits the shared
one here on its own branch and pull request, and runs the source check, the simplification pass,
the acceptance gate, and the smoke test before the pull request merges.

## Local Development

```bash
bootstrap/install.sh                                            # link into this machine's roots
python3.12 .agents/skills/authoring/skill-pass/scripts/validate_sources.py check # validate with the pinned sync tool
```
