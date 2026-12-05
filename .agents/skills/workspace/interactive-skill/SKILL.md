---
name: interactive-skill
description: Give a skill a command-line-style menu of what it can do, skipped when the request already says which choice the user wants, otherwise asked, accepting the answer in any common form (a number, a name, a short prefix, "y"). Use whenever a skill that declares a menu starts or reaches a point where the user picks what happens next; such a skill asks only through this one.
short_description: 'Offer a skill’s choices as a menu, skipped when the request already says.'
---

# Interactive Skill

The calling skill declares each menu once, in a section named for it, as a fenced `yaml` block. Each
run takes the choice from the request when it gives one and asks only when it does not.

```yaml
prompt: What do you want to do?
kind: choice            # choice (default) | multi | confirm | text
choices:
  - id: plan
    label: Plan a trip
    detail: build a day-by-day itinerary          # optional one line
    aliases: [itinerary, schedule]                # optional other names
    when: the request asks to plan or lay out days  # requests that already pick it
  - id: pack
    label: Packing list
    available: the trip has dates and a destination # offered only when true
# default: answer an empty reply takes (confirm, text); example: sample answer (text)
```

## Resolve from the request

1. Drop choices whose `available` fails; number the rest from 1 in declared order. Every number
   means this numbering, shown or not.
2. Only the invocation's arguments and the user's other words pick — never the calling skill's own
   name or command. Arguments match as a reply does (so `2` or `y` answers). Otherwise a choice is
   picked by its `id`, `label` or alias as a whole word (any case), or when the main ask, read as a
   whole, is what its `when` describes. A choice the request rules out ("don't pack") picks nothing.
   A calling skill that says what may pick narrows this to exactly that.
3. A request that picks a dropped choice: say which condition is missing and run nothing.
4. Skip the menu when the request settles it (one `choice`, the `multi` set, yes or no, the `text`)
   or only one choice is available. Open with one line: "Running **Packing list**, from your
   request."
5. Otherwise ask. When it picked several of a `choice` menu, say one runs at a time. Never guess,
   and never pick a choice for being first or common.

## Ask

- Through the harness's question tool: each choice an option (`label`, `detail` as description);
  `multi` allows several; `confirm` is Yes/No, Yes labeled "Approved" when it approves a plan.
- A menu longer than the tool holds goes in pages of three choices plus "More choices" (never a
  choice itself) until four or fewer remain. `multi` picks add up across pages; a typed `all`,
  `none` or `1,3` answers the whole menu.
- `text`: two options — its `default` (else Cancel) and "Type it below"; the answer comes in the
  free-text field.
- Only with no question tool, write it in chat and end the turn:

```markdown
**What do you want to do?**

1. Plan a trip — build a day-by-day itinerary
2. Packing list

Please pick a choice to proceed.
```

  `multi` ends "Pick one or more, such as 1,3, all or none, to proceed."; `confirm` is
  `**<prompt> (yes/no)**` then "Please answer yes or no to proceed."; `text` is `**<prompt>**`,
  `Example: <example>`, then "Please type your answer to proceed."

## Match the reply

Trim; ignore case and surrounding punctuation. First matching row wins:

| Reply | Means |
| --- | --- |
| `cancel`, `stop`, `never mind`, `quit` (for `text`, only as the whole reply) | Canceled: run nothing, say so. For `confirm` this differs from `no`. |
| A number: `2`, `#2`, `2.`, `option 2`, `2nd`, `two`, `second`, `last` (optional `the`, trailing `one`/`option`/`choice`) | That choice. |
| An `id`, `label` or alias, or a prefix of at least three letters that only one choice's names start with | That choice. |
| `confirm`: `y`, `yes`, `yeah`, `yep`, `yup`, `sure`, `ok`, `okay`, `go ahead`, `do it` / `n`, `no`, `nope`, `nah`, `don't` | Yes / No. |
| `multi`: items separated by commas, spaces or `and`; `all`/`everything`; `none`/`nothing` | Those / every / no choice. |
| `text`: the answering option's label with nothing typed | Ask again. |
| `text`: anything else, or empty with a `default` | The text, or the default. |

- A reply that is a new request and states no choice drops the menu: return `canceled`, say nothing
  ran, take up the new request. (This exception to asking again covers only these menus.)
- A reply that states no choice (a correction, a complaint) is asked again as `global.md` says.
- A reply matching no choice, or several, gets the menu again with one line — "That did not match a
  choice. Please reply with a number from 1 to <n> or a choice's name." (`multi` adds ", all or
  none"; `confirm`: "That did not match. Please answer yes or no."; `text`: "Please type your answer
  in the free-text field.") — never a pick made for the user.

## Return

Hand back the `id`(s), `yes`/`no`, the text or `canceled`, and its source (request, reply, only
choice). The caller runs that branch without asking again, and nothing on `canceled`.
