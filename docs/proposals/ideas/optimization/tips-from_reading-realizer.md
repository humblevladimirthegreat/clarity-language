# Token tips from the reading-realizer run

**Status:** IDEA, 2026-11-30. Written from the full run of `reading-realizer.md`, phases 5 to 11 (11.8M weighted tokens over 8 sessions and 16 workers; the run stopped at phase 11 and will resume).

**Related:** [scripts/round-trip.ts](../../../../scripts/round-trip.ts), [src/round-trip/round-trip-ratchet.json](../../../../src/round-trip/round-trip-ratchet.json), [realizer.md § Round trip](../../../meta/realizer.md#round-trip), [proposals.md](../../../meta/procedures/proposals.md), [scripts/hooks/deny-prettier.mjs](../../../../scripts/hooks/deny-prettier.mjs)

## Problem

Costs are weighted tokens, summed per cause over every agent it touched. Worker calls ran at 90 to 105k context, so each extra call cost about 11 to 15k.

1. **A rise in the ratchet that was already there, traced again by each worker: about 240k, should have cost about 0.** In U12b (phase 8), `unit:linker` rose from the stored 42 to 43 because trips got further and stopped at a linker. The ratchet test allows that, and `--lower` never raises a key, so from then on every `--lower` printed *Not lowered (worse than stored): unit:linker rose 42 → 43*. A worker cannot tell from that line whether its own change caused the rise, so it checked by stashing its work and rerunning the round trip:
   - P8 U12c, calls 33 and 37 to 39: about 55k.
   - P10 U13b, calls 38 to 44: about 90k.
   - P10 U13d, calls 64 to 70: about 95k.

   The executor wrote the accepted rise into the plan's *Built* notes, but the briefs carried only an abridged *Built* and the digest, so the note never reached the workers. U13b and U13d each ended above the 40-call cap partly because of this.
2. **Prettier rewrote whole files, which were then restored and edited again: about 160k.** P5 R1, calls 33 to 38 (about 70k); P5 F1, calls 41 to 43 (about 40k); P11 U14b, calls 58 to 61, which included a second `verify` (about 50k). It should have cost 0. **Fix already in place:** commit 1c1a681 added the *No prettier* rule to `AGENTS.md`, a line in `.claude/agents/proposal-worker.md`, and the PreToolUse hook `scripts/hooks/deny-prettier.mjs`. It is listed here only to account for the run's cost.
3. **Searching for the few `different` trips: about 110k, should have cost about 30k.** A plain `npm run round-trip` prints `3 different` but not the texts. The script's header and [realizer.md § Round trip](../../../meta/realizer.md#round-trip) give only `gap:noRule` and `skipped:unread` as examples of verdict keys, so workers did not think to use `--texts different`, which works. Instead they reran the whole round trip, piping it to different greps, `--all-gaps`, `--tally different`, and `--detail claim edge:force slot:newMember --per-key 2000`:
   - P10 U13d, calls 47 and 49 to 55: about 80k, for one call's answer.
   - P8 U12b, calls 31 and 32: about 20k.
   - P9 U13c, calls 17, 19 and 40: about 15k.

The other *Inefficient* items each cost less than 30k over the run: S3's brief did not list the ratchet file, U12b ran `reading.mjs probe`, U13a ran a scratch probe twice, U14a passed a directory to `npm test`, and the phase 8 brief gave a wrong warning about calendar dates.

## Sketch

1. **Make `--lower` say whether a rise predates the unit.** In `scripts/round-trip.ts`, `--save` also writes `ratchetOf(trips)` next to the counts it saves now. `lowerRatchet` then marks each rise *already N at the save* or *since the save*. Executors already run `round-trip -- --save` at phase start (P8 executor, call 6). They would need to rerun it after committing each unit, so that the next worker's baseline includes the earlier units. A rise marked *since the save* is then the worker's own. Also, in `docs/meta/procedures/proposals.md` (the list of what a brief holds), add an item: copy any ratchet key accepted above its stored count, with the reason, into every later brief's notes on what was built.
2. Nothing to do: shipped in 1c1a681.
3. **Show the rare verdicts in the summary.** In `scripts/round-trip.ts`, after the counts, when `different` (or `gap:missingValue`) has at most about 10 trips, also print their texts with file:line, as `--texts different` does. Add `different` to the verdict examples in the script's header and in [realizer.md § Round trip](../../../meta/realizer.md#round-trip). Usage would then look like this:

   ```
   3  different
   …
   different: zalazun thebam vudurul. yal zalazun vezuvel. (evidentiality.md:311) …
   ```

## Open questions

- **How should an accepted rise be recorded?** (a) Compare against the `--save` snapshot, as sketched. (b) Add a `--lower --accept KEY` that raises one stored key and records the reason in the ratchet file, so the file stops reporting the rise. (c) Make the ratchet test fail on any rise, so the unit that causes one has to settle it. (b) goes against the brief rule *never raise the ratchet*, and (c) would fail on rises the plan expects (trips getting further). **Recommendation:** (a), plus the brief-notes line; **medium** confidence, because (a) relies on executors saving after each commit, which a missed save would quietly undo.
- **Print rare verdicts inline, or only mention `--texts different` in the docs?** **Recommendation:** inline, because the summary is the first thing every worker runs; **high** confidence.
