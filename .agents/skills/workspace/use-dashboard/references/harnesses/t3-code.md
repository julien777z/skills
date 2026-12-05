# T3 Code

When the user reads in T3 Code, whatever runtime runs inside it, deliver in the conversation.

1. `html_preview` the full page's absolute path; fix any console error or refusal it reports.
2. `html_render` the same path with a `title` naming the dashboard and the largest `height` the tool
   accepts; the frame fits the content and the reader can switch pages inside it.
3. Show every later render the same way, so the conversation holds the current page.

Use a publishing tool the runtime brings (such as Claude's Artifact tool) only when the user asks
for a published link. If this route is unavailable or refuses, the browser route applies.
