---
name: share-media
description: "Show the user what they need to see where the harness shows them: screenshots, recordings, rendered previews, spoken audio, and any table, plan, list or file a report or question relies on. Use before sending any file, image or recording (read it whole first), whenever work produces captures of a product, site, game or generated image, before a question whose supporting material isn't in the question itself, when per-item detail runs past five items, and when the user asks to talk by voice or hear replies read aloud."
short_description: 'Show captures, option previews, spoken replies and the material a reply relies on where the user reads.'
---

# Share Media

## Reading a capture

- Read every file, image and recording whole before sending it, and every capture taken to check
  work, whoever made it; never send one unread.
- Look at the frame before reading anyone's account of it — a description read first narrows the
  look to its claim. Go region by region (each section, banner, message, badge, empty state and
  control) and ask whether the product should show that, there. In a rendered scene (a game, a 3D
  view), check every subject and what it touches: passing into a wall, ceiling, ground or object,
  floating above its support, hidden behind something.
- Fix what the reading finds, in any region, before sending (`scope-of-change`), and send the fixed
  capture. The defective one goes out only as the before half of a pair; a defect a named gate holds
  goes out with that gate named.
- Every caption says what it shows — a page by its name as the reader reaches it ("the album's
  Sharing page"); anything else by subject, device or width, and state — then what the reading found
  wrong and whether it was fixed, or "read every region, nothing wrong". "The new toolbar renders"
  alone is incomplete.

## When and where captures go

- A capture of a change (the screen after an edit, a before-and-after pair, a generated design) is
  shown as soon as it is read, while work continues — never held for the final report. A capture
  nobody asked for that shows no change (navigating, diagnosing, a baseline) stays saved, except as
  the before half of a pair; one the user or the running skill asked for is shown as made.
- A page capture leads with a width where navigation shows the page's place, for the role whose page
  it is; a phone-width view or close-up goes beside it, never alone.
- Each capture sits directly under the text it belongs to: item text, its captures, next item, then
  a short closing line. Never point to captures by position or an earlier message ("the screenshots
  above"). An item raised again later shows its captures again; a question's captures come just
  before it.
- Show it in your own reply, in the part the harness shows (below) — never through a tool that posts
  as the user or in text the harness folds away. Keep files in the worktree's
  `.agent_sources/captures/`, copying elsewhere only when the viewer can't read there.

## Workers' captures

A worker hands each kept capture up as soon as it has read it; the delegator reads it whole, shows
it, and sends any defect back. A brief asking for captures names the route: a mid-run message channel
the host gives the worker, else an append-only list file in the delegator's working-files folder, one
line per capture `<absolute path><tab><caption>`, watched by exactly one event watch (re-armed when it
expires). A periodic look at worker output catches what the route missed; an unsent capture found
there means the route gets fixed.

## Files

Per-item detail past five items, and the user's copy of a plan a skill gates, go in a file linked
from your reply; the result text stays the turn's final message. Items with captures stay in chat.
A file opens with the table or summary its detail belongs to; several text reports go as one
markdown file. A bare path reaches no cloud or remote user. Send what a subagent produced yourself.
Where the harness has no file route, say so and inline what fits.

## Previews for a choice

A choice between substantially different versions (layout, structure, controls, or how a game or
generated image looks) shows every option rendered, at the devices or widths where they differ.

1. Read each option whole.
2. Make one image per option with its views side by side, for example
   `ffmpeg -i a.png -i b.png -filter_complex "[0]scale=800:-2[a];[1]scale=800:-2,pad=800:<h>:0:(oh-ih)/2[b];[a][b]hstack=inputs=2" option-A.png`.
3. Show each image under its caption with a line on what it does, then ask through the question tool,
   never in chat, naming options by caption (never position) and saying what each does.
4. If the user says they can't see the previews, fix the route and show them again before asking.

## Spoken replies

Only when the user asks to talk by voice. Speak only replies that clarify — restating what you
understood, naming what's unclear, asking one or two questions — never committing to undescribed
work. Reports, progress and replies heavy with links, code or paths stay text unless asked.

1. Write the reply first, the spoken part in short sentences, leaving code, paths, links and tables
   to the text.
2. The voice is an OpenAI-compatible speech endpoint: `VOICE_REPLY_SPEECH_URL` (default
   `http://localhost:8880/v1/audio/speech`), `VOICE_REPLY_MODEL` (`kokoro`), `VOICE_REPLY_VOICE`
   (`af_bella`). The default local Kokoro service (installed by `uvx voice-mode-install`) is checked
   at `http://localhost:8880/health` and started with `voicemode service start kokoro` when down;
   the first clip after a start is slow.
3. From this skill's folder, run `python3 scripts/speak.py <output folder> <clip name>` with the
   spoken text on stdin (no `-I`; a plain file name). It prints a self-contained HTML player page.
4. Show the player, then the reply's text under it; a question it speaks then goes through the
   question tool. A failed clip is reported with its error and the reply goes out as text. Never
   play a clip on the agent machine's speakers.

## Harness compatibility

- **T3 Code:** a capture is a Markdown image with its absolute path,
  `![caption](/absolute/path/capture.png)`; a file is a Markdown link to its absolute path. Only the
  message that ends the turn is shown, so captures, tables, plans, option lists, file links and a
  question's facts go there (a mid-work capture goes out when the turn ends on a background wait).
  The question itself never goes in that message: record it in the task notes (`session-ledger`),
  end the turn, and ask it through the question tool first thing next turn. Under Claude Code, a
  few-second background shell command started just before ending re-invokes you; otherwise close
  with "Reply when you've looked and I'll put the choice to you." — that reply only opens the
  question and approves nothing. `t3_thread_send_attachments` posts as the user: never use it for
  your captures. A spoken reply's player goes through `html_render` at height 80 (an audio link
  doesn't play for a remote client).
- **Any other harness:** use its own way of attaching or rendering a local file in the reply, and
  show a player page as it shows a rendered HTML preview (else send it as a file); with no route,
  say so and inline what fits.
