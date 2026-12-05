---
name: merge-conflict
description: Bring the base branch into a branch — a merge, rebase, pull, branch update, or a conflict Git or the host reports — by comparing what each side did and keeping the better answer. Use whenever the base is brought into a branch, whether or not Git reports a conflict, when a pull request is un-mergeable or its base moved before final acceptance, or when an already applied local overlay input needs conflict resolution.
short_description: 'Bring the base branch into a work branch, resolve conflicts, and validate the result.'
---

# Merge Conflict

Incorporating the base is a change of its own and is reviewed as one. A clean hunk and a conflicting
hunk can both put two answers to one question in one tree.

## Neither side wins by default

- The branch isn't right because it is yours, and the base isn't right because it landed first.
- Never resolve by side: no `ours`, `theirs`, checking out one side's file, or taking every hunk
  from one branch. Read every conflicting file on both sides before writing any of it.
- Once a comparison names a winner, move code that takes the losing shape onto the winner in the
  same change, whichever branch it came from.
- Where either side changed agent guidance, read both sides' guidance changes together even without
  a conflict: one case given two answers in different files, a citation of a section or skill the
  other side moved or removed, a rule restated where its owner changed. Resolve each as a conflict
  and run the guidance validator before pushing.
- Read each side's intent: the incoming change's from its commits and pull request, the branch's
  from its intent and the user's decisions. Check each side's edits against the other's intent;
  never carry an incoming change in as written.
- A conflict is **material** when keeping either side drops or reverses what the other side exists
  to do, or a user decision — say, one side keeps a form's entered values after a failed save and
  the other clears it. Where evidence settles which intent holds (a later user decision, a guarantee
  the other side never meant to remove), keep it or a design meeting both, and record why; a brief
  telling you to keep one side is not evidence. Otherwise ask the user — each side's behavior, the
  change that made it, your recommendation — and hold the result's push or install until they
  answer, continuing independent work. Two shapes for one behavior, wording, placement or a moved
  citation is not material; the comparison settles it.

## Procedure

1. **Target.** A source branch incorporates its current base: record the previous merge base, fetch
   the exact base and head with explicit refspecs, confirm them on the host, and merge the base (or
   rebase where the repository's convention and your ownership allow; never rewrite a branch
   someone else is working). A local overlay uses the input, comparison base and overlay its caller
   supplies, without fetching, merging or rebasing its source. Preserve unrelated edits throughout.
2. **Read the whole incorporation**, not the markers: diff the previous base to the new base (for an
   overlay, the input against its base) and read it against the branch's diff. Every place both
   touched one question is a collision, marked or not.
3. **Compare each collision** on what the two designs do in this tree, under `pre-production`'s
   target contract — a legacy path never survives for keeping old behavior. Before editing, name the
   better answer and why: fewer mechanisms, less duplication, the failure modes each has produced. A
   design already duplicated in its tree is evidence. Then keep the branch's shape, take the base's,
   or combine what each lacks into one mechanism, and record the reason.
4. **Ties.** Apply `scope-of-change`'s fewest-mechanisms test; if still tied, the two are one design
   under two names — use the spelling the repository already reads. Never a coin flip.
5. **Keep required behavior.** Migrate affected consumers and retained data before removing an
   obsolete shape; dropping required behavior is a defect. A close choice changing an interface
   others build on goes to `council` (Ask mode). Block only when a safe resolution needs an
   unauthorized product decision or a contract an outside consumer speaks.
6. **Check the tree.** Remove every marker and run `git diff --check`. Read the changed-file list
   against the base: restore any path the branch never edited that now undoes the base's work, and
   inspect its siblings. An overlay keeps paths unrelated to its input and returns the resolved tree
   and decisions to its caller, publishing nothing.
7. **Finish a source branch.** Regenerate lockfiles, generated contracts and mirrors with the
   repository's tooling, never by hand. Run the pre-push checks (`github.md`), push, and re-query
   mergeability. Ask `acceptance-gate` the base-incorporation question when a collision was
   resolved; a clean incorporation disjoint from the change needs none.

## Output

```markdown
Base incorporated: <previous base>..<new base> into <branch>; <n> collisions — <n> branch shape
kept, <n> base shape taken, <n> merged; gate: accepted | flagged and corrected | not required, clean and disjoint.
```
