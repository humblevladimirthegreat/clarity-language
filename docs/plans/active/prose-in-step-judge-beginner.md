# Handoff: prose-in-step-judge-beginner

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C0); phase 2 starts the leaves.

The story judges every agent summary sentence on the 41 Beginner stage pages (975 sentences on 2026-12-17: 3 backed, 972 with none), as `prose-in-step.md#summary-verdicts` designs it. Phase 1 built the bulk verdict writer (C0). Left: one leaf per group of pages whose rows live in their own grammar files (C1 to C12), then the cites the leaves need on rows outside their files (C13), the generated blocks and stamp confirms (C14), the differences a rule of settling covers (C15), and the closing checks (C16).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every Beginner page on a judged list for summaries | C1 to C12 | open |
| D2 | `grammar-rows` reports no Beginner summary sentence without a verdict | C1 to C13 | open |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1 to C12 | open |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C1 to C13 | open |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1 to C12 | open |
| D6 | Each section whose rows changed has its stamp confirmed | C14 | open |
| D7 | The phase report gives the band's counts, the pending entries added and the rule of each settled difference | C16 | open |
| D8 | `engine-diff --diff` shows only the settled differences | C15, C16 | open |
| D9 | `verify --changed` passes | every cluster | open |
| D10 | `npm run build` is clean | C16 | open |

## Done items that hold

None yet.

## Closed files

