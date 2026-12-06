---
name: list-skills
description: List the shared skills repository's skills and the current repository's own skills, in separate sections grouped by category, each marked user- or model-invocable with a one- or two-line summary. Use when the user asks which skills exist, what a skill does, or what they can invoke.
short_description: 'List shared and repository skills with who can invoke each and what it does.'
---

# List Skills

## Sources

- **Global skills:** every `SKILL.md` under the shared skills repository's `.agents/skills/`, from the
  checkout the user-level skill root resolves to, or the repository's default branch when none is
  present.
- **This repository:** every `SKILL.md` under its own `.agents/skills/`; `- None` when it is the
  skills repository or has none.
- Read frontmatter from the canonical `SKILL.md` only — never a provider mirror, catalog or memory.
  Plugin and built-in harness skills are out.

## Entries

- Invocation: `user` when the description contains "Run only when the user asks for it.", else
  `model`.
- Summary: `short_description`, else the description cut to one or two lines. Never invent one.
- Categories: the skills repository's folders under `.agents/skills/`, title-cased, in name order;
  with no folders, one set chosen by kind of work for both sections. A skill whose folder doesn't
  match goes under the category doing the same kind of work, else `Other` (last). Sort by name; omit
  empty categories.

## Output

Reply in chat (never a file), exactly:

```markdown
## This repository (`<owner>/<repo>`)

### <Category>
- `<skill-name>` — **<user | model>** — <summary>

## Global skills

### <Category>
- `<skill-name>` — **<user | model>** — <summary>
```
