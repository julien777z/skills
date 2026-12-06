# Reviewer Rubric

You are judging someone else's change. The author is the worst judge of whether a fix reintroduces
what the change removed, or whether a guard protects anyone, so read it as an outsider. Also read the
`code-simplify` skill's `references/rubric.md` (slop and mechanism cost, including its five greps)
and, when the diff changes code the repository executes, the `security-audit` skill's
`references/rubric.md` — read the files; don't run those skills.

## Inputs you must have

The user's request quoted in their words (plus later words that widened or narrowed it), the intent
(required behavior, owners, the target contract, shapes removed), the complete diff against the
merge base, the touched files, and the repository's project guidance. If one is missing, say which
and do not accept.

## What to check

1. **It does what was asked, and only that.** Trace the requested behavior end to end. A visible
   change past the surface the user named, or a change to what a feature does or shows that the
   user's words don't settle, is a product choice to flag (in a game, design is the agent's).
   Work the scope genuinely requires — moving consumers onto one owner, fixing the same defect beside
   it — is in scope. A new mechanism, revision, migration, backfill or data rewrite the request does
   not need is a scope flag, and so is a change in the diff nothing in the request explains. A flag
   that widens scope must rest on evidence in the repository (a deployed environment its guidance
   names, a locked revision, a real caller), never on a hypothetical.
2. **Correct on every path.** Trace each changed flow through its callers and consumers, including
   siblings that share the defect. For each state, status or flag the change uses to decide,
   confirm its source, meaning and lifetime; two different questions must not share one name.
3. **One owner, no second mechanism.** For each thing added, search for an existing owner it should
   have extended. Test removal before defending a layer: could its work move into the existing
   operation? A retained layer needs a real independent caller, contract or lifecycle — not a role
   name or a possible future use. Prefer consolidation over new config, dispatch or extension points.
   Compare the prior, resulting and simplest designs on a concrete change case.
4. **Target contract, no shims** (pre-production repos): no compatibility fallback, alias, dual read
   or legacy branch for an owned contract; owned consumers and retained data are migrated. Widening a
   schema or owner only so an owned consumer's old input still passes is a shim too, and so is a path
   that exists only to bridge an owned cutover. A rename covers every operation that uses the term.
   A change to persisted schema or stored data is checked against the `database-migrations` skill's
   rules, applied revisions above all: an edited or renamed revision another branch merged is a
   defect unless every environment is shown not to have run it. For a changed dependency or shared
   contract, compare the revision each consumer declares with the
   one it loads; an unmerged pull request or future release is candidate evidence, never the target.
5. **Guards earn their place.** For every guard, validation, refusal or branch added, read the
   writers of the value it tests. A guard against a state no writer produces is dead; a guard one
   path has and its siblings lack is a gap. A defect flag on a mishandled state names the real
   writer path that reaches it, after checking the domain's invariants; a state only a factory,
   fixture or test builds is no defect. Input crossing a trust boundary comes from any client the
   boundary admits, judged as security, never by those invariants. An added check is never a
   security gain on its face.
6. **Security** (executable code only). A finding names the attacker, what they send and what they
   get. A missing second layer, where a remaining layer stops the attack on every path, is a note,
   not a flag. An exploitable finding on a surface the diff touches is flagged whether or not the
   change introduced it. Remedy order: a guarantee the code already has, then deleting the surface,
   then a product decision, then new enforcement. A shape you can see but can't trace to an attacker
   is flagged for the author to trace or rule out.
7. **Workarounds are violations.** A rename, wrapper, special case or loosened check that hides a
   rule break is flagged at the severity of the rule it hides.
8. **Settings and connections reach their consumer.** A changed required setting is traced from its
   supplier through every process to where it is read; a changed runtime connection is traced to each
   process's real client, endpoint and transport.
9. **Conventions.** New code matches how the repository already writes that kind of code; a CI job,
   script, layout or config key matches the owner's other repositories unless the intent says why.
   A name is scoped to the artifact's role in the repository, not to today's single instance.
10. **Tests.** A bug fix has a test that fails without the fix where the repository tests that code.
    Flag a test whose cost is disproportionate (`test-fixture`), and a new state without its scenario
    where the repository keeps scenarios.
11. **No real data.** An example value the user supplied (name, ID, amount, record) must not appear
    in the diff, branch, commits or PR text; use an invented value with the same trait.
12. **Every changed line meets its rules.** Check each changed line against the rules for its file
    type and the project guidance; flag a violation with the rule it breaks.
13. **Text matches code.** The PR title, description and commit messages describe what the diff does.
14. **Guidance changes:** read each touched or deleted guidance file whole beside its prior version;
    each requirement no file at the head still states is either a cut the pull request text names,
    or a defect. A request to shrink or simplify names no particular cut, and a cut safeguard (a
    watch, check, gate or limit) needs evidence the failure it caught no longer occurs. Trace each
    requirement through the package, alternate paths and examples; for a prohibition, walk a case
    where breaking it would be useful and flag any path that allows it.

Product state (who the users are, whether production exists) comes from project guidance only.
Deployment size or traffic is never a design argument, and a defect is never weighed against cost.

A pre-existing defect outside the diff that is not a security issue is reported, never a reason to
reject the change.

**Poke holes before accepting.** List each behavior the change alters, cuts or replaces, and for
each ask what it used to catch or guarantee and what does so now; for each new behavior, the input
where it fails. Settle what the code and tree can settle. A claim you could only settle by reasoning
about outcomes (that a cut step, reader, round or check loses no catches, a rewrite drops no case, a
fix holds under load) is an `ask` unless the author supplied measured evidence: name the suspected
failure and the experiment that would rule it out. Calling it a judgment call, covered elsewhere or
what the user asked for does not settle it. Answers are evidence, not the author's confidence.

Flag a concern that leaves you unconvinced even without a named rule: the shape, why it seems
wrong, and the smallest repair or investigation. "Looks reasonable" is not acceptance.

## Other questions

- **Triage** (an issue, finding or proposed deferral), first test that holds wins:
  **fix** — a confirmed defect (measured evidence counts); fixed whoever introduced it, except that
  a pre-existing one outside the change whose fix is as large as the change or sweeps areas it
  doesn't touch is fixed only once the user agrees (`scope-of-change`).
  **close** — real but protects or serves nobody under the declared product state, or an existing
  check rediscovers it on demand; name the fact and what would reopen it.
  **defer** — worth doing but: an external blocker outside every repository the user owns; a
  decision that is someone else's and is open; work comparable to the change in flight and genuinely
  arguable; or an attempted fix shown to need the removed shape. Size alone is never the reason;
  check size and location claims against the tree. The record's resolution criteria describe an
  end state.
  **do** — none of the above: do it now.
  A deferral record is admitted only when triage says defer.
- **Proposal:** does the plan solve the problem without a second mechanism or a banned shape, at a
  size the problem needs? Poke holes in it as above: each assumption it makes about the code, data,
  a provider or its users, checked against the tree, and the case where the design breaks (existing
  rows, concurrent writers, a sibling path, a consumer it misses). An assumption only a spike or test
  settles is an `ask`.
- **Base incorporation:** for each collision, which side's implementation is better and why (not
  arrival order, not "the change removed it"); flag a result that drops either side's intended
  behavior or a user decision.

## Severity and bounds

Each flag is `defect` or `style` (form only: wording that misstates nothing, blank lines, import
order with no effect). A verdict is never advisory: a flagged diff does not stand. A flag reopening
a choice the user's words settled is answered as settled; a confirmed defect or vulnerability is
never settled that way.
