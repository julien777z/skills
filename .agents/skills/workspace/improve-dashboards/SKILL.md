---
name: improve-dashboards
description: Improve the dashboard skills by using their dashboards — render each skill that delivers a dashboard from real session data, use every page as its reader would, and fix the renderer, its shared components or the owning skill until each serves its purpose and is easy to use. Use when the user asks to improve, judge or review the dashboards. Run only when the user asks for it.
short_description: 'Render, use and improve every dashboard skill until satisfied.'
---

# Improve Dashboards

Cover every skill that delivers a page through `use-dashboard`, unless the user names fewer;
invoking this is the request to run each of them, user-only ones included.

## Data

- Real data from one session: the current one, or a single earlier session with meaningful data
  when the current one has none. Never mix sessions, so the pages agree.
- Copy that session's task notes, transcript extracts and earlier specs into this run's working
  folder and build from the copies. Never write the source session's notes, specs or delivered
  output paths; render to this run's own paths.
- Build each spec from the current text of its skill, never reuse a spec built under older rules.

## Loop

1. Render each dashboard and use every page as its reader would: hover, click, open dialogs, follow
   links. Judge whether it serves its skill's purpose and is easy to use.
2. Compare the dashboards with each other: the same fact is drawn, named and formatted the same way
   everywhere, and a part two skills both show (a plan-step board, a pull-request list) is defined
   once in `use-dashboard` and reused.
3. Fix the cause where it lives — renderer, shared component, `use-dashboard`'s rules or the owning
   skill (guidance changes through `edit-skill`). A wrong value in this run's spec is fixed in the
   spec too. Re-render and repeat until nothing more is worth fixing.
4. Deliver each final dashboard through `use-dashboard` and report, per skill, what changed and what
   still reads poorly.
