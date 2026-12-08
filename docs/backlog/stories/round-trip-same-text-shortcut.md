---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": null,
  "after": [],
  "related": [
    "example-pair-parse-once"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "algorithm",
  "audit": "review"
}
---
Shorten the round trip of a doc example whose realized text is its source text byte for byte, which is 2069 of the 2358 trips that pass. The round-trip test is the slowest test file and runs alone in its shard, so this cuts the critical path of `npm test` and every `npm run round-trip`.

**Open decisions:** take (b), the whole shortcut, or (a), the exact form. (b) stops checking idempotence for a same-text trip, which weakens a check, so the user must agree that a same-text trip is idempotent by construction. The scout's recommendation is (b) if the user agrees (confidence medium), and (a) otherwise.

**The change.** `tripEntry` (`src/round-trip/round-trip.ts` lines 85-107) handles a realized trip in three steps. It judges the realized text against the source with `sameReadings` (line 92), which runs `readText` on both texts (`src/interpret/equal.ts` lines 34-44). Then it reads the realized text with `readTurn` and realizes it again to check idempotence (lines 99-105). When `out.ageben === entry.ageben`, take one of two forms:

- **(a), exact.** Read the text once and compare it with itself: `canonicalReadings(readText(text.normalize("NFC").trim(), tables), tables)` once, giving `"different"` with the same error text `sameReadings` gives when it throws, and `"same"` otherwise. `compareCanonical(a, a)` is always `"same"` (`equal.ts` lines 47-57: each unordered pair finds itself as `kept`, and the sentences match), so the verdict is unchanged. Keep the idempotence step. A `sameText` helper in `src/interpret/equal.ts` beside `sameReadings` may hold the one-read form. This saves about 0.6 s.
- **(b), the whole shortcut.** Do (a), and also skip the idempotence step, since the text it would read back is the one the entry was read from. This saves about 3.7 s. It is not provably the same: `readTurn(text, tables, source)` and `readTurn(text, tables)` give readings whose JSON differs for all 2389 entries (the first carries the source), so the second `realizeAll` gets other input. Its gloss matches today on every entry, but (b) stops checking that it does.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, at load 1.6 to 3.7:

- `src/round-trip/round-trip.test.ts` takes 17.9 s on its own (`timeout 120 npm test -- src/round-trip/round-trip.test.ts`), almost all of it in the ratchet test (line 658, `roundTrip(tables)`). In the main checkout's last verify it ran alone as `shard 2/4: 1/1 passed (31.1s)`.
- Of 2358 ok trips, 2069 have `out.ageben === entry.ageben`, and no trip that is not ok has it.
- Timed warm over those 2069 trips: `sameReadings` takes 1.19-1.22 s and the second `readTurn` 0.77 s, against 6.25-6.29 s for `tripEntry` over all 2389 entries. The second `realizeAll`'s share of the rest puts it at about 1.7 s. The three steps come to about 3.7 s.

**Files:** `src/round-trip/round-trip.ts`, and for (a) perhaps `src/interpret/equal.ts`.

**Definition of Done:**

- Before the change: `npm run engine-diff -- --save --reuse`; write a scratch script `tmp/scratch/rt-dump.ts` that prints `JSON.stringify(roundTrip(loadDefaultTables()), null, 1)`, and run `npx --no-install tsx tmp/scratch/rt-dump.ts > tmp/scratch/rt-before.json`.
- After it: the same to `tmp/scratch/rt-after.json`, and `cmp tmp/scratch/rt-before.json tmp/scratch/rt-after.json` prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
- To re-measure (not a check): `time npm test -- src/round-trip/round-trip.test.ts`, before and after; expect about 0.6 s off for (a) and 3.7 s for (b).
