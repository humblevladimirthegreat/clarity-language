---
{
  "status": "finishing",
  "epic": "optimization.md",
  "priority": 13,
  "after": [],
  "related": [
    "example-pair-parse-once"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "skipRetro": true,
  "kind": "algorithm",
  "audit": "review"
}
---
Shorten the round trip of a doc example whose realized text is its source text byte for byte, which is 2069 of the 2358 trips that pass. The round-trip test is the slowest test file and runs alone in its shard, so this cuts the critical path of `npm test` and every `npm run round-trip`.

**Decided (user, 2026-12-08):** the whole shortcut, which skips the idempotence step on a same-text trip, plus a unit test that pins down what that step checked there.

**Why the skipped step is safe.** On a same-text trip the idempotence step reads the source text again, now without the source label. That label is only the prefix of each sentence id (`readParse`, `src/interpret/read.ts` line 838: `source:0.0` becomes `t:0.0`), and the realizer uses ids only to match one id against another (`src/realize/body-stand-in.ts`, `src/realize/grounds-offset.ts`) and to test an id's ending (`src/realize/frames-binder.ts` line 129). So on these trips the step checks only that realizing is deterministic and does not depend on the id prefix. The new test keeps that check.

**The change.** `tripEntry` (`src/round-trip/round-trip.ts` lines 85-107) handles a realized trip in three steps. It judges the realized text against the source with `sameReadings` (line 92), which runs `readText` on both texts (`src/interpret/equal.ts` lines 34-44). Then it reads the realized text with `readTurn` and realizes it again to check idempotence (lines 99-105). When `out.ageben === entry.ageben`:

1. **Read once.** Read the text once and compare it with itself: `canonicalReadings(readText(text.normalize("NFC").trim(), tables), tables)` once, giving `"different"` with the same error text `sameReadings` gives when it throws, and `"same"` otherwise. `compareCanonical(a, a)` is always `"same"` (`equal.ts` lines 47-57: each unordered pair finds itself as `kept`, and the sentences match), so the verdict is unchanged. A `sameText` helper in `src/interpret/equal.ts` beside `sameReadings` may hold the one-read form. This saves about 0.6 s.
2. **Skip idempotence.** Return the trip without the idempotence step, since the text it would read back is the one the entry was read from. With step 1 this saves about 3.7 s.
3. **Pin the prefix.** Add a test to `src/round-trip/round-trip.test.ts`: for three to five doc examples, `realizeAll(readTurn(text, tables, "x"), …)` and `realizeAll(readTurn(text, tables), …)` give the same gloss. At least one has two or more sentences whose readings link across sentences with a stand-in (find one with `node scripts/find.mjs`), and at least one has a reading whose id ends in `/m` and a number (the `frames-binder.ts` test). Name each example's text in the test, not its index.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, at load 1.6 to 3.7:

- `src/round-trip/round-trip.test.ts` takes 17.9 s on its own (`timeout 120 npm test -- src/round-trip/round-trip.test.ts`), almost all of it in the ratchet test (line 658, `roundTrip(tables)`). In the main checkout's last verify it ran alone as `shard 2/4: 1/1 passed (31.1s)`.
- Of 2358 ok trips, 2069 have `out.ageben === entry.ageben`, and no trip that is not ok has it.
- Timed warm over those 2069 trips: `sameReadings` takes 1.19-1.22 s and the second `readTurn` 0.77 s, against 6.25-6.29 s for `tripEntry` over all 2389 entries. The second `realizeAll`'s share of the rest puts it at about 1.7 s. The three steps come to about 3.7 s.

**Files:** `src/round-trip/round-trip.ts`, `src/round-trip/round-trip.test.ts`, and perhaps `src/interpret/equal.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; write a scratch script `tmp/scratch/rt-dump.ts` that prints `JSON.stringify(roundTrip(loadDefaultTables()), null, 1)`, and run `npx --no-install tsx tmp/scratch/rt-dump.ts > tmp/scratch/rt-before.json`.
- After it: the same to `tmp/scratch/rt-after.json`, and `cmp tmp/scratch/rt-before.json tmp/scratch/rt-after.json` prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
- To re-measure (not a check): `time npm test -- src/round-trip/round-trip.test.ts`, before and after; expect about 3.7 s off, less the new test's time.
