# Repairs

## Narrow Options

- **A narrow option that adds structure is not smaller:** a derivative class, flag, parallel
  helper or second declaration added to avoid touching something, or a config key, compiler option,
  alias or exclusion that hides a tool's report (bundler warning, type error, lint, size limit). Fix
  the structure: split the module, remove the unused export, move the import.

## Shared Boundaries

- Before choosing a repair or standardizing behavior at a shared boundary, list the operations and
  consumers it promises to support and check which the change affects. Treat a named example as
  evidence. Cover every affected case, or trace its exclusion to an explicit user limit, an
  intentional capability difference or a separate mechanism, and carry that evidence into the
  proposal and review.

## Stored Settings

- When the change removes or renames a read of a value kept outside the repository (a CI or
  repository variable, a secret, an environment or hosted app's variable), list each store its reads
  resolve from. Once the change merges to the default branch, delete each value whose last reader it
  removed: the one the removed read named, and one it meant under a near-miss name. Until the merge,
  the default branch's reads still count.
- Search for readers as far as the store reaches: a repository's value against that repository, an
  organization's or other shared store's value against every repository and workflow it serves.
- This is the change's own work, not cleanup. Report each deletion. A value with a reader, or one the
  search can't clear, stays and is reported. A removal that needs a deployment or release waits for
  the user's word.

## Limits And Safeguards

- Add an execution limit, preservation step or restriction only for an evidenced requirement: the
  user's or repository's, a service contract, or an observed resource risk. A remote environment, a
  large dataset or a hypothetical production concern supplies none. Never invent a cutoff or shrink
  the requested outcome on that basis; do the authorized work and verify it. Keep limits an
  established contract requires.

## Scale

- A mechanism that can't grow past one process, core or container keeps that ceiling on the day it
  meets a hundred times the data; resizing is a number someone revisits under pressure.
- Where the environment can't demonstrate scale (a single-node database can't show contention, a
  small dataset can't produce a rate), say so and build for the target anyway. A measurement on a
  small deployment is evidence about that deployment only.
- This is no license for speculative distribution: the bar stays the cleanest result for the
  contract the released product needs.
