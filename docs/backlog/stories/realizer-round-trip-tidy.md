---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Tidy the realizer and round-trip code (drop a copied `realizeAll`, merge two `besideHost` helpers) and sort the variant ratchet's unsorted rises so `npm run round-trip -- --variants --check` passes on `main` again.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P1): "`realizeItem` in `scripts/lib/engine-diff-shard.ts` copies the unexported `realizeAll` of `src/round-trip/round-trip.ts`; export it and import it there to drop the copy."
- 2026-12-07 (`realizer-reads-rows.md` P1): "`npm run round-trip -- --variants --check` fails on `main` as it stood at the phase's start: the variant ratchet rose (ok 5690 → 6251; `overlay:evidential:th` 18 → 73, `slot:newMember` 126 → 150, new `slot:listener` 21 and `lexReading:standInNamed` 4) with no change of this plan behind it; sort the rises and lower or accept them (`round-trip -- --variants --lower`)."
- 2026-12-07 (`realizer-reads-rows.md` P3): "`src/realize/terms.ts` and `src/realize/details.ts` each export a `besideHost(id, host, words)` that orders words by a row's `beforeHost` / `afterHost`; one helper in `src/realize/rows.ts` could serve both."

**State at the refill (2026-12-08):**
- `realizeAll` is still private at `src/round-trip/round-trip.ts` line 47; `realizeItem` (`scripts/lib/engine-diff-shard.ts` line 60) still copies it.
- `npm run round-trip -- --variants --check` still fails: ok list 5690 → 6327 (815 new, 178 gone), no listed trip lost, 27 keys rose or are new (among them `overlay:evidential:th` 18 → 73, `slot:newMember` 126 → 150, `shared:scale` 8 → 25, `lexReading:number:th` 9 → 33, `joinSeries:uo` 1 → 13, new `slot:listener` 21 and `lexReading:standInNamed` 4), four keys fell. `src/round-trip/variant-ratchet.json` was last changed 2026-12-02. The trips behind each rise are in `tmp/logs/round-trip-variants-check.log` after a `--check` run.
- `besideHost` is `src/realize/details.ts` line 158 (`(id, host: string, words: readonly string[])`, used at line 193) and `src/realize/terms.ts` line 58 (`(id, host: readonly string[], word: readonly string[])`, used in `terms.ts` line 271 and `terms-list.ts` line 29). The two differ in the host's type.

**The change.**
1. Export `realizeAll` from `src/round-trip/round-trip.ts` and have `realizeItem` call it, deleting the copy; `engine-diff`'s realize record is unchanged.
2. Move one `besideHost` into `src/realize/rows.ts`, taking the host as `readonly string[]` (the details caller wraps its one label), and have `details.ts`, `terms.ts` and `terms-list.ts` import it; delete the other. Use `npm run move-decl` for the move. Output unchanged.
3. Sort the variant ratchet's rises per `docs/meta/realizer.md` *Round trip* (*The ratchet*, the paragraph on risen keys built up unsorted): check out the commit that last changed `src/round-trip/variant-ratchet.json` in a temporary worktree, run `npm run round-trip -- --variants --detail KEY --limit 1000` there and in the main tree for each risen key, and accept each key whose new failures are new variants (coverage) with `npm run round-trip -- --variants --lower --accept KEY … --reason TEXT`. A text that passed then and fails now is a regression: list it in the plan's report as a follow-up rather than fix it here, and accept the key only with a reason naming that regression.

**Files:** `src/round-trip/round-trip.ts`, `scripts/lib/engine-diff-shard.ts`, `src/realize/rows.ts`, `src/realize/details.ts`, `src/realize/terms.ts`, `src/realize/terms-list.ts`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv`.

**Definition of Done:** `npm run round-trip -- --variants --check` exits 0; `npm test -- src/realize` and `npm test -- src/round-trip` pass; `npm run engine-diff -- --diff` shows no change in the `realize` kind; `grep -c 'function besideHost\|const besideHost' src/realize/*.ts` finds one definition; `npm run verify -- --changed` passes.
