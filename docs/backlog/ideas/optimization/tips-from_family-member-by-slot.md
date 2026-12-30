# Tips from the run of `family-member-by-slot.md`

**Status:** IDEA (2026-12-30)

One phase, 26 minutes, $3.62, 1.12M weighted tokens, no subagents.

## Problem

Time finding:

2. **A scoped check ran in full before the full `verify` of a one-cluster story** (P1, calls 45 and 51; high confidence on the times, medium on the saving). About 6.6 critical-path minutes.
   - Call 45 ran `verify -- --changed` (396 s, 201 test files). Then `engine-diff -- --diff` and `round-trip -- --check` ran (4 minutes with their wait), and call 51 ran the full `verify` (437 s), which covers all that the scoped check covers. Both passed.
   - The owner followed the rule: `.runner/agents/phase-owner.md` (*The checks here*) lets a last cluster skip the scoped check, but has one that runs `engine-diff` or a drill first take it, since a fix after the full `verify` reruns them.
   - Here that guarded a rerun of about 1 minute of work (`engine-diff` reported 57.9 s in all) with a check of 6.6 minutes, after typecheck and over 1,000 tests chosen by name had passed (call 43).

## Sketch

2. **For finding 2:** in `.runner/agents/phase-owner.md` (*The checks here*), narrow the exception: a last cluster that runs only `engine-diff` or `round-trip -- --check` before the full `verify` takes no `--changed`; it runs typecheck, the tests of the code it changed and the quick lints, then those two, then the full `verify`. A drill, which takes much longer, keeps the scoped check before it. When the full `verify` fails, the fix is checked by name, and `engine-diff` runs again only if the fix touched the engine.
   - **Confidence:** medium, from one run
   - **Tier:** `needs-user: it drops a check that a standing rule asks for`
   - **Probe:** `phase-owner: bash /engine-diff -- --diff/`

## Open questions

- **Should a last cluster that runs `engine-diff` skip the scoped check?** Options: always; only when no drill or other long run comes first; never, as now. **Recommendation:** only when no drill or other long run comes first (medium confidence). The full `verify` still runs, so nothing goes unchecked, and a failure costs a second full run in place of the scoped one.
