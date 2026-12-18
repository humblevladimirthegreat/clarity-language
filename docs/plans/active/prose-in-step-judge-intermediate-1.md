# Handoff: prose-in-step-judge-intermediate-1

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

The story judges every agent summary sentence on the 22 Intermediate stage pages of the units *Names and spelling* to *Lists of things* (490 sentences on 2026-12-18: 2 backed, 488 with none), as `prose-in-step.md#summary-verdicts` designs it. The verdict writer (`grammar-rows --add-verdicts`) exists from `prose-in-step-judge-beginner`. The work is one leaf per group of pages whose rows live in their own grammar files (C1 to C8, one wave), then the cites and edits the leaves need in files outside their own (C9), the stamps and generated blocks (C10), the differences a rule of settling covers (C11), and the closing checks (C12).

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

In order. C1 to C8 share no file with each other and run as one wave of leaves on the brief `docs/plans/run-state/prose-in-step-judge-intermediate-1/judge-brief.md`; each owns the agent summaries of its pages (cuts only) and the grammar files listed. A cite a leaf needs on a row outside its files goes to C9 as a `c13.tsv` line, any other edit there as a `c13-hand.md` item, and a difference that needs an engine change to C11. Sentence counts are of 2026-12-18.

- **C1:** `phonotactics.md` (18), `letter-names.md` (13), `proper-names.md` (35), `place-name-roots.md` (5), `conversation-length.md` (9). Files: the five pages, `src/grammar/endings.ts`, `src/grammar/compounds.ts`, `src/grammar/intention/ability.ts`. D1, D2, D3, D4, D5, D9.
- **C2:** `longer-chains.md` (6), `label-reach.md` (15), `collectives.md` (38). Files: the three pages, `src/grammar/clause/modifiers.ts`, `src/grammar/predication/core.ts`, `src/grammar/predication/reach.ts`, `src/grammar/plurality.ts`. D1, D2, D3, D4, D5, D9.
- **C3:** `more-turn-words.md` (24), `tone-marks.md` (16). Files: the two pages, `src/grammar/speech/more-turns.ts`, `src/grammar/speech/tone.ts`, `src/grammar/speech/frames.ts`, `src/grammar/feelings/more.ts`, `src/grammar/spans/islands.ts`. D1, D2, D3, D4, D5, D9.
- **C4:** `polar-inventory.md` (29), `fill-ask-roles.md` (13). Files: the two pages, `src/grammar/questions/polar.ts`, `src/grammar/questions/core.ts`, `src/grammar/fill-ask.ts`. D1, D2, D3, D4, D5, D9.
- **C5:** `sentence-linkers.md` (26), `more-hinges.md` (11), `stand-in-vowels.md` (27). Files: the three pages, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/hinge.ts`, `src/grammar/knowing/core.ts`, `src/grammar/speech/turns.ts`, `src/grammar/joins/clauses.ts`. D1, D2, D3, D4, D5, D9.
- **C6:** `topic.md` (37), `resume-sense.md` (23). Files: the two pages, `src/grammar/topic.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/spans/words.ts`. D1, D2, D3, D4, D5, D9.
- **C7:** `tag-pronouns.md` (28), `universals-domains.md` (48). Files: the two pages, `src/grammar/pronouns/tags.ts`, `src/grammar/joins/universals.ts`. D1, D2, D3, D4, D5, D9.
- **C8:** `list-structure.md` (25), `rank-joins.md` (28), `set-joins.md` (16). Files: the three pages, `src/grammar/joins/structure.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/joins/list-verbs.ts`, `src/grammar/joins/relations.ts`, `src/grammar/joins/arity.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/comparatives/arity.ts`, `src/grammar/restrictors/core.ts`. D1, D2, D3, D4, D5, D9.
- **C9, across clusters.** After the merge: each leaf's `c13.tsv`, run with `npm run grammar-rows -- --add-verdicts --from FILE` naming no files, then the edits of each `c13-hand.md`. Files: the grammar files those lines name (known cross-cluster cites: `sentence-linkers.md` on `fill-ask.ts`; `topic.md` on `plurality.ts` and `questions/polar.ts`; `collectives.md` on `joins/clauses.ts`; `rank-joins.md` and `set-joins.md` on `joins/universals.ts`). D2, D4, D9.
- **C10, stamps and blocks.** `npm run grammar-rows -- --confirm PAGE#ID` on every line of the leaves' `confirm.txt` and each section C9 changed, then the merge generators, each committed alone. Files: these pages' generated blocks. D6, D9.
- **C11, settled differences.** Each difference a leaf reports that a rule of settling a difference (`grammar-tables.md#settling`) covers: the row, the page and the engine in one commit each, its pending entry removed, its stamp confirmed. Files: as each needs. D4, D6, D8.
- **C12, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, the counts for the report from `grammar-rows --summaries` on the 22 pages. D7, D8, D9, D10.

## Open files

None.

## Facts

- The pages in reading order: phonotactics, letter-names, proper-names, place-name-roots, conversation-length, longer-chains, label-reach, more-turn-words, tone-marks, polar-inventory, fill-ask-roles, sentence-linkers, more-hinges, stand-in-vowels, topic, resume-sense, tag-pronouns, collectives, list-structure, rank-joins, set-joins, universals-domains (all `docs/grammar/intermediate/`).
- Judging files (`prose.judged`): `endings.ts` for proper-names and place-name-roots; `compounds.ts` conversation-length; `clause/modifiers.ts` longer-chains; `predication/core.ts` label-reach; `speech/more-turns.ts`; `speech/tone.ts`; `questions/polar.ts`; `fill-ask.ts`; `dependents/linkers.ts`; `dependents/hinges.ts`; `dependents/stand-in-vowels.ts`; `topic.ts`; `pronouns/resume.ts`; `pronouns/tags.ts`; `plurality.ts` collectives; `joins/structure.ts` list-structure, rank-joins and set-joins; `joins/universals.ts` universals-domains. Phonotactics and letter-names have none and no row cites them (decision 1).
- A summary sentence is backed when a row's cite quotes it (whitespace, `*` and `_` removed), its anchor is the sentence's section, its row has a witness or a rejection, and the engine rejects each reject witness. Cites are words only and change no stamp; a new witness or row does.
- A sentence on how a form sounds, is stressed, timed or sung is noise, a rule of sound; a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`, on `47cc27948`).
- Leaf cap 8; the run's context threshold is 200k.

## Decisions settled

1. **Which file judges `phonotactics.md` and `letter-names.md`.** No file's `prose.judged` lists them and no row cites them. `src/grammar/endings.ts`, which already judges `phonology.md`'s summaries and holds its word-edge rows, lists them in `summaries.judged` (writer line `judge<TAB>PAGE<TAB>endings.ts`); a new phonotactic row goes there too. Class: autonomous (code shape).
