# Tips from page-parser-differences

**Status:** IDEA, 2026-12-24 (retro of `page-parser-differences.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Seven phases, seven phase owners, one style editor: 13.1M weighted tokens, $39.50, 185 min inside the phases, against a size of 3. The effort (`xhigh`) fitted: nearly every cluster changed grammar rows with their parser, pages and records. Phase 1 forecast four phases by pairing clusters. C2, C3, C5 and C7 each filled a phase, at a context growth of 256k to 309k.

## Problem

Tokens:

1. **The edit-time hook locks out the edit that would repair it**: **about 400k weighted tokens avoidable** (medium confidence).
   - P3, calls 47 to 54: a duplicate function broke `src/parse/sentence-build.ts`, and `procedure-at-edit` then refused each Edit and most Bash calls. About 180k.
   - P6, calls 51 to 59: a row that `src/grammar/expand.ts` refuses did the same, twice. About 230k.
   - Both owners read the hook's 13k-token source whole to find a way out (62k and 64k of carry), then used `git restore` and wrote the edit again.
   - It should have cost one Edit each time, about 25k.

Time:

2. **A story under way lost its slot at a runner reload**: **about 45 minutes** between P2 and P3 (high confidence on the cause, from `runner.log`).
   - At 20:36 UTC the runner reloaded, as `reload-installs-packages` had asked. It then gave both slots to `form-guess-runs` and `solver-truth-check`, two parked stories whose decisions had been answered. This story's rebase started at 21:21.
   - Both slots were busy, so the queue as a whole lost little. This story lost its place, and met a rebase that cost $0.68.
3. **Scoped and full verifies that failed on checks that take seconds**: **about 10 critical-path minutes and 150k weighted tokens avoidable** (medium confidence).
   - P2, call 86 (175 s): failed on `lint inventory sides`, `lint prose style`, `unassigned rows` and `construction-registry.test.ts`.
   - P2, call 97 (the full verify, 261 s): failed on a stale read-by block and a new row with no example on its page. Call 103 then checked again, with a third `engine-diff` (4.8 min for the two).
   - P4, call 46 (265 s): failed on `predicate-fns.test.ts`, since a new row's predicate was not registered.
   - P6, call 77 (306 s): failed on `lint fallbacks`, `lint inventory sides`, `lint prose style`, `claims` and tests, `word-shapes.test.ts` among those the owner then opened. The second check took 3.3 min.
   - `phase-owner.md` asks for `verify -- --changed --lints` first when a cluster adds a file or edits docs. Neither P2 nor P6 ran it, and the `lint inventory sides` failures came from edits under `src/parse/`, which that sentence doesn't name.
   - The three test files named above take 6 s together, and `unassigned-rows` under 1 s (both timed for this retro).

## Sketch

1. **For finding 1:** build the urgent follow-up on `scripts/hooks/procedure-at-edit.mjs` in `follow-ups.md`: its module graph holds nothing under `src/parse/` or `src/grammar/`, with a test (high confidence). This finding adds only its cost.
   - **Tier:** needs-user: it changes how a blocking hook loads, which is not on the unattended list, and `follow-ups.md` already holds it
   - **Probe:** `report /procedure-at-edit.*(?:crash|refus|block)/i`
2. **For finding 2:** after a reload, `scripts/run-queue.ts` gives a slot first to the stories that held one when it reloaded, then to parked stories whose decisions are answered (medium confidence).
   - **Tier:** needs-user: the runner's machinery
3. **For finding 3:** in the `parser-with-grammar` warning of `scripts/hooks/procedure-at-edit.mjs`, add: before the cluster's first scoped verify, run `npm run -s unassigned-rows -- --write`, then `npm test -- src/parse/construction-registry.test.ts src/interpret/predicate-fns.test.ts src/grammar/word-shapes.test.ts` (seconds), then `npm run verify -- --changed --lints` until it passes (medium confidence).
   - **Tier:** needs-user: its `--lints` step extends OPT-154, which is `regressed` and waits for the user (most of its `harm` lines are lint rounds that caught nothing), and the warning also reaches leaves, which never run a `--write`
   - **Probe:** `phase-owner: edit src/parse/**`

## Open questions

- **Should a story under way always go before an answered park (finding 2)?** (a) Yes, whenever it held a slot at the reload. (b) Only when its priority is at least as high. **Recommendation:** (a) (medium confidence): its branch ages against `main` while it waits, and a parked story has waited already.
- **Should `procedure-at-edit` block at all when it crashes (finding 1)?** Its default answer is advice, yet a crash refuses the call. (a) Cut the imports and keep it failing closed. (b) Let this one hook pass on a crash. **Recommendation:** (a) (high confidence): it removes the cause and weakens no check.

## Sizes

- `parser-gloss-follow-ups-2026-12-24`: 2 → 4. The same work: forms from the same audit, settled on their rows with the parser, pages and records. It has fewer items (7), so it stays under the ratio's 5.
- `every-day-and-per-day`: left at 2. It threads a new reading through the engines, but its design is settled, and it has no list of differences to judge.
- `solver-interpreter-follow-ups-2026-12-24-2`, `solver-wrong-answers`: left alone. Their cost is in the solver, which this story barely touched.
- `shared-adjective-then-genitive`: left at 1. It is one ruling with one form.
- `grammar-exceptions-audit`: left at 2. It adds row fields for exceptions and settles no form.
- The other candidates do other work.
