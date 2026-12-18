# Handoff: prose-in-step-judge-intermediate-2

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

The story judges every agent summary sentence on the 17 Intermediate stage pages of the units *Joining actions* to *How you know* (457 sentences on 2026-12-18: 6 backed, 451 with none), as `prose-in-step.md#summary-verdicts` designs it. The verdict writer (`grammar-rows --add-verdicts`) exists from `prose-in-step-judge-beginner`, and part 1 (`prose-in-step-judge-intermediate-1`) ran the same shape. The work is one leaf per group of pages whose rows live in their own grammar files (C1 to C8, one wave), then the cites and edits the leaves need in files outside their own (C9), the stamps and generated blocks (C10), the differences a rule of settling covers (C11), and the closing checks (C12). Forecast: two phases, phase 1 to C10 and phase 2 for C11 and C12 (the fixed close phase, since the story changes grammar rows); the story's size of 3 stands.

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every page this part names is on a judged list for summaries | C1, C2, C3, C4, C5, C6, C7, C8 | open |
| D2 | `grammar-rows` reports no summary sentence without a verdict on these pages | C1, C2, C3, C4, C5, C6, C7, C8, C9 | open |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1, C2, C3, C4, C5, C6, C7, C8 | open |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C1, C2, C3, C4, C5, C6, C7, C8, C9, C11 | open |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1, C2, C3, C4, C5, C6, C7, C8 | open |
| D6 | Each section whose rows changed has its stamp confirmed | C10, C11 | open |
| D7 | The phase report gives the counts, the pending entries added and the rule of each settled difference | C12 | open |
| D8 | `engine-diff --diff` against the start record shows only the settled differences | C11, C12 | open |
| D9 | `verify --changed` passes | every cluster | open |
| D10 | `npm run build` is clean | C12 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. C1 to C8 share no file with each other and run as one wave of leaves on the brief `docs/plans/run-state/prose-in-step-judge-intermediate-2/judge-brief.md`; each owns the agent summaries of its pages (cuts only) and the grammar files listed. A cite a leaf needs on a row outside its files goes to C9 as a `cross.tsv` line, any other edit there as a `cross-hand.md` item, and a difference that needs an engine change to C11. Sentence counts are of 2026-12-18; sizes are `outline --cluster` of the pages and the main grammar files.

