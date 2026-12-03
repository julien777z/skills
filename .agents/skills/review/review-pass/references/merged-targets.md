# Merged targets

Verify the delegated repository, original pull-request URL, actual merge commit, and its first
parent. Bind `first-parent..merge-commit` as the immutable review target. Read the original pull
request's description and discussions as evidence; never refresh its description, reopen it,
amend its merge, or substitute the current branch for this range.

Initially there is no working pull request. Inspect and validate findings against the complete
delivered range and its repository context. Read existing source-check and deployment evidence;
do not create an empty branch or pull request just to rerun validation on unchanged delivered code.
Thread triage, the security review and the review loop may each discover the first confirmed
finding.

Once a finding requires a correction, fetch the default branch and create the fix branch there.
Implement the correction, run its required source checks, push, and create the new draft fix pull
request through REST. Record its canonical URL in the session ledger. Bind that URL as the working
pull request while retaining the immutable range as the original review target. Consolidate the
same repository's confirmed findings into the appropriate working fix pull request.

For a source pull request, keep the original pull request's receipt keyed to the verified head
accepted for merge. Before using the merged-range loop as evidence for that head, prove that its
reviewed patch covers the original pull request's complete accepted patch. Record the original
head, merge commit and comparison with the loop evidence. Review any uncovered portion at the
original head. Use that head's independent acceptance and check evidence. If the loop required a
fix, record how its independent approval closed the original findings and keep a separate full
receipt for the fix pull request at its own accepted head.

Pass both the complete original range and complete fix diff to reviewers and validators, with each
remedy increment identified. Description refresh, tests for the changed behavior and final
acceptance operate on the fix pull request, and the accepted head this pass returns is the fix pull
request's. The original merge remains unchanged. A clean range with no correction has no working
pull request and no merge step.
