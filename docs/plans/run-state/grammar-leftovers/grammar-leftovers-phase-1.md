PARKED
- Incidents: the story's Part 1 park condition hit before any edit. The examples the story asks for already stand on all three anchors (`evidentiality.md#carry-forward` line 633, `holder.md#naming-a-holder` ~136, `notional.md#notional-as-if-framing` lines 72 and 80). The parser reads them as carried (`resolve.carried` / `resolve.suppositions`), but `addResolveConstructions` (`src/parse/construction-trace.ts` ~342) records only anaphor binds, so whole-corpus `lint:ageben` still lists the four keys as unused. Parts 2 and 3 were not started, as the park rule says. Chromium's system libraries are now installed, so Part 3's print lint can run.
- Checks: no full verify: only the handoff changed. Baseline done; whole-corpus `npm run -s lint:ageben` exit 1 (the 4 carry keys, plus 2 learning-order and 2 drill-coverage issues); `handoff-check` ok.
- Inefficient: the first Chromium install failed because `tmp/scratch/` did not exist yet.

## Open decisions

1. How Part 1 gets `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` counted. The story assumed the pages lacked an example; they have one, and the gap is in the construction trace.
   a. Extend `addResolveConstructions` in `src/parse/construction-trace.ts` to add `resolve.carry.<kind>` for each frame in `ResolveInfo.carried`, and `resolve.supposition` for a NOTIONAL question asked inside a supposition in force before it (from `carriedFrames` in `src/parse/carry.ts`). Then add the story's drill items to the three Practice sections.
   b. Leave the trace alone and have `scripts/lint-ageben-docs.ts` run the reader on multi-sentence spans and collect the link keys.
   c. Drop the coverage requirement for the four rows (a weaker check).
   **Recommendation:** a, high confidence. The parser already computes the frames, construction ids come only from the trace, and this keeps the lint and the reader on one source.
