# Handoff: prose-in-step-judge-beginner

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (16 leaves judged and merged, then C13 and C14 for those leaves after the gate); phase 3 runs the last four leaves, then C13 and C14 for them, C15 and C16.

The story judges every agent summary sentence on the 41 Beginner stage pages (975 sentences), as `prose-in-step.md#summary-verdicts` designs it. Phase 1 built the writer (C0). Phase 2 split C3 to C11 into leaves by grammar family and judged 870 sentences on 37 pages in 16 leaves, each committed and merged; after the runner's gate failed, it applied those leaves' cites across clusters (C13), confirmed their stamps and ran the generators (C14), so the full `verify` passes. Left: four leaves (105 sentences), then C13 and C14 for their hand-back files only, settled differences (C15), and the closing checks (C16).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every Beginner page on a judged list for summaries | C4a, C4b, C9b, C10b | open: 37 of 41 pages judged |
| D2 | `grammar-rows` reports no Beginner summary sentence without a verdict | C4a, C4b, C9b, C10b, C13 | open |
| D3 | Each noise entry gives its clause, each pending entry what differs | C4a, C4b, C9b, C10b | open |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C4a, C4b, C9b, C10b, C13 | open |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C4a, C4b, C9b, C10b | open |
| D6 | Each section whose rows changed has its stamp confirmed | C14 | open |
| D7 | The phase report gives the band's counts, the pending entries added and the rule of each settled difference | C16 | open |
| D8 | `engine-diff --diff` shows only the settled differences | C15, C16 | open |
| D9 | `verify --changed` passes | C13, C14, C16 | open |
| D10 | `npm run build` is clean | C16 | open |

## Done items that hold

None in full yet. On the 37 pages phase 2 judged, D1, D2, D3 and D5 hold (`grammar-rows --summaries beginner`: no sentence without a verdict outside `dependents.md`, `causation.md`, `fault.md`, `restrictors.md` and `comparatives.md`), and D6 and D9 hold for phase 2's changes (`verify --since main` passes).

## Closed files