- `src/grammar/add-verdicts.ts`
- `src/grammar/add-verdicts.test.ts`
- `src/grammar/mark-teaching.ts`
- `src/lint/grammar-literals.ts`
- `scripts/grammar-rows.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

In order. C1 to C12 share no file with each other and go to leaves; each owns the summaries of its pages (cuts only) and every file of its grammar families. A cite a leaf needs on a row outside its files goes to C13 as a TSV line, and a difference that needs an engine change to C15.

- **C1:** decide first how a sentence on how a form sounds or sings is judged (decision 3 below), then `phonology.md` (27), `word-endings.md` (25), `root-tails.md` (11), `compounds.md` (19). Files: the four pages, `src/grammar/endings.ts`, `src/grammar/compounds.ts`. D1, D2, D3, D4, D5, D9.
- **C2:** `clause.md` (44), `no-subject.md` (4), `left-bound-adjectives.md` (10), `very-and-slightly.md` (11). Files: the four pages, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`. D1, D2, D3, D4, D5, D9.
- **C3:** `speech-moves.md` (34), `firm-soft.md` (19), `questions.md` (36). Files: the three pages, `src/grammar/speech/` (`frames.ts`, `more-turns.ts`, `tone.ts`, `turns.ts`), `src/grammar/questions/` (`core.ts`, `polar.ts`). D1, D2, D3, D4, D5, D9.
- **C4:** `dependents.md` (31), `causation.md` (16), `fault.md` (11). Files: the three pages, `src/grammar/dependents/` (`hinges.ts`, `linkers.ts`, `stand-in-vowels.ts`, `stand-ins.ts`), `src/grammar/causation/` (`because.ts`, `core.ts`), `src/grammar/hinge.ts`. D1, D2, D3, D4, D5, D9.
- **C5:** `pronouns.md` (58), `plurality.md` (16), `roles.md` (39). Files: the three pages, `src/grammar/pronouns/` (`pointers.ts`, `resume.ts`, `tags.ts`), `src/grammar/plurality.ts`, `src/grammar/roles/` (`core.ts`, `parts.ts`). D1, D2, D3, D4, D5, D9.
- **C6:** `predication.md` (22), `label-seams.md` (15), `knowing.md` (38), `already-still-yet.md` (13). Files: the four pages, `src/grammar/predication/` (`core.ts`, `reach.ts`), `src/grammar/knowing/` (`channels.ts`, `core.ts`, `holder.ts`, `may.ts`, `moods.ts`, `say.ts`), `src/grammar/residue/` (`contrary.ts`, `core.ts`, `phase.ts`). D1, D2, D3, D4, D5, D9.
- **C7:** `joins.md` (65), `clause-sequence.md` (7). Files: the two pages, `src/grammar/joins/` (`arity.ts`, `clauses.ts`, `list-verbs.ts`, `lists.ts`, `relations.ts`, `structure.ts`, `universals.ts`, `verbs.ts`). D1, D2, D3, D4, D5, D9.
- **C8:** `spans.md` (42), `sakes.md` (33), `ought-for-a-sake.md` (6). Files: the three pages, `src/grammar/spans/` (`core.ts`, `islands.ts`, `words.ts`), `src/grammar/sakes/` (`bars.ts`, `core.ts`, `stances.ts`). D1, D2, D3, D4, D5, D9.
- **C9:** `hooks.md` (47), `extra-noun-hooks.md` (18), `here-there.md` (10), `restrictors.md` (31). Files: the four pages, `src/grammar/hooks/` (`core.ts`, `discourse.ts`, `in-clause.ts`, `joined.ts`), `src/grammar/restrictors/` (`core.ts`, `occasions.ts`). D1, D2, D3, D4, D5, D9.
- **C10:** `numbers.md` (15), `digit-strings.md` (19), `comparatives.md` (16). Files: the three pages, `src/grammar/numbers/` (`core.ts`, `exponents.ts`, `markers.ts`, `measures.ts`, `roles.ts`, `special-values.ts`), `src/grammar/comparatives/` (`arity.ts`, `core.ts`). D1, D2, D3, D4, D5, D9.
- **C11:** `relations.md` (33), `social-ties.md` (20), `fill-ask-jobs.md` (41). Files: the three pages, `src/grammar/relations/` (`as-of.ts`, `core.ts`, `of-and-locative.ts`, `same-role.ts`), `src/grammar/fill-ask.ts`. D1, D2, D3, D4, D5, D9.
- **C12:** `intention.md` (10), `can-and-cant.md` (16), `thanks-and-sorry.md` (8), `how-you-feel.md` (39). Files: the four pages, `src/grammar/intention/` (`ability.ts`, `core.ts`), `src/grammar/feelings/` (`core.ts`, `more.ts`). D1, D2, D3, D4, D5, D9.
- **C13, cites across clusters.** The leaves' TSV lines for rows outside their files, written with `--add-verdicts`. Files: whichever grammar files those rows sit in. D2, D4.
- **C14, blocks and stamps.** `npm run grammar-rows -- --render --write` (the merge's generator), then `--confirm PAGE#ID` on each section the leaves list as having changed rows. Files: the Beginner pages' generated blocks. D6.
- **C15, settled differences.** Each difference a leaf reports that a rule of settling a difference (`grammar-tables.md#settling`) covers: the row, the page and the engine in one commit each, and its pending entry removed. Files: as each needs. D4, D8.
- **C16, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, the band's counts for the report. D7, D8, D9, D10.

## Open files

None.

## Facts

- The pages in reading order, by unit: phonology, word-endings, clause, no-subject, speech-moves, dependents, root-tails; pronouns, plurality, predication, knowing, left-bound-adjectives; joins, questions, clause-sequence; spans, causation, sakes, fault, ought-for-a-sake; hooks, restrictors, extra-noun-hooks, here-there, already-still-yet; numbers, very-and-slightly, comparatives, digit-strings; relations, roles, compounds, social-ties, label-seams; intention, can-and-cant; firm-soft, fill-ask-jobs, thanks-and-sorry, how-you-feel. `review.md` has no summary sentence.
- A page's summary entries go in the file whose `prose.judged` lists it (`summaries: { judged, noise, pending }`, type `JudgedVerdicts`, `src/grammar/types.ts`); `phonology.md` has no prose judge and goes to `src/grammar/endings.ts` (decision 1).
- A cite backs a summary sentence when its quote lies in the sentence (`quotes`, `src/lint/grammar-absolutes.ts`: either text holding the other, after whitespace, `*` and `_` are removed), its anchor is the sentence's section, its row has a witness or a rejection, and the engine rejects each of the row's reject witnesses. The cite check reads the summary as part of its section (`src/grammar/check.ts`). Cites are words only, so adding one changes no stamp; a new witness does.
- The start record for `engine-diff --diff` was saved by the phase-1 baseline (`verify --baseline --reuse --snapshot --harness`).

- **The writer.** `npm run grammar-rows -- --add-verdicts [FILE…] --from TSV`, one line each: `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE`, `judge<TAB>PAGE[<TAB>FILE]`, `noise<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`, `pending<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`. It skips what a file already holds, so a rerun of a grown TSV is safe. With files named (a leaf names its own), a line routed to another file fails before any write, and a cite whose row no named file holds is listed as unfound (exit 1) while the rest is written: such lines go to the leaf's C13 TSV. A cite goes on the literal row id; a member of a set row (`<id>.<member>`) has none, so its cite goes on the set row. Entries need the page judged first, by a judge line in the same TSV. `--summaries PAGE` then reports each sentence's verdict; the list is in `tmp/logs/grammar-rows-summaries.txt`.
- **What a leaf hands back,** for the owner to act on after the merge: its C13 TSV (cites on rows outside its files), each section whose rows gained or lost a witness (C14 confirms it), each difference a settling rule covers with the rule and the forms (C15; meanwhile a `pending` entry), each pending entry it added, and its counts backed, noise, pending and cut. A leaf changes no engine code and runs no `--write` or `--confirm`.
- **Context.** The procedure sections the hooks print cost phase 1 about 60k tokens before any edit; phase 2 should keep its own reads to the leaf briefs, the reports and the merge. The leaf cap is 8, so C1 to C12 run in two waves, the larger clusters first (C5, C7, C9, C11, C3, C6, C8, C2, then C1, C12, C4, C10).
- `npm run engine-diff -- --diff` was not run in phase 1: C0 changes no engine input.

## Decisions settled

1. **Which file judges `phonology.md`'s summaries.** No file's `prose.judged` lists it and no row cites it. `src/grammar/endings.ts`, which judges the next page, `word-endings.md`, lists it in `summaries.judged`. Class: autonomous (code shape).
2. **A bulk writer rather than hand edits.** About 975 verdicts land as cites and entries in some 50 grammar files, and the Intermediate and Advanced judging stories need the same writer, so it is a `grammar-rows` flag with a test, not a one-off script. Class: autonomous (code shape).

Open for phase 2, to settle at C1 before the first leaf starts:

3. **A sentence on how a form sounds or sings.** The parser reads written forms, so no row can back a rule of pronunciation, stress or singing (most of `phonology.md`'s summary). Noise (*a rule of sound; the parser reads written forms and none is ruled out*) keeps the pending list to differences someone can settle; pending reads the epic's *no field can state the rule* literally. Recommendation (medium): noise, except where a written form follows from the rule (a letter the parser rejects, a word shape), which a row backs. Class: review later, since every later judging story builds on it.
