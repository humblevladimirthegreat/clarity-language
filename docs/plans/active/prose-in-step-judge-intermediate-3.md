# Handoff: prose-in-step-judge-intermediate-3

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster's commits are on the branch yet).

The story judges every agent summary sentence on the 21 Intermediate stage pages of the units *Setting the scene* to *Putting it together* (459 sentences on 2026-12-18: 3 backed, 456 with none; these 456 are the only Intermediate sentences with no verdict, so D11 holds once they are judged), as `prose-in-step.md#summary-verdicts` designs it. Parts 1 and 2 ran the same shape. The work is one leaf per group of pages whose rows live in their own grammar files (C1 to C8, one wave at the leaf cap of 8), then the cites and edits the leaves need in files outside their own (C9), the stamps and generated blocks (C10), the differences a rule of settling covers (C11), and the closing checks (C12). Forecast: two phases, phase 1 to C10 and phase 2 for C11 and C12 (the fixed close phase, since the story changes grammar rows); the story's size of 3 stands (a difference of 1, under the trigger).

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
| D11 | `grammar-rows` reports no summary sentence without a verdict on any Intermediate stage page | C1, C2, C3, C4, C5, C6, C7, C8, C9 | open |

- C1 (D1, D2, D3, D4, D5, D9, D11): not landable (its pages' judged lists wait on C9's cross cites and C10's stamps).
- C2 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C3 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C4 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C5 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C6 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C7 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C8 (D1, D2, D3, D4, D5, D9, D11): not landable (as C1).
- C9 (D2, D4, D9, D11): not landable (the stamps the new witnesses break wait on C10).
- C10 (D6, D9): landable.
- C11 (D4, D6, D8): landable after each settled difference's commit.
- C12 (D7, D8, D9, D10): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. C1 to C8 share no file with each other and run as one wave of leaves on the brief `docs/plans/run-state/prose-in-step-judge-intermediate-3/judge-brief.md`; each owns the agent summaries of its pages (cuts only) and the grammar files listed. A cite a leaf needs on a row outside its files goes to C9 as a `cross.tsv` line, any other edit there as a `cross-hand.md` item, and a difference that needs an engine change to C11. Sentence counts are of 2026-12-18; sizes are `outline --cluster` of the pages and the main grammar files. Pages are under `docs/grammar/intermediate/`, grammar files under `src/grammar/`.

- **C1:** `in-clause-hooks.md` (24), `ranges.md` (18), `compound-families.md` (15), about 100k. Files: the three pages, `hooks/in-clause.ts`, `compounds.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C2:** `discourse-hooks.md` (19), `more-occasions.md` (34), about 104k. Files: the two pages, `hooks/discourse.ts`, `restrictors/occasions.ts`, `restrictors/core.ts`, `joins/verbs.ts`, `dependents/stand-ins.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C3:** `locative-relations.md` (21), `of-relations.md` (11), `same-role-words.md` (30), about 113k. Files: the three pages, `relations/of-and-locative.ts`, `relations/same-role.ts`, `relations/core.ts`, `joins/relations.ts`, `clause/core.ts`, `topic.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C4:** `viewpoint.md` (30), `role-parts.md` (26), about 88k. Files: the two pages, `roles/core.ts`, `roles/parts.ts`, `pronouns/pointers.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C5:** `comparative-arity.md` (40), `vague-amounts.md` (7), `bars.md` (24), about 87k. Files: the three pages, `comparatives/arity.ts`, `comparatives/core.ts`, `sakes/bars.ts`, `sakes/core.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C6:** `contrary-to.md` (20), `residue-and-former.md` (13), `mirative.md` (8), `notional.md` (11), about 91k. Files: the four pages, `residue/contrary.ts`, `residue/core.ts`, `feelings/core.ts`, `knowing/holder.ts`, `knowing/say.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C7:** `dated-channel.md` (20), `want-and-decide.md` (17), about 90k. Files: the two pages, `knowing/core.ts`, `intention/core.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C8:** `measures-and-percent.md` (21), `word-reach.md` (50), about 78k. Files: the two pages, `numbers/measures.ts`, `word-reach.ts`, `joins/clauses.ts`, `joins/universals.ts`, `fill-ask.ts`, `speech/turns.ts`. D1, D2, D3, D4, D5, D9, D11.
- **C9, across clusters.** After the merge: each leaf's hand-back files copied to `docs/plans/run-state/prose-in-step-judge-intermediate-3/judge/C<n>/` and committed, each `cross.tsv` run with `npm run grammar-rows -- --add-verdicts --from FILE` naming no files, then the edits of each `cross-hand.md`. Files: the grammar files those lines name (known cross-cluster cites today: `in-clause-hooks.md` and `same-role-words.md` on `hooks/discourse.ts`; `contrary-to.md` on `hooks/in-clause.ts`; `in-clause-hooks.md` and `locative-relations.md` on `joins/lists.ts`, which no leaf owns; `want-and-decide.md` on `knowing/core.ts` is inside C7). D2, D4, D9, D11.
- **C10, stamps and blocks.** `npm run grammar-rows -- --confirm PAGE#ID` on every line of the leaves' `confirm.txt` and each section C9 changed (only sections with a generated row block), then the merge generators, each committed alone, and the `expandRows` golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`). Files: these pages' generated blocks. D6, D9.
- **C11, settled differences.** Each difference a leaf reports that a rule of settling a difference (`grammar-tables.md#settling`) covers: the row, the page and the engine in one commit each, its pending entry removed, its stamp confirmed. Files: as each needs. D4, D6, D8.
- **C12, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, the counts for the report from `grammar-rows --summaries` on the 21 pages and on `intermediate`. D7, D8, D9, D10, D11.

## Open files

None.

## Facts

- The pages in reading order: in-clause-hooks, discourse-hooks, more-occasions, ranges, locative-relations, viewpoint, role-parts, compound-families, of-relations, same-role-words, measures-and-percent, comparative-arity, bars, vague-amounts, contrary-to, residue-and-former, dated-channel, mirative, notional, want-and-decide, word-reach (all `docs/grammar/intermediate/`). Name them with `.md` to `grammar-rows --summaries`.
- Judging files (`prose.judged`, so the writer's `judge<TAB>PAGE` lands there): `hooks/in-clause.ts` in-clause-hooks and ranges; `hooks/discourse.ts` discourse-hooks; `restrictors/occasions.ts` more-occasions; `relations/of-and-locative.ts` locative-relations and of-relations; `roles/core.ts` viewpoint; `roles/parts.ts` role-parts; `compounds.ts` compound-families; `relations/same-role.ts` same-role-words; `numbers/measures.ts` measures-and-percent; `comparatives/arity.ts` comparative-arity; `comparatives/core.ts` vague-amounts; `sakes/bars.ts` bars; `residue/contrary.ts` contrary-to and mirative; `residue/core.ts` residue-and-former and notional; `knowing/core.ts` dated-channel; `intention/core.ts` want-and-decide; `word-reach.ts` word-reach.
- `word-reach.ts` opens with a stale comment (the page *not yet in `judged`*, cites a conductor adds); the page is in its `prose.judged`.
- A summary sentence is backed when a row's cite quotes it (whitespace, `*` and `_` removed), its anchor is the sentence's section, its row has a witness or a rejection, and the engine rejects each reject witness. Cites are words only and change no stamp; a new witness or row does.
- A sentence on how a form sounds, is stressed, timed or sung is noise, a rule of sound; a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- A `--confirm` on a section with no generated row block fails the whole call: confirm only sections with a block.
- Settling leaves that add translation-table rows at once take provisional numbers, and the owner numbers them once at the merge (`solve-fns.test.ts` wants rows 1 to N with none missing); renumber every `fromRow(ctx, N, …)` in code too, not only comments. A new predicate id goes in `PREDICATE_FNS`.
- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`, on `c34bbe998`).
- Part 2's leaves cost 182k to 282k tokens and 13 to 34 minutes each; the leaf cap is 8; `phaseCap` is 8.

## Decisions settled

None yet.
