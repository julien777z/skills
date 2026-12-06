# Online Rollout And Recovery

- Validate startup and the affected operations of each component version on the schema it meets at
  every rollout and rollback stage, deferred contract migrations included; final-schema replay
  misses these.
- **Every row a running version reads is valid for it throughout the rollout.** A value derivable
  from what is stored is derived where it is read (`pre-production`'s **Retained Data**), so the
  previous version's writes already suit the new code and the release needs no hold.
- A conversion that can't be derived finishes inside the release switch's bounded hold, where
  incoming requests wait and none is refused: the previous version drains, a final pass converts the
  rows it wrote while the conversion ran, and the new code then serves. A hold reaching its bound
  cancels the switch cleanly, and the previous version serves the waiting requests.
- A design that still needs a refused request, a gap or a second release is changed, as
  `scope-of-change`'s **Repair the design that causes the defect, never work around it** says.
