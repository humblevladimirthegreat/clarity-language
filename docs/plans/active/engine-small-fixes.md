**Status:** IN PROGRESS, 2026-12-12, phase 1 ended, parked on three decisions for the user. *Decided by agent:* none.

Handoff for `engine-small-fixes.md`.

## Work map

Each Definition of Done bullet, in the story's order.

| Item | Part | Cluster | State |
|------|------|---------|-------|
| D1 | 1: `realize view` shows no gap, trips hold | C1 | holds |
| D2 | 1: `frames-number.test.ts` passes with new cases | C1 | holds |
| D3 | 1: engine-diff shows only these trips gained | C1 | holds |
| D4 | 2: run / standing-orders / evaluate tests pass with new cases | C2 | holds |
| D5 | 3: no `ts-expect-error` or `route.hash` in `Layout.vue` | C3 | holds |
| D6 | 3: `verify --changed` passes | C3 | holds |
| D7 | 3: old anchor redirects in a browser | C3b | open: decision 3 |
| D8 | 4: resolve / morph-gloss tests pass | C4 | holds |
| D9 | 4: no `udozo` in `clause-rules.ts` | C4 | holds |
| D10 | 4: no `zeman` / `zohan` in `morph-gloss.ts` | C4 | holds |
| D11 | 4: no ` // ` in `src/mind-map/types.ts` | C6 | holds |
| D12 | 4: engine-diff shows no change | C4 | holds |
| D13 | 5: no `zanaxohahan` in spec fixtures | C5 | holds |
| D14 | 5: lending read-back pairs no name-only pair | C5 | holds |
| D15 | 5: readback / check / cli / data tests pass | C5 | holds |
| D16 | 5: no `interpreter.md#matching` in `structure.ts` | C5 | holds |
| D17 | 6: `oda` on `/w/` reads `overlay:ability:w` | C6 | holds |
| D18 | 6: sweep diff shows no `noRow overlay:ability:*` | C6b | open: decision 2 |
| D19 | 6: mind map draws asked `har` as one node | C6 | holds |
| D20 | 6: value / mind-map / frames-stance tests pass | C6 | holds |
| D21 | 6: engine-diff shows only the part's moves | C6 | holds |
| D22 | 7: no `sentences!` in `log.ts` | C7 | holds |
| D23 | 7: log / cli tests pass, probe exits 1 on an error | C7 | holds |
| D24 | 8: sweep diff shows no `noRow clauseJoin` for the island sentence | C8b | open: decision 1 |
| D25 | 8: enforce-rows test asserts the `islandClauseWhole` detail | C8 | holds |
| D26 | 9: no `shortResumeUnbound` / `hasUnboundResume` / `fallback:` | C4 | holds |
| D27 | 9: game lint has no catch, `GameLexicon.has` | C4 | holds |
| D28 | 9: classify / labels / lexicon-place / echo-metric / retie / game tests, `lint:fallbacks` | C4 | holds |
| D29 | 9: engine-diff no change | C4 | holds |
| D30 | `verify --changed` passes | final | holds |

## Done items that hold

- D1, D2, D3: phase 1, C1. `realize view` trips both sentences; engine-diff gains six trips, all from the one `stanceLabel` rule (the two named sentences, and `thruawal`, `thruewal`, `thruawul`, `thruewul`, the other `+-` / `_-` exponent variants).
- D4: phase 1, C2 (109, 29 and 37 tests pass).
- D5, D6: phase 1, C3 (`grep` prints 0; `verify --changed` PASS).
- D8, D9, D10, D12, D26, D27, D28, D29: phase 1, C4 (391 tests pass, `lint:fallbacks` OK, engine-diff shows no Part 4 or Part 9 change).
- D11, D17, D19, D20, D21: phase 1, C6 (the only `read` change in engine-diff is `zazozon dogozel wodaxam guzemel vayebel.`, the step 1 rekey).
- D13, D14, D15, D16: phase 1, C5. Both lending fixtures spell `zanalohahan`, so no read-back pair can differ by the name.
- D22, D23: phase 1, C7.
- D25: phase 1, C8.
- D30: phase 1's full verify.

## Closed files

- `src/realize/frames-number.ts`
- `src/realize/frames-number.test.ts`
- `docs/grammar/.vitepress/theme/Layout.vue`
- `src/interpret/run.ts`
- `src/interpret/standing-orders.test.ts`
- `src/interpret/evaluate.test.ts`
- `src/parse/grammar/clause-rules.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/classify.ts`
- `src/parse/resolve.ts`
- `src/lint/template-trace.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/echo-metric.ts`
- `src/lexicon-place.ts`
- `src/game/lexicon.ts`
- `src/game/lint.ts`
- `src/retie/verify.ts`
- `src/spec/fixtures/lending-summary.spec.ab`
- `src/spec/fixtures/lending.findings.md`
- `src/grammar/joins/structure.ts`
- `src/spec/check.ts`
- `src/spec/cli.ts`
- `src/claritish-editor/data.ts`
- `src/interpret/read-context.ts`
- `src/interpret/value.ts`
- `src/interpret/value.test.ts`
- `src/mind-map/types.ts`
- `src/mind-map/build.ts`
- `src/mind-map/build.test.ts`
- `src/mind-map/audit.test.ts`
- `src/realize/frames-stance.test.ts`
- `src/interpret/log.ts`
- `src/interpret/log.test.ts`
- `src/interpret/cli.ts`
- `src/interpret/cli.test.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce-rows.test.ts`

## Clusters left

Each waits on its decision; take them in this order once the decisions are answered.

