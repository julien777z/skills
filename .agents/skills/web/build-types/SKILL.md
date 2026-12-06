---
name: build-types
description: Regenerate generated API types from an OpenAPI document, using the API contract this branch deploys with. Use when API request or response shapes change, including on an API branch this branch deploys with, when tsc reports a property missing on a generated schema, or when asked to refresh, rebuild or sync the API types.
short_description: 'Regenerate generated API types from an OpenAPI document, using the API contract this branch deploys with.'
---

# Build Types

Generated API types are output of the OpenAPI contract: regenerate them, never hand-edit them. A
hand-written entry that typechecks hides the drift the file exists to expose.

1. Read the exporter, generator command and pinned version, generated-file path, deployed contract
   URL and consumers from the repository's tooling, configuration and README.
2. Take the document from the API this branch deploys with: a local export of the API branch whose
   change it consumes, or the deployed API when it needs nothing undeployed.
3. Regenerate the whole file with the pinned generator — never splice one schema, and never let an
   unpinned version reformat the file.
4. Update every consumer to the new shape, including string-based field access a type check misses.
   Review the whole generated diff for source or version drift, then run the pre-push checks.

- The pull request that consumes an API change carries its regenerated types — never a pull request
  branched off it or a follow-up after the API deploys, and never a question for the user. Its
  description states the API contract it needs in this repository's terms.
- A field absent from both the backend and the deployed API is fixed in the backend contract, not
  here.
