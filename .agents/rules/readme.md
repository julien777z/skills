---
description: Apply when writing or editing a README or other reference documentation.
alwaysApply: false
paths:
- '**/README.md'
- '**/docs/**/*.md'
---

# README

## Content

- A README is for people using or developing the project: what it is, how to run or use it, where
  its parts live, and a Local Development section with the commands to install, run and validate it.
- Anything only an agent acts on stays out: an environment variable or credential an agent session
  reads (even one a person adds for a cloud agent), a tool installed for agents, a procedure only
  agents follow. It goes in rules and skills, with one repository's agent duties in
  `.agents/project.md`.
- After every edit, check each statement against the current capabilities and required steps.
- State what the project does. Delete claims about absent behavior or unneeded operations, and their
  positive paraphrases, when the description already conveys the operation; keep a limitation only
  when it adds a supported input, option, constraint or required step not stated elsewhere. Remove
  historical comparisons. Don't assume how consumers will use the project or frame guidance as
  prohibitions ("never do X").
- Say each thing once. Prefer short sections, bullets, tables and focused examples to long prose; a
  wall of prose that states rules becomes a table, with prose left only for caveats, reasons and
  exceptions.
- Order sections for a reader arriving cold, never by recency: a section goes after the one that
  introduces its vocabulary.
- Plain language, as to a colleague. Avoid internal terms such as `canonical`; name the file or say
  `source`.
- The top-level heading is in title case, with slug names made readable (`example-service` →
  `Example Service`).

## GitHub Actions and Libraries

- Lead with the consumer-facing purpose; don't call it reusable when that is evident.
- A concise, list-based Features section follows the introduction; describe public capabilities and
  outcomes, with little or no implementation detail.
- Then Example(s): each a one- or two-line purpose and a small code example. Cron examples use a
  conventional schedule, such as every Monday, with an inline comment translating the expression.
- A reusable action has an Inputs table: name, default, purpose.
