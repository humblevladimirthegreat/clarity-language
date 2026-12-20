---
{
  "epic": "follow-ups.md",
  "after": [
    "forms-fragment-hand-tags"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes the broken ending trades that `src/forms/drill-baseline.json` hides, so that `npm run forms -- --drill --compare` no longer passes over them (urgent: a check passes when it should fail), after making one set's throw no longer end a whole drill, and cuts what the gloss index's closed forms cost each traded tables object.
It runs at `xhigh` for Part 2: its fix ends in saving the drill baseline again, and a wrong count saved there passes every check unseen, as it has twice.

Parts, in order: 1, Forms drill (`scripts/forms.ts`); 2, Forms drill (the baseline); 3, Gloss index.

## Part 1: Forms drill (`scripts/forms.ts`)

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (retro of forms-word-drill.md): the drill loop of `main` in `scripts/forms.ts:86` lets one set's throw from `drillSet` end the whole `forms --drill`, so P2's full drill stopped after a second on `closed.discourseHook` and the owner wrote `tmp/scratch/all-sets.ts` to catch each set's throw. The loop could report a throwing set as a result line (`<set>: throws <message>`), count it in the summary, and go on.

**State at the refill:** holds. The loop of `main` is `scripts/forms.ts:156-162`: `await drillSet(set, ctx, flags.all)` (157; `drillSet` is `src/forms/drill.ts:334`) with no catch, so one set's throw ends the drill before the summary (164) and the log (167). `scripts/forms.ts` calls `main()` at load (183), so its loop has no test.

**The change.**

1. Move the loop into an exported `drillSets(sets, ctx, all, drill = drillSet)` in a new `scripts/lib/forms-drill-run.ts` (a new file, since `scripts/forms.ts` runs `main` at load and a test cannot import it), returning each set's result or its error in order; `drill` is passed in so a test can make a set throw. Its catch records the error and sets `process.exitCode = 1`, which `lint:fallbacks` accepts, so the run still prints its summary and then fails.
2. In `scripts/forms.ts`, call it from `main` (156-162), print a throwing set as `<set>: throws <message>` among the result lines and in the log, count it in the summary (`N throw`, 164), and with `--save` write no baseline when a set threw (a baseline missing a set would pass the next `--compare`).
3. A test in `scripts/lib/forms-drill-run.test.ts`: with a `drill` that throws on one of three sets, `drillSets` returns two results and one error, in order, and the exit code is 1 (put back after the test).

**Files:** `scripts/forms.ts`, `scripts/lib/forms-drill-run.ts` (new), `scripts/lib/forms-drill-run.test.ts` (new).

## Part 2: Forms drill (the baseline)

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`forms-words-spelled-once`, phase 2): **urgent:** a check passes when it should fail. `src/forms/drill-baseline.json` is stale against `main`: at commit `4db2036ce` the drill finds `parser.WORD_ENDING_CONSTRUCTIONS` differing on 716 texts, `parser.ENDINGS` on 592 and `parser.RESPECTIVELY_ENDINGS` on 452, where the baseline holds 0; the first is a parse rejection (`hookResumeNoun`) of the respelled `advanced/as-of.md:223`, so a change on `main` since the baseline was saved broke the ending trades and no check saw it. Phase 3 of that story saved the baseline again (`npm run forms -- --drill --save`), with those three counts in it, so `--compare` no longer shows them: the ending trades are still broken, and their fix brings the three counts back down and saves the baseline again.

**State at the refill:** still so on today's head. `src/forms/drill-baseline.json` holds `parser.WORD_ENDING_CONSTRUCTIONS` at 716 differing texts (line 585), `parser.ENDINGS` at 592 (line 280) and `parser.RESPECTIVELY_ENDINGS` at 452 (line 485), all `"verdict": "differs"`; it was saved at `8a78db0d3` and again at `eb4fded65`. The baseline at `e67df7f39` (2026-12-18) held `parser.WORD_ENDING_CONSTRUCTIONS` at 0, `row-driven`. `npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS parser.ENDINGS parser.RESPECTIVELY_ENDINGS` on today's head gives the same 716 / 592 / 452, so `--compare` passes over broken trades. The first difference (`advanced/as-of.md:223`) respells `zazozon henam bl_#22,7 vehohel al blohahal.` as `zazozor henan bl_#22,7 vehohem al blohaham.`: every other word's ending moves, but the join word `al` keeps its `-l`, and the parse then rejects with `hookResumeNoun`. Under `parser.ENDINGS` the same text reads as `NAME[v-sit | in | bl-house]`, and under `parser.RESPECTIVELY_ENDINGS` the realizer writes `am` (*amid*) for `al`.

**The change.**

1. Find the commit that broke the trades: `git bisect` between `e67df7f39` (good) and `4db2036ce` (bad), each step running `npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS` (about two minutes) and judging it by whether the count is 0.
2. Fix the cause in the code that commit changed. The lead is the respelling: `wordTrade` (`src/forms/drill.ts:132`) and `forward` (line 156) leave a join word's ending (`al`) as it is while the traded tables read it as moved. Check whether the respeller or the traded tables (`tradedTables`, line 202) are the side that is wrong, against what `parser.WORD_ENDING_CONSTRUCTIONS` says a join word's ending is.
3. Run the three sets' drill until each is `row-driven` with 0 differing texts, or shows only differences a held-back member explains, then run the full `npm run forms -- --drill --save` and commit the baseline alone.

**Files:** `src/forms/drill.ts` (or the file the bisect names), `src/forms/drill-baseline.json`

## Part 3: Gloss index

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`gloss-index-lazy-roots`): with root forms filled on lookup, the bare gloss index's closed forms are now most of what a traded tables object costs: in a profile of `src/forms/drill.test.ts` (about 17 traded sets, 17.6 s), `buildSeriesGlossIndex` (`src/parse/gloss-inverse.ts`) took 6.0 s, 3.5 s of it `indexHookedJoinForms` (every hook × every join under `/z/` `/d/` `/b/` `bl-`, each glossed in three contexts), against 4.9 s for the roots (`RootFills`: 3 s glossing the roots a closed form names, 1.6 s of `rootSense` in `rowLabels`). Filling the hooked joins on lookup too, by a key's hook and join labels, would bring `drill.test.ts` nearer its budget.

