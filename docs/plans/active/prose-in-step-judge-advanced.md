# Handoff: prose-in-step-judge-advanced

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster's commits are on the branch yet).

The story judges every agent summary sentence on the 19 Advanced stage pages (385 sentences on 2026-12-18, none with a verdict; `review-advanced.md` has none), as `prose-in-step.md#summary-verdicts` designs it. The three Intermediate parts ran the same shape. The work is one leaf per group of pages whose rows live in their own grammar files (C1 to C8, one wave at the leaf cap of 8), then the cites and edits the leaves need in files outside their own, with `review-advanced.md` put on a judged list (C9), the stamps and generated blocks (C10), the differences a rule of settling covers (C11), and the closing checks (C12). Forecast: two phases, phase 1 to C10 and phase 2 for C11 and C12 (the fixed close phase, since the story changes grammar rows); the story's size of 4 is resized to 2.

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every Advanced stage page is on a judged list for summaries | C1, C2, C3, C4, C5, C6, C7, C8, C9 | open |
| D2 | `grammar-rows` reports no summary sentence without a verdict on an Advanced page | C1, C2, C3, C4, C5, C6, C7, C8, C9 | open |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1, C2, C3, C4, C5, C6, C7, C8 | open |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C1, C2, C3, C4, C5, C6, C7, C8, C9, C11 | open |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1, C2, C3, C4, C5, C6, C7, C8 | open |
| D6 | Each section whose rows changed has its stamp confirmed | C10, C11 | open |
| D7 | The phase report gives the counts, the pending entries added and the rule of each settled difference | C12 | open |
| D8 | `engine-diff --diff` against the start record shows only the settled differences | C11, C12 | open |
| D9 | `verify --changed` passes | every cluster | open |
| D10 | `npm run build` is clean | C12 | open |

