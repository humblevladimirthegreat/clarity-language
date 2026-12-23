# Tips from conversation-follow-ups-2026-12-23

**Status:** IDEA, 2026-12-23 (retro of `conversation-follow-ups-2026-12-23.md`).
**Related:** `scripts/verify.ts`, `scripts/lib/verify.ts`, [conducting.md](../../../meta/procedures/conducting.md#quiet-verification)

Two phases, each a phase owner alone (`57f8433a`, `9527a820`): 2.3M weighted, $7.84, 47 min. First estimate 1 phase.

## Problem

2. **`verify -- --wait` answers with the start baseline's line whatever the owner waits for: about 57k weighted tokens and 1 minute.**
   - P1 ran it for C1's scoped verify (calls 33 and 37). It returned in 2 s with `BASELINE saved …`, since a scoped check holds the checkout's lock shared, as `--wait` does. The owner then looked at `ps`, `ls` and the log in a turn of its own at 215k (call 35, 32k), and slept 60 s (call 38) for a check that had ended 82 s before the sleep began.
   - P2 ran it for the phase's full verify (call 37). It waited the full 6.4 minutes, then printed the baseline's line and not the result, so another turn read the result (call 38, 25k).
   - Each wait should have cost one call that ends with the result, or that says at once that it does not cover a scoped check.

## Sketch

2. **Have `verify -- --wait` say what it waited for** (confidence: medium). In `scripts/verify.ts` and `baselineLine`'s neighbours in `scripts/lib/verify.ts`, keep the baseline's line as it is and add at most one line after it:
   - when a full `verify` of this checkout finished during the wait, that run's own summary line (`verify: PASS, …`), as its log holds it;
   - otherwise, `a scoped check is not waited for: its result comes with its completion notice, or with one until loop on its output file`.

   `scripts/verify.test.ts` matches the first line alone, so it still holds; add a case for each new line. Only these two scripts and their tests use the line.
   - **Tier:** `needs-user: the log never holds the summary line (scripts/verify.ts only prints it), and scripts/build.mjs lets the lock go before verify compares and prints, so --wait would also need the line written to the log and a second, bounded wait, which the sketch does not design`
   - **Probe:** `phase-owner: bash /verify -- --wait/`

## Open questions

1. **Should `--wait` also wait for a scoped check?** (a) No: it says so and names the wait that works. (b) Yes: it takes the lock exclusively, but then it also blocks new scoped checks and waits behind every leaf's. **Recommendation:** (a) (confidence: medium).

## Sizes

- `permissions-follow-ups-2026-12-23`: 2 to 3. The same kind of work: values threaded through engine call paths, with an `engine-diff` for its solver and reader parts. Its three parts sit in three subsystems, about 138k, 223k and up to 304k by `outline --cluster` on whole files; the ratio's 4 is too many, since the parts read some long files by ranges.
- `forms-follow-ups-2026-12-23`: left at 2. Its cost is respelled keys, rows and page tags, not call paths.
- `tooling-follow-ups-2026-12-23`: left at 1. Three small script and site fixes that share no engine code.
- Stories outside the epic: left alone, judged by their summary lines only; none is a bundle of engine follow-ups.
