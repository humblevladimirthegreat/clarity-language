# Handoff: rulings-realizer-doc-residue

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, before the first edit).

Story `rulings-realizer-doc-residue.md`, of epic `idea-rulings.md` (**Decisions:** audited).

**Counts at the story's start** (2026-12-17, commit `badf7a656`): `npm run round-trip` reads 2454 examples: 2434 `ok`, 13 `gap:noRule`, 3 `gap:noSpell`, 4 `skipped:unread`, 0 `different`, 0 `unsettled`. `npm run round-trip -- --all-gaps` lists 195 gaps on 194 trips (165 `noParse`, 16 `noSpell`, 14 `noRule`); 178 of them are the tool's own (see *Facts*), and 17 are the gaps of the 16 failed trips. The start lists are saved, untracked, in `tmp/scratch/rt-start.txt`, `rt-allgaps-start.txt`, `rt-gaps-start-lines.txt`, `rt-detail-start.txt` and `views-start.txt` (the failing texts' meaning views).

## Work map

- **D1** (every failure `--all-gaps` lists at the start ends fixed in the reader, as an `equal.ts` rule, or as a gap ruled on its row): open; clusters C1 to C10.
- **D2** (no entry this story adds under `realizer.md#gaps` is left open): open; C11, with each cluster that adds one.
- **D3** (each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out): open; each of C2 to C10 that rules.
- **D4** (each new reader field has its `interpreter.md` sentence, each new `equal.ts` rule its cited grammar sentence): open; each of C2 to C10 that adds one.
- **D5** (the handoff gives the run's counts before and after): open; the start counts are above, C11 adds the end counts.
- **D6** (`npm run engine-diff -- --diff` against the start record shows only the differences the rulings name): open; C11. The start record was saved by the phase 1 baseline (`--harness`).
- **D7** (`grammar-rows -- --check`, `unassigned-rows -- --check` pass, `grammar-rows -- --rulings` reads the ledger lines): open; C11.
- **D8** (`npm run round-trip -- --check` passes): open; each cluster lowers the ratchet, C11 checks.
- **D9** (`npm run build` is clean, each broken stamp confirmed): open; C11.
- **D10** (`npm run verify -- --changed` passes): open; C11.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. Each cluster's failing texts are in `tmp/scratch/rt-detail-start.txt`; a later owner without that file runs `npm run round-trip -- --detail gap:noRule gap:noSpell skipped:unread`. Each cluster ends with `npm run round-trip -- --lower` and commits the ratchet files with its own.

1. **C1, `--all-gaps` reads a phrase as a phrase** (D1). `gapsInTurn` in `src/round-trip/round-trip.ts:361-372` calls `allGaps` and `realize` with no `phrase` option, so every example with no end mark is spelled as a sentence. Files: `src/round-trip/round-trip.ts`, `src/round-trip/round-trip.test.ts`.
2. **C2, a number on `-r`** (D1, D3). `yel hrar zodozel veruvol.` (digitless-exponents.md:182, `leafOf` numbers.ts:320) and `yel zalazun thebam thror vudurul.` (evidentiality.md:343, `numberStanceGloss` frames-number.ts:73). Files: `src/realize/numbers.ts`, `src/realize/frames-number.ts`, their tests.
3. **C3, laterals** (D1, D3). `zazozon vowurol. zalazun vehohel hewuhothazozor.` (viewpoint.md:103), `zalazun vehohel hewuhothodozel.` (:382), `zalazun vehohel hewuhothazozon. zahelan vehohel hahothazozor.` (:390); `lateralWord` terms.ts:284-290. Files: `src/realize/terms.ts`, its test.
4. **C4, a numbered linker** (D1). `xrobal zalazun vowurol. xrodol zazozon veruvol.` (number-roles.md:195, `linkWords` claim.ts:191). Files: `src/realize/link-linker.ts`, `src/realize/link-linker.test.ts`, `src/realize/claim.ts`.
5. **C5, a named range on `oen`** (D1). `z+13 oen z+19` (open-ranges.md:105), `zazozon oen zahelan vowurol.` (ranges.md:140): the realizer writes `through.named` flat, the parser glosses `NAME[z-13 | through | z-19]`. Files: `src/realize/details-range.ts`, its test.
6. **C6, an `/h/` aside** (D1). `zazozon vowurol h(al blabahal).` (spans.md:346): the realizer writes `h-ASIDE[[in | bl-bank]]`. Files: `src/realize/details-aside.ts`, `src/realize/details-aside.test.ts`.
7. **C7, stand-in words and hosted clauses** (D1, D3). `zazozon vowurol hewem blarl zadozal vazuvol.` (relations.md:144, `check` body-stand-in.ts:140), `zawan vebal huxal blarl zayan vavobol al blohahal.` (hooked-joins.md:413, `plainIsland` terms-clause.ts:28, and a `standIn` link) and `zazozon vowurol halam blozulul. zawan vebal hurxal.` (hooked-joins.md:391, `restrictorPieces` frames-occasion.ts:57). Files: `src/realize/body-stand-in.ts`, `src/realize/frames-occasion.ts`, `src/realize/terms-clause.ts`, `src/realize/link-stand-in.ts`, their tests.
8. **C8, a clause join with words of the outer claim** (D1, D3). `xual ul zazozon vowurol.` (hooks.md:194, `checkOuter` clause-join.ts:55). Files: `src/realize/clause-join.ts`, its test.
9. **C9, a pronoun with no antecedent in a phrase** (D1, D3). `thahum blar`, `thovam blar`, `thohem blar` (fill-ask-jobs.md:173-175, `pronounLeaf` terms-pronoun.ts:98). Files: `src/realize/terms-pronoun.ts`, its test.
10. **C10, cites the reader leaves unread** (D1, D3, D4). `zazozon d[ th(hugowul) azozon ] vezuyol.` (span-nesting.md:81), `zazozon d[ azozon th(hugowul |] vezuyol.` (:101), `zahelan d[onuren alazun] vozuyel.` (spans.md:160), `zalazun d[odoze] varuyol.` (spans-as-words.md:45): `skipped:unread`, the cite's readings empty. Files: the reader's cite code under `src/interpret/` (not located yet), `src/realize/meaning.ts`, `src/realize/terms-quote.ts`, `src/interpret/equal.ts`, `docs/meta/interpreter.md`, their tests.
11. **C11, closing** (D2, D5, D6, D7, D8, D9, D10). `docs/meta/realizer.md` (*Gaps*), `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/round-trip-ratchet-notes.tsv`, `src/grammar/agent-rulings.tsv`, the grammar rows and pages a ruling names, this handoff. Then `engine-diff -- --diff`, the two `--check`s, `--rulings`, the build and the full verify.

A cluster whose triage shows a reader field also edits the reader file that sets it, `src/realize/meaning.ts` and `docs/meta/interpreter.md`; one that rules a gap also edits its grammar row under `src/grammar/`, its page under `docs/grammar/` and `src/grammar/agent-rulings.tsv`.

## Open files

None.

## Facts

- **The `--all-gaps` list is mostly the tool's own.** 182 of its 195 lines are on phrases (examples with no end mark), and 178 of those trips are `ok` in the default run: `gapsInTurn` spells a phrase as a sentence, so it reports `noParse` (*a short reply needs a sentence before it*) or `noSpell`. The real gaps are 17, on the 16 failed trips: 13 on sentences, `z+13 oen z+19`, and the three `th… blar` phrases.
- **The four `skipped:unread` trips** are not failures by the ratchet's rule (`failed` in `src/round-trip/round-trip.ts`) and `--all-gaps` leaves them out, but the story brings every doc trip to an end and the epic counts 20, so C10 takes them.
- **The ratchet's failed keys at the start:** `overlay:clause_hinge:th` 3, `unit:h` 3, `edge:force` 2, `hookJob:span` 2, `lexReading:restrictor` 2, `lexReading:standIn` 2, `slot:listener` 2, and 1 each of `claim`, `hookJob:clause`, `lexReading:number`, `lexReading:number:th`, `overlay:clause_hinge:*:after`, `overlay:evidential:th`, `overlay:likeness:h`, `slot:newMember`, `unit:linker`, `unit:writingSpan`.
- `allGaps(view, tables, options)` in `src/realize/realize.ts` takes `RealizeOptions` (`phrase`, `context`), as `realize` does; `isPhrase(text)` is exported from `src/round-trip/corpus.ts`.

## Decisions settled

- **The tool's own `--all-gaps` lines end as a fix to the tool** (autonomous, *Code shape*): the 178 phrase lines are no failure of the reader or the realizer, since the default trip, which passes `phrase`, judges them `ok`; C1 makes `--all-gaps` pass it too. No check is loosened: `--all-gaps` is a report, and the ratchet does not read it.
- **The four unread cites are in scope** (autonomous, *Following the grammar*): see *Facts*.

## Decisions for the user

None. No decision the story leaves open is the user's at preflight; each failure's ruling is found at its cluster's triage and settled by the audited-epic rules.