- C1 (D1, D2, D3, D4, D5, D9): not landable (its pages' judged lists wait on C9's cross cites and C10's stamps).
- C2 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C3 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C4 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C5 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C6 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C7 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C8 (D1, D2, D3, D4, D5, D9): not landable (as C1).
- C9 (D1, D2, D4, D9): not landable (the stamps the new witnesses break wait on C10).
- C10 (D6, D9): landable.
- C11 (D4, D6, D8): landable after each settled difference's commit.
- C12 (D7, D8, D9, D10): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. C1 to C8 share no file with each other and run as one wave of leaves on the brief `docs/plans/run-state/prose-in-step-judge-advanced/judge-brief.md`; each owns the agent summaries of its pages (cuts only) and the grammar files listed. A cite a leaf needs on a row outside its files goes to C9 as a `cross.tsv` line, any other edit there as a `cross-hand.md` item, and a difference that needs an engine change to C11. Sentence counts are of 2026-12-18; sizes are `outline --cluster` of the pages and the main grammar files. Pages are under `docs/grammar/advanced/`, grammar files under `src/grammar/`.

- **C1:** `as-of.md` (26), `stance-bars.md` (24), about 88k. Files: the two pages, `relations/as-of.ts`, `comparatives/core.ts`, `causation/because.ts`, `intention/core.ts`, `forms/bar-series.ts`. D1, D2, D3, D4, D5, D9.
- **C2:** `mood-on-one-adjective.md` (8), `usually-vs-must.md` (13), `span-nesting.md` (10), about 77k. Files: the three pages, `knowing/moods.ts`, `knowing/core.ts`, `residue/core.ts`, `joins/clauses.ts`, `causation/core.ts`, `spans/core.ts`. D1, D2, D3, D4, D5, D9.
- **C3:** `stacked-markers.md` (11), `special-values.md` (36), about 100k. Files: the two pages, `numbers/roles.ts`, `numbers/special-values.ts`, `numbers/markers.ts`. D1, D2, D3, D4, D5, D9.
- **C4:** `initials.md` (6), `open-ranges.md` (12), `generations.md` (14), about 46k. Files: the three pages, `numbers/measures.ts`, `numbers/core.ts`, `numbers/exponents.ts`, `hooks/in-clause.ts`. D1, D2, D3, D4, D5, D9.
- **C5:** `numeric-derivation.md` (91), about 106k (one page and one file, so it cannot split). Files: the page, `numeric-prefixes.ts`. D1, D2, D3, D4, D5, D9.
- **C6:** `singability.md` (31), `tail-suffixes.md` (5), `join-limits.md` (19), about 101k. Files: the three pages, `endings.ts`, `compounds.ts`, `joins/universals.ts`, `forms/stacked-join-r-pos.ts`, `forms/join-by-pos.ts`. D1, D2, D3, D4, D5, D9.
- **C7:** `hook-compounds.md` (21), `hooked-joins.md` (36), about 82k. Files: the two pages, `hooks/joined.ts`, `hooks/core.ts`, `joins/lists.ts`, `forms/time-hooks.ts`, `forms/extra-noun-hooks.ts`. D1, D2, D3, D4, D5, D9.
- **C8:** `stand-in-roles.md` (17), `nested-dependents.md` (5), about 81k. Files: the two pages, `dependents/stand-in-vowels.ts`, `dependents/stand-ins.ts`. D1, D2, D3, D4, D5, D9.
- **C9, across clusters.** After the merge: each leaf's hand-back files copied to `docs/plans/run-state/prose-in-step-judge-advanced/judge/C<n>/` and committed, each `cross.tsv` run with `npm run grammar-rows -- --add-verdicts --from FILE` naming no files, then the edits of each `cross-hand.md`, and the line `judge<TAB>review-advanced.md` (to `reviews.ts`, whose `prose.judged` lists it). Files: `reviews.ts` and the grammar files those lines name (known cross-cluster cites today: `special-values.md` on `numeric-prefixes.ts`; `stacked-markers.md` on `numbers/measures.ts`; `hooked-joins.md` on `hooks/in-clause.ts`; `join-limits.md` on `joins/lists.ts`). D1, D2, D4, D9.
- **C10, stamps and blocks.** `npm run grammar-rows -- --confirm PAGE#ID` on every line of the leaves' `confirm.txt` and each section C9 changed (only sections with a generated row block), then the merge generators, each committed alone, and the `expandRows` golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`). Files: these pages' generated blocks. D6, D9.
- **C11, settled differences.** Each difference a leaf reports that a rule of settling a difference (`grammar-tables.md#settling`) covers: the row, the page and the engine in one commit each, its pending entry removed, its stamp confirmed. Files: as each needs. D4, D6, D8.
- **C12, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, the counts for the report from `grammar-rows --summaries advanced`. D7, D8, D9, D10.

## Open files

None.

## Facts

- The pages in reading order (units *Fine shades of knowing*, *Number values*, *Number-built words*, *Building words and voice*, *Deep structure*): as-of, stance-bars, mood-on-one-adjective, usually-vs-must, stacked-markers, special-values, initials, open-ranges, generations, numeric-derivation, singability, hook-compounds, tail-suffixes, stand-in-roles, nested-dependents, join-limits, hooked-joins, span-nesting, review-advanced (all `docs/grammar/advanced/`). Name them with `.md` to `grammar-rows --summaries`.
- Judging files (`prose.judged`, so the writer's `judge<TAB>PAGE` lands there): `relations/as-of.ts` as-of; `comparatives/core.ts` stance-bars; `knowing/moods.ts` mood-on-one-adjective and usually-vs-must; `spans/core.ts` span-nesting; `numbers/roles.ts` stacked-markers; `numbers/special-values.ts` special-values; `numbers/measures.ts` initials, open-ranges and generations; `numeric-prefixes.ts` numeric-derivation; `compounds.ts` tail-suffixes; `joins/universals.ts` join-limits; `hooks/joined.ts` hook-compounds and hooked-joins; `dependents/stand-in-vowels.ts` stand-in-roles; `dependents/stand-ins.ts` nested-dependents; `reviews.ts` review-advanced. No `prose.judged` lists `singability.md`: its line is `judge<TAB>singability.md<TAB>src/grammar/endings.ts`, as the other phonology pages sit on `endings.ts`'s `summaries.judged`.
- A summary sentence is backed when a row's cite quotes it (whitespace, `*` and `_` removed), its anchor is the sentence's section, its row has a witness or a rejection, and the engine rejects each reject witness. Cites are words only and change no stamp; a new witness or row does.
- A sentence on how a form sounds, is stressed, timed or sung is noise, a rule of sound; a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- A `--confirm` on a section with no generated row block fails the whole call: confirm only sections with a block.
- Settling leaves that add translation-table rows at once take provisional numbers, and the owner numbers them once at the merge (`solve-fns.test.ts` wants rows 1 to N with none missing); renumber every `fromRow(ctx, N, …)` in code too, not only comments. A new predicate id goes in `PREDICATE_FNS`.
- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`, on `1e114368b`).
- The leaf cap is 8. The Intermediate leaves cost 182k to 282k tokens and 13 to 34 minutes each.

## Decisions settled

- **The file that judges `singability.md`'s summaries** (autonomous, code shape): `endings.ts`, whose `summaries.judged` already holds `phonology.md`, `phonotactics.md` and `letter-names.md`, since no `prose.judged` lists the page and its written-form rules live with the phonology rows.
- **`review-advanced.md` on a judged list** (autonomous, following the grammar): it goes on `reviews.ts`'s `summaries.judged`, the file whose `prose.judged` lists it, so D1 holds for every page the band report names; it has no summary sentence, so it can fail nothing. `review.md` and `review-intermediate.md` stay off, outside this story's band.
