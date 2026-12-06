---
name: get-doctors
description: List the doctor skills with what each audits, or the order to run several in a row. Use when asked which doctors exist, what one covers, which to run first or next, or which doctor owns a finding.
short_description: 'List the doctor skills, or the order to run several in a row.'
---

# Get Doctors

A doctor is a skill whose `SKILL.md` says to run `doctor-protocol`. Find them by searching (not
reading) the `SKILL.md` of every skill the listing declares, shared and repository-owned; the
protocol itself and skills that only mention a doctor are not doctors. Read only each doctor's
frontmatter: its summary is the first sentence of its `description`, verbatim.

Return only the block below, with no other prose.

## Listing

Sorted by name; `- None` when there is no doctor.

```markdown
Doctors

- <doctor name> — <first sentence of its description>
```

## Run order

When asked for an order, or when a doctor asks what runs after it. Each run changes what later
ones read:

1. the doctor that closes vulnerabilities (its fixes add guards and tests);
2. the doctor for contracts and schemas, so models settle;
3. the doctor that removes unneeded code, tests and configuration;
4. the doctor for what the product's pages show and say;
5. the doctor for the remaining tests;
6. the doctor for documentation, which resolves references to everything removed;
7. the doctor for agent guidance, last.

A doctor none of these describes goes after every doctor whose fixes change what it reads and
before every one that reads what it changes; one that fits nowhere goes just before
documentation. A request naming some doctors gets those in this order.

```markdown
Doctor run order

1. <doctor name> — <first sentence of its description>
```
