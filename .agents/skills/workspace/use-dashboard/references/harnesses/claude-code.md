# Claude Code

In Claude Code (terminal, desktop app or web), deliver as an **Artifact** through the session's HTML
artifact tool and its current schema.

- Render with `--fragment` when the tool supplies the document skeleton, the full page otherwise, and
  publish it as plain HTML so the shared template is what the reader sees.
- Update the artifact the **Delivery** lookup found; create one only when there is none. Follow the
  tool's icon, description and size requirements.
- Inspect the save receipt and read the saved content when supported. Check rendering and controls
  on the locally rendered full page in the browser `use-browser` selects — never the published link,
  which only the user's account opens. Return the link and name anything left unverified.
- When the tool is absent or refuses (such as a session without a claude.ai account), use the browser
  route and name in one line the sign-in the refusal asked for.
