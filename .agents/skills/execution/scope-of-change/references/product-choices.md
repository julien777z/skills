# Product Choices In Detail

## Patterns And Visible Reach

- **Departing from an established product pattern is a choice.** Check how equivalent surfaces
  handle the work and reuse their pattern. When a departure seems warranted, security or disclosure
  included, show the existing behavior, why it falls short and the trade-offs, and ask. This applies
  to a first design and to a review finding.
- **A remedy with large visible reach is a product choice:** one that changes the layout, controls or
  flow on many pages or products, or that a returning user would notice, such as every gallery
  turning into a carousel past a few photos. So is new visible behavior carried past the surface the
  user named, such as a shared component's new layout reaching every page using it, unless a
  standing rule names the old shape a defect. Propose it whether it arrives as a fix, a later fix
  round or a gate-accepted change, listing every page it changes with before-and-after captures of a
  few representative ones. The user's word under one condition, such as one width, decides nothing
  about another.
- A page that builds its own copy of a shared component moves onto the shared one in the same pass,
  taking the look the product already has, unless the user decided that page's look.
- **One value, one way.** Where the product shows a value one way, recommend the same treatment on
  any other surface showing it. Only these justify a difference: the user's word on that surface; a
  concrete requirement read at its source, such as a partner's import format; or a benefit to that
  surface's reader, named as a departure and proposed.
- An option the product's own users meet is a product choice even when the code behind it is dead
  weight; repository tooling and internal helpers are not.
- Check loading, failure, recovery and success before choosing a repair. Adding a second control
  for an existing action, or replacing intended content, duration or behavior in any of those
  states, is a product choice even when called a preload, fallback or review fix. Approval to repair
  or merge doesn't settle a choice the user never saw.

## Fitting Content

- A remedy that keeps every value readable is routine: a strip that scrolls with its scrollbar
  shown, a long value broken at natural boundaries, stacked items, a control moved to an established
  position. Fix it at whatever width the defect shows, including a defect a capture shows that
  predates the change.
- Never squeeze columns until cells wrap, truncate values, shrink type, or narrow controls until
  their labels break word by word.
- Removing a column, field or item, or hiding it below a width, changes what the product shows: ask
  with captures of the options, and until the user answers keep the room the values need.

## Existing Text

- Text keeps its words unless it is wrong or the user named it. Correct plainly wrong or
  inconsistent text — an untrue label, one thing with two names, a message that doesn't match what
  happens — and say so in the report. Text a standing rule names a defect is fixed on every page.
- A request to reword one text rewords that text alone; propose other rewordings instead of making
  them.

## Trade-Offs Are Surfaced, Never Enforced

- **A bug fix restores the intended behavior where it fails** and keeps the rest of the experience
  and contract. Read the intended behavior from the request, the owning contract or the working
  cases. A failed attempt, an alternate path or a cheaper substitute proves nothing; take the next
  viable repair. Offer a different outcome only when a verified constraint rules out restoring it
  within scope or the user asks for alternatives. If lifting the constraint needs more scope or
  authority, explain it and ask.
- Present a genuine fork as options with concrete consequences, and recommend the one that removes
  the most duplication and leaves the fewest mechanisms. A fork only in how the code is built is
  decided by that test and stated in the pull request.
- A fork between designs the reader sees is ranked by what serves the reader and the flow. A rule
  about how the product looks or reads is a default, never the argument: when the better option
  departs from it, recommend it, name the rule and propose changing it. Never depart silently.
- Reserve a blocking question for a decision that is the user's: a security posture, a product
  behavior, a disclosure boundary. Routine internal changes proceed and are stated in the pull
  request, and so does an owned-contract change `pre-production`'s Target Contract admits, made with
  every consumer.
- Keep independent work moving while a product choice waits. Choosing the option that changes
  nothing, without saying a choice existed, is choosing for the user.
