# Codex

In Codex with the Pages tools, publish the dashboard as an executable visualization in a text Page,
applying `pages:write-page`. Honor a named Page or Space; otherwise create a private Page.

1. Read the Page tool schemas. Render with `--fragment` and measure the UTF-8 size against the
   visualization limit.
2. Create a Page only when the **Delivery** lookup found none. Read the Page and its guidance before
   inserting.
3. Within the limit: `create_page_visualization` (with `base_sequence` when the read gives one); to
   update, `replace_block` with the observed block ID and hash, keeping the rest of the Page.
4. Over the limit but within `write_page_reference`'s: upload the HTML, confirm
   `file_access_confirmed`, and compare byte size and SHA-256 with the rendered file. Put the
   opaque file ID from the returned `library-file:<id>` or `project-file:<id>` reference, unchanged,
   in a standalone `![Title](visualize:<file-id>)` block, re-read the Page, and `edit_page` with
   fresh sequence and block guards. If access is unconfirmed or the upload
   outcome unknown, check Files or Library before uploading again. Too large for both: report the
   failure and keep repairing — never trim data.
5. Inspect the edit receipt and read the Page back. After an error, reconcile any uploaded file and
   the Page before retrying; never create another Page or visualization to escape an uncertain
   result.
6. Verify the saved reference and, where `read_page_reference` allows, its size and SHA-256. Check
   navigation and controls on the locally rendered full page in the browser `use-browser` selects,
   not the published Page. Return the link, separating what was saved from any digest, rendering or
   interaction left unverified; reading the HTML source is not proof it rendered.
