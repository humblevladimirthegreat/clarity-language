**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none yet.

Handoff for `engine-small-fixes.md`.

## Work map

Each Definition of Done bullet, in the story's order. Clusters C2, C4–C8 share no file with another and go to leaves in phase 1; C1 and C3 the owner does itself.

| Item | Part | Cluster | State |
|------|------|---------|-------|
| D1 | 1: `realize view` shows no gap, trips hold | C1 | open |
| D2 | 1: `frames-number.test.ts` passes with new cases | C1 | open |
| D3 | 1: engine-diff shows only these trips gained | C1, final diff | open |
| D4 | 2: run / standing-orders / evaluate tests pass with new cases | C2 | open |
| D5 | 3: no `ts-expect-error` or `route.hash` in `Layout.vue` | C3 | open |
| D6 | 3: `verify --changed` passes | C3 | open |
| D7 | 3: old anchor redirects in a browser (Playwright is installed) | C3 | open |
| D8 | 4: resolve / morph-gloss tests pass | C4 | open |
| D9 | 4: no `udozo` in `clause-rules.ts` | C4 | open |
| D10 | 4: no `zeman` / `zohan` in `morph-gloss.ts` | C4 | open |
| D11 | 4: no ` // ` in `src/mind-map/types.ts` | C6 | open |
| D12 | 4: engine-diff shows no change | C4, final diff | open |
| D13 | 5: no `zanaxohahan` in spec fixtures | C5 | open |
| D14 | 5: lending read-back pairs no name-only pair | C5 | open |
| D15 | 5: readback / check / cli / data tests pass | C5 | open |
| D16 | 5: no `interpreter.md#matching` in `structure.ts` | C5 | open |
| D17 | 6: `oda` on `/w/` reads `overlay:ability:w` | C6 | open |
| D18 | 6: sweep diff shows no `noRow overlay:ability:*` | C6, final sweep | open |
| D19 | 6: mind map draws asked `har` as one node | C6 | open |
| D20 | 6: value / mind-map / frames-stance tests pass | C6 | open |
| D21 | 6: engine-diff shows only the part's moves | C6, final diff | open |
| D22 | 7: no `sentences!` in `log.ts` | C7 | open |
| D23 | 7: log / cli tests pass, probe exits 1 on an error | C7 | open |
| D24 | 8: sweep diff shows no `noRow clauseJoin` for the island sentence | C8, final sweep | open |
| D25 | 8: enforce-rows test asserts the `islandClauseWhole` detail | C8 | open |
| D26 | 9: no `shortResumeUnbound` / `hasUnboundResume` / `fallback:` | C4 | open |
| D27 | 9: game lint has no catch, `GameLexicon.has` | C4 | open |
| D28 | 9: classify / labels / lexicon-place / echo-metric / retie / game tests, `lint:fallbacks` | C4 | open |
| D29 | 9: engine-diff no change or each change named with a follow-up | C4, final diff | open |
| D30 | `verify --changed` passes | final | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order; C2, C4–C8 run as leaves side by side, then the owner merges and runs the final engine-diff, sweep diff, round-trip `--lower` and full verify (D30).

- **C1** (Part 1, owner): `src/realize/frames-number.ts`, `src/realize/frames-number.test.ts`. D1, D2, D3.
- **C3** (Part 3, owner): `docs/grammar/.vitepress/theme/Layout.vue`. D5, D6, D7.
- **C2** (Part 2, leaf): `src/interpret/run.ts`, `src/interpret/run.test.ts` or `src/interpret/standing-orders.test.ts`, `src/interpret/evaluate.test.ts`. D4.
- **C4** (Parts 4 and 9, leaf; they share `src/parse/classify.ts`): `src/parse/grammar/clause-rules.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/classify.ts`, `src/parse/resolve.ts`, `src/lint/template-trace.ts`, `src/parse/morph-gloss-labels.ts`, their tests, `src/echo-metric.ts`, `src/lexicon-place.ts`, `src/game/lexicon.ts`, `src/game/lint.ts`, `src/retie/verify.ts`, `src/retie/retie-tokens.test.ts`. D8, D9, D10, D12, D26, D27, D28, D29.
- **C5** (Part 5, leaf): `src/spec/fixtures/lending-summary.spec.ab`, the seven `src/spec/fixtures/readback-*.spec.ab`, `src/grammar/joins/structure.ts`, `src/spec/check.ts`, `src/spec/cli.ts`, `src/claritish-editor/data.ts`, and spec tests if they expect the old name. D13, D14, D15, D16.
- **C6** (Part 6 and Part 4 step 5, leaf; both touch `src/mind-map/`): `src/parse/scope.ts` (or `src/grammar/intention/ability.ts`), the ability solver row's file if one is added, `src/interpret/value.ts`, `src/interpret/value.test.ts`, `src/mind-map/` (types.ts and the blank detail's node) and its tests, `src/realize/frames-stance.ts`, `src/realize/frames-stance.test.ts`. D11, D17, D18, D19, D20, D21.
- **C7** (Part 7, leaf): `src/interpret/log.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`. D22, D23.
- **C8** (Part 8, leaf): `src/grammar/joins/clauses.ts`, `src/interpret/translate-links.ts` or `src/interpret/translate.ts` and its test, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`. D24, D25.

## Open files

None.

## Facts

- Start records: the engine-diff record comes from the phase-1 baseline's `--harness`; `npm run sweep -- --save` ran before the first edit.
- Part 3 changes the site's behaviour as the story states (old `#anchor` links start to redirect); the story spells it out, so it is not a public-surface decision.

## Decisions settled

None yet.
