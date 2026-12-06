# Versions

- Reference external code and automation by a maintained version tag, or a maintained branch while
  developing or when no release tag exists. Never pin manifests, shared checkouts or workflow
  references to commit hashes; lockfiles and release records may keep the resolved commit.
- **Every project the owner runs or consumes runs the newest stable runtime, base image and
  dependency releases it works with.** Read "newest" from the publisher's release list or registry at
  the time, never from memory; check a version the user names the same way.
- A move to newer releases updates what the project actually runs: version file, container images,
  CI and lockfile, plus the code the new releases need, including an owned package that only widened
  its range. A CI leg left on the old release, or a dependency held below newest, is not the move.
- A change touching a manifest or lockfile for another reason adds its dependency at the newest
  stable release and moves nothing else.
- **Hold a release back only where an install or test shows it failing** on the project's runtime,
  such as an uncontrolled dependency pinning it, and name that failure in a comment beside the
  constraint. A pin in an owned package is widened there instead. A migration the newer release
  needs is part of the move, never a reason to hold.
- Widen an owned project's supported range to admit newer releases, and raise its minimum once the
  lower release no longer makes sense (the code or formatter would stay on old syntax). A library
  published for outside consumers keeps its language rule's range.
- **Resolve for the target before choosing an older runtime or base image.** Set the version in the
  repository's existing version source and use it in CI, the build and the resolver. When an install
  fails against the lockfile, refresh the affected and transitive packages for that version and the
  supported platforms, reinstall and rerun the failing check. Consider an older runtime only when
  fresh resolution shows an incompatible requirement the owner can't update, recorded with its
  failing check beside the hold.