- `src/grammar/add-verdicts.ts`
- `src/grammar/add-verdicts.test.ts`
- `src/grammar/mark-teaching.ts`
- `src/lint/grammar-literals.ts`
- `scripts/grammar-rows.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

In order. C4a, C4b, C9b and C10b share no file and run as one wave of leaves, on the brief `docs/plans/run-state/prose-in-step-judge-beginner/judge-brief.md` (its own paths name phase 2's `tmp/scratch/`: tell each leaf to write its hand-back to `<wt>/tmp/scratch/judge/` and read the brief from the run-state path). Prompt shape as phase 2's: worktree, pages in order with the judging file, the files it may edit, other families' cites to `c13.tsv`, final message under 120 words; `worker`, `opus`, effort `xhigh`.

- **C4a:** `docs/grammar/beginner/dependents.md` (31), judged by `src/grammar/dependents/stand-ins.ts`. Files: the page, `src/grammar/dependents/` `hinges.ts`, `linkers.ts`, `stand-in-vowels.ts`, `stand-ins.ts`. `src/grammar/hinge.ts` (3 cites to it) is C4b's. D1, D2, D3, D4, D5.
- **C4b:** `docs/grammar/beginner/causation.md` (16), judged by `src/grammar/causation/core.ts`; `docs/grammar/beginner/fault.md` (11), judged by `src/grammar/causation/because.ts`. Files: the two pages, `src/grammar/causation/because.ts`, `src/grammar/causation/core.ts`, `src/grammar/hinge.ts`. D1, D2, D3, D4, D5.
- **C9b:** `docs/grammar/beginner/restrictors.md` (31), judged by `src/grammar/restrictors/core.ts`. Files: the page, `src/grammar/restrictors/core.ts`, `src/grammar/restrictors/occasions.ts`. D1, D2, D3, D4, D5.
- **C10b:** `docs/grammar/beginner/comparatives.md` (16), judged by `src/grammar/comparatives/core.ts`. Files: the page, `src/grammar/comparatives/arity.ts`, `src/grammar/comparatives/core.ts`. D1, D2, D3, D4, D5.
- **C13, across clusters.** After the merge: the `c13.tsv` of each new leaf's folder (`judge/C4a`, `judge/C4b`, `judge/C9b`, `judge/C10b` only; phase 2's folders are applied, and running one again writes its cites twice), run with `npm run grammar-rows -- --add-verdicts --from FILE` naming no files, then the edits in the new leaves' `c13-hand.md` (mostly teaching witnesses; skip any item that says to wrap a `cite` in an array, which the writer now does). Files: the grammar files those lines name. D2, D4, D9.
- **C14, stamps and blocks.** `npm run grammar-rows -- --confirm PAGE#ID` for each section the stamp check lists (`grammar-rows --render`, then `tmp/logs/grammar-rows-stamps.txt`; the new leaves' `confirm.txt` plus those C13 changed, which can sit on Intermediate pages), then the merge generators each committed alone: `grammar-sets --write`, `grammar-rows --render --write`, `unassigned-rows --write`, `page-readers --write`, `cheat-sheet-blocks --write`, `realizer-tables --write`; then `npm run round-trip -- --lower` (the merge's step 3, not yet run on this branch). A reservation row whose first cite anchor is new needs a `PLACEMENT` key in `src/grammar/render-reserved.ts` before `unassigned-rows --write`, which fails without one. Files: the Beginner pages' generated blocks, `docs/meta/unassigned-reserved.md`. D6, D9.
- **C15, settled differences.** Each `judge/<ID>/differences.md` (C3a, C5b, C7, C8a, C8b, C9a, C10a, C11a, C12, and the new leaves'): settle the ones a rule of `grammar-tables.md#settling` covers, the row, the page and the engine in one commit each, removing the pending entry; one that needs a decision goes to the user. Also C7's note: the pending entry of `src/grammar/joins/clauses.ts` on `clause-sequence.md#clause-sequence` ("An act word, the `/y/` word ...") can become a cite on `turnMidSentence`, which now has the section's teaching witness and rejection. Files: as each needs. D4, D8.
- **C16, closing.** `npm run engine-diff -- --diff`, the full `verify`, `npm run build`, and the band's counts from `npm run grammar-rows -- --summaries beginner` for the report, with the pending list from each `judge/<ID>/pending.md`. D7, D8, D9, D10.

## Open files

None partway. Every phase-2 leaf's grammar files, pages, cites across clusters, stamps and generated blocks are committed.

## Facts

- **Phase 2's state at its end:** `verify --since main` passes. The 51 lines of phase 2's `c13.tsv` files and every item of its `c13-hand.md` files are applied (the two items that wrap a `cite` in an array skipped, the writer doing it), the 66 stale sections confirmed, the generators run, and `hookPlainLandmark` placed under `Hooks — in-clause` by the key `hooks|hooks.md#extra-noun`. A leaf's dependents and restrictors rows (`src/grammar/dependents/hinges.ts`, `src/grammar/restrictors/core.ts`) gained C13 cites and witnesses from C11b and C6a, so `dependents.md` and `restrictors.md` changed stamps; the new leaves start from that.
- **Hand-back files:** `docs/plans/run-state/prose-in-step-judge-beginner/judge/<ID>/` holds each phase-2 leaf's `c13.tsv`, `c13-hand.md`, `confirm.txt`, `pending.md` and `differences.md`, where it wrote one.
- **The writer** (`npm run grammar-rows -- --add-verdicts [FILE…] --from TSV`): lines `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE`, `judge<TAB>PAGE[<TAB>FILE]`, `noise<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`, `pending<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`. Since phase 2 it wraps a `cite` written as one object in an array and gives a row with no `cite` one, so no cite is converted by hand.
- **A new cite on an `allowed` construction row** under an anchor none of its quoted cites names needs a teaching witness of the row in that section, or a `noTeaching` reason keyed by the anchor (`grammar-tables.md#teaching-witnesses`); most `c13-hand.md` items are these.
- **Counts by leaf** (backed, noise, pending, cut): C1 24, 44, 14, 0; C2 53, 15, 0, 2; C3a 46, 6, 2, 0; C3b 34, 2, 0, 0; C5a 42, 15, 1, 0; C5b 49, 5, 1, 1; C6a 38, 10, 2, 1; C6b 15, 22, 1, 1; C7 49, 20, 3, 0; C8a 27, 6, 9, 0; C8b 28, 9, 1, 1; C9a 50, 24, 1, 1; C10a 21, 11, 2, 0; C11a 38, 13, 2, 1; C11b 31, 8, 2, 0; C12 42, 24, 7, 0. Backed counts include the c13 lines. Recount in C16.
- **Differences the leaves found**, by settling rule: C3a rule 8; C5b rule 6 (a pointer `-x` over a joined list as one group); C7 rule 5 (`gal` after an adjective row and the bare row read differently); C8a three under rule 1 (`d@[onuren]`, `@~`, which bracket for which words) and four under rule 6; C8b rule 6 (whose stake a prescription serves); C9a rule 6 (`bluwen` after `darl` and inside `d[…]`); C10a rule 1 (`h_#22,7,2,026` read as a four-field date); C11a rule 2, and rule 6, which needs a decision first (no lexicon field marks tie roots); C12 rule 6 (whose stake a lone sake word is about).
- **Another candidate for C15:** C7 found that only `a` joins on `-r` (`dar`, `zarx`) bring in a new member, `der`, `dor` and `dur` not, though the `joins.md#everything-ua` table says any join on `-r` does.
- **Leaves cost** 140k to 230k tokens and 11 to 23 minutes each; the leaf cap is 8.
- The start record for `engine-diff --diff` is the phase-1 baseline's (`--harness`); no phase has changed an engine input yet.

## Decisions settled

1. **Which file judges `phonology.md`'s summaries.** `src/grammar/endings.ts`, which judges the next page. Class: autonomous (code shape).
2. **A bulk writer rather than hand edits.** A `grammar-rows` flag with a test, since the Intermediate and Advanced stories need it too. Class: autonomous (code shape).
3. **A sentence on how a form sounds or sings.** Noise, with the clause *a rule of sound: the parser reads written forms, so no written form is ruled out*; where the rule also fixes a written form, a row backs that part, or it is pending. Class: review later (ledger line `prose-in-step-judge-beginner-1`, its own commit).
4. **Leaves by grammar family.** C3 to C11 were split into narrower leaves (C3a, C3b, C5a, C5b, C6a, C6b, C8a, C8b, C9a, C9b, C10a, C10b, C11a, C11b; C4 into C4a, C4b), each owning one family's files, since the cluster sizes passed 100k and the cites per file showed the families separate. Class: autonomous (code shape).
