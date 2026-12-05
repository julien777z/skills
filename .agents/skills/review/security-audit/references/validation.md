# Validation

Each refuter or verifier holds one finding (or one subsystem's findings when a cap groups them),
reads its section here at the installed path with the rubric, and gets only the finding in its
brief. Without agents, apply both in process.

## Refuting a finding

Merge findings that share a root cause first. The brief states the finding's title, claimed attack,
impact and trace.

```
Your job is to disprove this finding. Read the actual source at every step of the trace and apply
the rubric's Precedents and five tests. Return one of:
- "CONFIRMED: <why it is real, with the code that makes it exploitable>"
- "REJECTED: <what the finding got wrong, with code evidence>"
```

A confirmed finding is held with its id, severity, attack, impact, conditions, trace (file, line and
enclosing scope per step), root cause and smallest fix under the rubric. A trace that can't be stated
as real paths and lines verified against the source is verified further or rejected.

## Independent verification

Where a run verifies independently, one fresh read-only agent per confirmed finding:

```
You did not write this finding. Verify every factual claim against the source:
1. Each trace step: the file exists, the line matches, the enclosing scope is right, and the
   description matches what the code does.
2. The root cause exists as described.
3. The payload works: the endpoint and method exist, the input passes validation, the access checks
   pass as described.
4. The conditions are complete.
5. The fix stops the attack without breaking normal use.
Return "VERIFIED", "CORRECTED: <field>: <wrong> → <right>", or "REJECTED: <reason>".
```

Apply a correction and say in the report that the finding was corrected; drop a rejected finding or
report it as investigated and rejected. The result waits for this step.
