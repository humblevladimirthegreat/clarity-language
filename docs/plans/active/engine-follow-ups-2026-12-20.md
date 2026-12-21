**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight)

**Landable cut:** none (no cluster's commits are on the branch yet)

Handoff of story `engine-follow-ups-2026-12-20.md`.

## Work map

- D1 (Part 1, `table-sources.test.ts`): C1, open
- D2 (Part 1, `lint:table-sources`): C1, open
- D3 (Part 2, summaries of `questions.md`): C2, open
- D4 (Part 2, prose of `hooked-joins.md`): C2, open
- D5 (Part 2, `lint:ageben` on `hooked-joins.md`): C2, open
- D6 (Part 2, `--check-lexicon` on the Practice item): C2, open
- D7 (Part 2, `drill-coverage.test.ts`): C2, open
- D8 (Part 2, engine diff): C2, open
- D9 (Part 3, `tsc --noEmit`): C3, open
- D10 (Part 3, number tests): C3, open
- D11 (Part 3, engine diff zero): C3, open
- D12 (Part 4, the five texts trip `ok` and spell back): C4, open
- D13 (Part 4, realizer tests): C4, open
- D14 (Part 4, `round-trip --check`): C4, open
- D15 (Part 4, engine diff): C4, open
- D16 (Part 5, `gamahum` on the `d` clause term): C4, open
- D17 (Part 5, sweep and read-clauses tests): C4, open
- D18 (Part 5, engine diff): C4, open
- D19 (Part 6, `standing.test.ts`): C5, open
- D20 (Part 6, engine diff): C5, open
- D21 (Part 7, log and scope tests): C6, open
- D22 (Part 7, engine diff): C6, open
- D23 (Part 8, evidence and worked-example tests): C7, open
- D24 (Part 9, `solve.test.ts`): C8, open
- D25 (Part 10, highlight prints only the depth-0 fence): C9, open
- D26 (Part 10, annotate and passage tests): C9, open
- D27 (Part 11, `run.test.ts`): C10, open
- D28 (`verify --changed`): all clusters, open

- C1 (D1, D2): landable.
- C2 (D3, D4, D5, D6, D7, D8): landable.
- C3 (D9, D10, D11): landable.
- C4 (D12, D13, D14, D15, D16, D17, D18): landable.
- C5 (D19, D20): landable.
- C6 (D21, D22): landable.
- C7 (D23): landable.
- C8 (D24): landable.
- C9 (D25, D26): landable.
- C10 (D27): landable.

Parts 4 and 5 are one cluster (C4): Part 5's clause-term details reach `src/interpret/equal.ts` and the realizer, which Part 4 edits. Phase 1 runs every cluster as a leaf at once (leaf cap 8): C5 with C7, and C8 with C10, each pair one leaf.

Forecast: 2 phases (the leaves' work and the merge in phase 1, the close of the grammar rows in the same phase or the next), matching `size` 2; no resize.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1 (Part 1): `src/lint/table-sources.ts`, `src/lint/table-sources.test.ts`, `scripts/lint-table-sources.ts`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/meta/grammar-docs.md`; settles D1, D2.
2. C2 (Part 2): `src/grammar/questions/core.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/intention/ability.ts`, `docs/grammar/advanced/hooked-joins.md`; settles D3 to D8 (D3, D4, D5, D6, D7, D8).
3. C3 (Part 3): `src/parse/types.ts`, `src/parse/enforce-word.ts`, `src/parse/number-body.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/construction-trace.ts`, `src/interpret/value.ts`, `src/interpret/translate.ts`, `src/realize/numbers.ts`, `src/realize/terms-number.test.ts`, `src/tts/numbers.ts`, `src/find/query.ts`; settles D9, D10, D11.
4. C4 (Parts 4 and 5): `src/realize/frames-occasion.ts`, `src/realize/frames.ts`, `src/realize/claim.ts`, `src/realize/terms-thing.ts`, `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/interpret/equal.ts`, `src/interpret/types.ts`, `src/interpret/read-terms.ts`, the clause-term consumers Part 5 step 3 finds (outside the other clusters' files), `src/grammar/dependents/stand-ins.ts`, `docs/grammar/beginner/dependents.md`, `src/interpret/coverage-ratchet.json`, and tests `src/realize/frames-occasion.test.ts`, `src/realize/claim.test.ts`, `src/realize/terms-list.test.ts`, `src/realize/body-front.test.ts`, `src/interpret/equal.test.ts`, `src/interpret/read-clauses.test.ts`; settles D12 to D18 (D12, D13, D14, D15, D16, D17, D18). The round-trip ratchet (`src/round-trip/round-trip-ratchet.json` and its `-ok.txt`) is a registry: the owner lowers it after the merge.
5. C5 (Part 6): `src/interpret/standing.ts`, `src/interpret/standing.test.ts`; settles D19, D20.
6. C6 (Part 7): `src/parse/scope.ts`, `src/parse/resolve.ts`, `src/interpret/log.test.ts`, `src/parse/scope.test.ts`; settles D21, D22.
7. C7 (Part 8): `src/interpret/evidence.ts`, `src/interpret/evidence.test.ts`, `src/search/worked-example.test.ts`; settles D23.
8. C8 (Part 9): `src/interpret/solve-clingo.ts`, `src/interpret/solve.test.ts`; settles D24.
9. C9 (Part 10): `src/highlight/annotate.ts`, `src/highlight/annotate.test.ts`, `src/highlight/passage.test.ts`; settles D25, D26.
10. C10 (Part 11): `src/interpret/run.ts`, `src/interpret/run.test.ts`; settles D27.
11. Close: the merge, its generators, `round-trip -- --lower`, the engine diff and the full `verify`; settles D28 once every cluster is in.

## Open files

none

## Facts

- Probe at preflight (`npm run -s realize -- view` on Part 4's five texts): the first three still trip `gap:noSpell` as the story says; the hosted-list and more-hinges texts trip `ok` but spell back changed. `npm run highlight -- 'zahelan vowurol vul. vul.'` still prints the depth-1 fence `1-3` around the depth-0 `1-2`.
- Approach check: not called for; the parts are eleven different fixes, not one recipe.

## Decisions settled

none yet; the story settles each design choice in its parts, and no decision is open.