- **C8b** (Part 8 step 1; D24; decision 1): `src/grammar/joins/clauses.ts`, `src/interpret/translate-links.ts` or `src/interpret/translate.ts` and its test, plus the set-join clause rows if decision 1 is (a). Not started; no file read.
- **C6b** (Part 6 step 2; D18; decision 2): the ability solver row's file, per `docs/meta/solver.md` (*Adding a row*); the encoding may reach the four solver files that use `ZONE_INTENTIONS`. Not started.
- **C3b** (Part 3 step 2; D7; decision 3): the browser check of `docs/grammar/.vitepress/theme/Layout.vue`, no edit. Checks are listed under **Facts**.

## Open files

None.

## Facts

- The sweep record (`npm run sweep -- --save`) was saved before any edit; `npm run sweep -- --diff` at the phase's end printed *no change since the save*. The engine-diff start record is from `fbfbedb1`; the phase's diff showed only the moves above.
- C8b: the reader already gives `clauses list xan(clause t:0.0/m0, list xel(clause …, clause …))` for `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`. `unrowed` returns `noRow clauseJoin` for every clause list except a `xan` / `xun` sequence: `zalazun vozumul xel zahelan varal.` and `zazozon vehohel xam zalazun vowurol.` are `noRow clauseJoin` too. `clause-sequence.md` states no reading for an island member. So a sequence member that is a list needs a solver reading for the list's own join first.
- C6b: the sweep lists `noRow overlay:ability:h` 8 times and `xFamily:ability` 44 times; no ability row exists in the solver table. 5 of the 8 are a bare `hodaxol` with no verb (`zazozon hodaxol.`), for which the solver has no encoding; the other 3 need new predicates, one per ability vowel. `src/interpret/standing.ts` line 180 records `ability.fallback` as `does: "possible"`.
- C6 step 1: the `/w/` key is set in `wordKey` (`src/interpret/read-context.ts`), not `scope.ts`, whose `wordFrames` builds frames only for `/h/` and `/th/` words.
- C6 step 3: neither the lexicon nor `src/grammar/numbers/measures.ts` marks a stock unit, so `STOCK_UNIT_ROOTS` stays a list, now exported, and `value.test.ts` checks it against `measures-and-percent.md#stock-units`.
- C6 step 5: no verb-first reply puts a phase word beside a `/w/` restrictor (`huvum wal.` and `wal huvum.` do not parse), so `stancePlace` is unchanged; `yel war guzemel zazozon. yel wal.` is the case that holds.
- C1: `stanceLabel` writes a digitless `+-` / `_-` stance number with an exponent as `<marker>-<exp>` (`+--0e`), the glosser's fallback shape (`numberLabel`, `src/parse/morph-gloss-labels.ts`).
- C3b check: with the site served (`npx --no-install vitepress dev docs/grammar`, base `/grammar`), `/spans.html#exact-paraphrase-proper` must land on `/spans.html#exact-approximate-proper` (same page), `/sakes.html#settled-to-passing` on `/knowing.html#settled-to-passing` (another page), each scrolled to its heading, and setting `location.hash = '#exact-paraphrase-proper'` on `/spans.html` must rewrite it too. Headless Chromium from Playwright fails here: `libnspr4.so` is missing (`npx playwright install-deps chromium` installs it, with root).
- `npm run build` fails on `lint ageben` (the `resolve.carry.*` and `resolve.supposition` constructions unused on their pages), in pages this story does not touch.

## Decisions settled

- C1, the realizer label for a digitless `+-` / `_-` stance number with an exponent: one rule following the glosser's fallback, not two table entries. Autonomous (following the grammar: it adds no reading, it copies the glosser's label), so `+-e`, `_-e-` and the like trip too.
- C7, crashing a probe case in `cli.test.ts`: the test fakes the solver with `mock.method(clingo, "run")`, in-process. Autonomous (code shape).

## Decisions for the user

1. **Part 8 step 1, a clause island after a sequence join.** The story's premise was that `clauseSequence` rejects a nested list. In fact the solver has no reading for any set join between clauses (`xel`, `xam`), so letting a sequence member be an island only moves the `noRow clauseJoin` inside it. (a) Add solver rows for the set joins between clauses in this story, from the readings `set-joins.md` and `joins.md` give, then let a sequence take an island. (b) Move this item to its own story (clause set-join rows, then islands in a sequence) and drop D24 from this one. (c) Drop the item. **Recommendation:** (medium) (b). The rows are a feature of their own, with a reading per join to check against the pages, and the rest of this story can land now.
2. **Part 6 step 2, the ability frame's solver row.** The anchor states what the frame claims, but a row needs a new encoding for a claim with no verb (5 of 8 sentences) and new predicates for the rest, which the story's *autonomous* and *review later* classes did not foresee. (a) Leave ability out of the solver for now and drop D18's `noRow` clause. (b) Wrap the 3 verb sentences in the intention style and leave the bare ones. (c) Design one ability row for both keys, including what a verbless claim says, as its own story, and drop D18's `noRow` clause from this one. **Recommendation:** (medium) (c). One designed row serves both keys and the 44 built-in ability verbs; (b) would leave half the frame unread.
3. **Part 3 step 2, the browser check.** Headless Chromium cannot start in this environment (`libnspr4.so` missing). (a) The user installs the libraries (`npx playwright install-deps chromium`) so the next phase runs the check under **Facts**. (b) The user opens the three cases under **Facts** in a browser on `npm run docs:dev` or a preview and reports the result. (c) Waive the bullet, relying on the type check. **Recommendation:** (medium) (a). It keeps the check scripted and repeatable for later theme changes; (b) is as good for this one change.