- **C1:** `verb-and-stance-joins.md` (22), `list-verbs.md` (11), `join-relations.md` (9), about 107k. Files: the three pages, `src/grammar/joins/verbs.ts`, `src/grammar/joins/list-verbs.ts`, `src/grammar/joins/relations.ts`, `src/grammar/joins/clauses.ts`. D1, D2, D3, D4, D5, D9.
- **C2:** `because-and-iff.md` (29), `cause.md` (12), about 82k. Files: the two pages, `src/grammar/causation/because.ts`, `src/grammar/causation/core.ts`, `src/grammar/hinge.ts`, `src/grammar/dependents/hinges.ts`. D1, D2, D3, D4, D5, D9.
- **C3:** `for-a-sake.md` (25), `try.md` (10), about 86k. Files: the two pages, `src/grammar/sakes/stances.ts`, `src/grammar/sakes/core.ts`, `src/grammar/intention/core.ts`. D1, D2, D3, D4, D5, D9.
- **C4:** `feelings.md` (33), `permission-consent.md` (38), about 94k. Files: the two pages, `src/grammar/feelings/more.ts`, `src/grammar/feelings/core.ts`, `src/grammar/knowing/say.ts`, `src/grammar/every-program.ts`. D1, D2, D3, D4, D5, D9.
- **C5:** `spans-as-words.md` (30), `quote-contents.md` (9), `scope-islands.md` (20), about 102k. Files: the three pages, `src/grammar/spans/words.ts`, `src/grammar/spans/core.ts`, `src/grammar/spans/islands.ts`, `src/grammar/clause/core.ts`. D1, D2, D3, D4, D5, D9.
- **C6:** `number-markers.md` (39), `number-roles.md` (37), about 101k. Files: the two pages, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/comparatives/arity.ts`. D1, D2, D3, D4, D5, D9.
- **C7:** `digitless-exponents.md` (43), `holder.md` (27), about 84k. Files: the two pages, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/fill-ask.ts`, `src/grammar/plurality.ts`. D1, D2, D3, D4, D5, D9.
- **C8:** `evidentiality.md` (63), about 101k. Files: the page, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/core.ts`, `src/grammar/speech/frames.ts`. D1, D2, D3, D4, D5, D9.
- **C9, across clusters.** After the merge: each leaf's hand-back files copied to `docs/plans/run-state/prose-in-step-judge-intermediate-2/judge/C<n>/` and committed, each `cross.tsv` run with `npm run grammar-rows -- --add-verdicts --from FILE` naming no files, then the edits of each `cross-hand.md`. Files: the grammar files those lines name (known cross-cluster cites: `verb-and-stance-joins.md` on `knowing/core.ts`; `quote-contents.md` on `knowing/holder.ts`; `number-roles.md` on `knowing/core.ts`; `evidentiality.md` on `intention/core.ts` and `feelings/more.ts`; `holder.md` on `knowing/core.ts` and `feelings/more.ts`). D2, D4, D9.
- **C10, stamps and blocks.** `npm run grammar-rows -- --confirm PAGE#ID` on every line of the leaves' `confirm.txt` and each section C9 changed (only sections with a generated row block), then the merge generators, each committed alone. Files: these pages' generated blocks. D6, D9.
- **C11, settled differences.** Each difference a leaf reports that a rule of settling a difference (`grammar-tables.md#settling`) covers: the row, the page and the engine in one commit each, its pending entry removed, its stamp confirmed. Files: as each needs. D4, D6, D8.
- **C12, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, the counts for the report from `grammar-rows --summaries` on the 17 pages. D7, D8, D9, D10.

## Open files

None.

## Facts

- The pages in reading order: verb-and-stance-joins, list-verbs, join-relations, because-and-iff, cause, for-a-sake, feelings, permission-consent, try, spans-as-words, quote-contents, scope-islands, number-markers, number-roles, digitless-exponents, evidentiality, holder (all `docs/grammar/intermediate/`). Name them with `.md` to `grammar-rows --summaries`.
- Judging files (`prose.judged`, so the writer's `judge<TAB>PAGE` lands there): `joins/verbs.ts` verb-and-stance-joins; `joins/list-verbs.ts`; `joins/relations.ts` join-relations; `causation/because.ts` because-and-iff; `causation/core.ts` cause; `sakes/stances.ts` for-a-sake; `feelings/more.ts` feelings; `knowing/say.ts` permission-consent; `intention/core.ts` try; `spans/words.ts` spans-as-words and quote-contents; `spans/islands.ts` scope-islands; `numbers/markers.ts` number-markers; `numbers/roles.ts` number-roles; `numbers/exponents.ts` digitless-exponents; `knowing/channels.ts` evidentiality; `knowing/holder.ts` holder.
- A summary sentence is backed when a row's cite quotes it (whitespace, `*` and `_` removed), its anchor is the sentence's section, its row has a witness or a rejection, and the engine rejects each reject witness. Cites are words only and change no stamp; a new witness or row does.
- A sentence on how a form sounds, is stressed, timed or sung is noise, a rule of sound; a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- A `--confirm` on a section with no generated row block fails the whole call: confirm only sections with a block.
- Settling leaves that add translation-table rows at once take provisional numbers, and the owner numbers them once at the merge (`solve-fns.test.ts` wants rows 1 to N with none missing).
- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`, on `7899b2eb2`).
- Part 1's leaves cost 165k to 224k tokens and 13 to 23 minutes each; the leaf cap is 8.

## Decisions settled

None yet.