**State at the refill:** `buildSeriesGlossIndex` (`src/parse/gloss-inverse.ts:441`) still calls `indexHookedJoinForms` (line 445, defined at line 528) eagerly, as `buildGlossIndex` does at line 158. The roots already fill on lookup through `RootFills` (line 207, built at line 186), keyed by the labels a key starts with (`rootsFor`).

**The change.**

1. Following `RootFills` (`src/parse/gloss-inverse.ts:207`), add a lazy fill for the hooked joins: build a map from each hook's and each join's labels to the (hook, join) pairs once, with no glossing, and gloss a pair's forms in its three contexts on the first lookup of a key that starts with one of its labels.
2. `buildSeriesGlossIndex` (line 441) stops calling `indexHookedJoinForms` and has its lookups consult the new fill, as they consult `RootFills`. `buildGlossIndex` (line 153) keeps the eager call, so the full index is unchanged.
3. Assert in `src/parse/gloss-inverse.test.ts` that a traded tables object's lazy index finds the same forms as an eager one for a sample of hooked join keys (one per hook letter under `/z/`, `/d/`, `/b/`, `bl-`, `/h/`).
4. Profile `src/forms/drill.test.ts` before and after (as the item did) and report the times.

**Files:** `src/parse/gloss-inverse.ts`, `src/parse/gloss-inverse.test.ts`

## Definition of Done

- Part 1: `npm test -- scripts/lib/forms-drill-run.test.ts`
- Part 1: `npm run forms -- --drill closed.turn closed.discourseHook` prints a line for each set and the summary, whether or not `closed.discourseHook` still throws
- Part 2: `npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS parser.ENDINGS parser.RESPECTIVELY_ENDINGS` (no differing text the trade causes)
- Part 2: `npm run forms -- --drill --compare` (after the save)
- Part 2: `npm test -- src/forms/drill.test.ts`
- Part 2: `npm run engine-diff -- --diff`
- Part 3: `npm test -- src/parse/gloss-inverse.test.ts`
- Part 3: `npm test -- src/forms/drill.test.ts` (passes, and faster than before)
- Part 3: `npm run engine-diff -- --diff` (zero differences)
- `npm run verify -- --changed`
