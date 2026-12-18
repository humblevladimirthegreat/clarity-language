# Tips from prose-in-step-judge-intermediate-1

**Status:** IDEA, 2026-12-18, retro of `prose-in-step-judge-intermediate-1.md` (one phase in two launches, 32.8M weighted tokens, $90.60, critical path 71 minutes)

**Related:** `.claude/agents/worker.md`, `docs/meta/solver.md`, `scripts/hooks/context-threshold.mjs`

## Problem

### Token findings

2. **The translation table had to be renumbered after the C11 wave.** The settle brief let parallel leaves take table numbers with gaps, which `solve-fns.test.ts` (`TABLE_ROWS`, "rows 1 to N with none missing") refuses. After the merge, the owner `afa3a88d` renumbered rows 78 to 81, raised `TABLE_ROWS` and confirmed three stamps again (my numbering, calls 127-141, at 190k to 200k context), about **120k weighted**. It should have cost about 20k: one numbering step at the merge. `docs/meta/solver.md` *Table* says "the next free number", which several leaves working at once cannot each take.

### Time findings

4. **C11k settled on the engine side first, and a second leaf redid it on the page side.** The first C11k leaf (`a3d4dc5f`, 778k, 03:26 to about 03:49) followed the researcher's recommendation and wrote parser code. It stopped when it found that the change would alter what solver fixtures derive. Running `find.mjs` on `src` first would have shown those fixtures. The page-side leaf (`ade1f161`, 692k) then ran from 03:50 to 04:01, alone on the critical path. If the first leaf had stopped early, the page side could have run beside C11i and C11j. That is about **11 critical-path minutes** and about **500k weighted** avoidable. The owner's own C11k prompt also named a file that does not exist (`src/parse/body-stand-in.ts`).

## Sketch

2. **Table numbers in a wave.** One sentence on *Table* in `docs/meta/solver.md`: the numbers run 1 to N with no gap (`solve-fns.test.ts`). Leaves that add rows at the same time each take a provisional number, and the owner numbers them once at the merge. Medium confidence.
   **Tier:** deferred: a later retro finds a phase owner renumbering translation-table rows after a wave of leaves
   **Probe:** `phase-owner: bash /TABLE_ROWS/` or `phase-owner: edit src/interpret/solve-fns.test.ts`
4. **Check fixtures before an engine-side change.** In `.claude/agents/worker.md` (line 45, the `find.mjs` bullet), add: before writing engine code that changes a reading, run `node scripts/find.mjs` over `src` for the forms it touches, so the solver fixtures and tests that derive them show before the code is written. Low to medium confidence: this happened to one leaf, and the researcher that recommended the engine side did not check fixtures either.
   **Tier:** deferred: a later retro finds another leaf that wrote engine code and then stopped on fixtures or tests that `find.mjs` would have listed
   **Probe:** `report /fixture/i`
