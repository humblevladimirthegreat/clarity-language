**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- D1 (Part 1, `engine-diff -- --save` before the first edit): C0, holds (the phase's start baseline ran with `--harness`, which saves the engine-diff record and the sweep counts).
- D2 (Part 1, `translate.test.ts`): C1, open.
- D3 (Part 1, `translate-although.test.ts`): C1, open.
- D4 (Part 1, `audit.test.ts`): C1, open.
- D5 (Part 1, `accounting.test.ts`): C1, open.
- D6 (Part 1, `sweep -- --diff`, only the two rows' own keys cleared): C1, open.
- D7 (Part 1, `engine-diff -- --diff`, only the two cases change): C1, open.
- D8 (Part 1, `grammar-rows -- --check`): C1, open.
- D9 (Part 2, `engine-diff -- --save` before the first edit): C0, holds (as D1).
- D10 (Part 2, `read.test.ts`): C2, open.
- D11 (Part 2, `grammar-rows -- --check`): C2, open.
- D12 (Part 2, `engine-diff -- --diff`, only these readings change): C2, open.
- D13 (Part 2, `round-trip -- --check`): C2, open.
- D14 (Part 3, `equal.test.ts`): C3, open.
- D15 (Part 3, `residue-clause-lateral.test.ts`): C3, open.
- D16 (Part 3, `realize -- view 'zagayulx gorelx bluvayal.'` trips `ok`): C3, open.
- D17 (Part 3, `grammar-rows -- --check`): C3, open.
- D18 (Part 3, `round-trip -- --check`): C3, open.
- D19 (Part 4, `parse.mjs --rejections` of the four texts): C4, open.
- D20 (Part 4, `word-shape-rows.test.ts`): C4, open.
- D21 (Part 4, `inspect.test.ts`): C4, open.
- D22 (Part 4, `grammar-rows -- --check`): C4, open.
- D23 (Part 5, `view.test.ts`): C5, open.
- D24 (Part 5, `view-audit.test.ts`): C5, open.
- D25 (`verify -- --changed`): C6, open.

## Done items that hold

- D1, D9: the start baseline of phase 1, run with `--harness`.

## Closed files

None yet.

## Clusters left

1. C1 (D2, D3, D4, D5, D6, D7, D8), owner: `src/interpret/translate-conditions.ts` (`because` from line 42, `nounCondition` line 359), `src/interpret/translate-although.ts` (`namedObstacle` line 28, `although` line 35), `src/interpret/translate-links.ts` (`talkOf` line 140, `talkRules` line 177), `src/interpret/audit.test.ts` (line 167), `src/interpret/accounting.test.ts` (line 59 holds a different `overlay:clause_hinge:th` text, kept unless it clears), `src/interpret/fixtures/solve-because.txt` (row 21), `src/interpret/fixtures/solve-links.txt` (row 34), `src/grammar/dependents/hinges.ts` (row 21 line 23), `src/grammar/questions/polar.ts` (row 34 line 124), `src/interpret/solve-fns.ts` (only for a new `solve` fn), `docs/meta/solver.md` (generated table, only if regenerated).
2. C2 (D10, D11, D12, D13), owner: `src/interpret/read-terms.ts` (`pronoun` line 23, antecedent line 28), `src/interpret/read.test.ts`, `docs/meta/interpreter.md` (only if its terms page lists a pointer's antecedent).
3. C3 (D14, D15, D16, D17, D18), leaf: `src/interpret/equal.ts` (link `form` line 436, `termBody` line 463), `src/interpret/equal.test.ts`, `src/grammar/questions/core.ts` (`link.answer` line 85), `src/realize/terms.ts` (`identityWord` line 634), `src/realize/residue-clause-lateral.test.ts` (line 32); generated grammar-row blocks after the merge.
4. C4 (D19, D20, D21, D22), leaf: `src/grammar/endings.ts` (message line 25), `src/grammar/pronouns/pointers.ts` (message line 225), `src/parse/unknown-words.ts` (line 54), `src/parse/inspect.ts` (line 251), `src/parse/word-shape-rows.ts` (comment line 78), `src/parse/word-shape-rows.test.ts`, `src/parse/inspect.test.ts`; generated grammar-row blocks after the merge. No other file under `src`, `scripts`, `data` or `docs` quotes either message.
5. C5 (D23, D24), leaf: `src/interpret/view.test.ts` (*view: access*, line 32), `src/interpret/fixtures/view-cases.txt` (only for a moved assertion).
6. C6 (D25): the merges, `grammar-rows --render --write`, `round-trip -- --check`, `engine-diff -- --diff`, `sweep -- --diff` and the phase's full `verify`; no file of its own.

## Open files

None.

## Facts

- The baseline's `--harness` saved the engine-diff record of the branch's fork and the sweep counts; a leaf reads the parent checkout's record.
- Probes at preflight: `ovemem.`, `analul.` and `vanalul.` each get `reserved.hookCompound.threeLetterRoot`; `glazozoln.` gets `nameInstanceSlot`; `zahelan dwuyer vayebel.` gets `pointerUnbound`. `zagayulx gorelx bluvayal.` realizes `gorel` (trip `different`), the list form `zalazun zazozon zal gorelx blagayulx.` trips `ok`.

## Decisions settled

1. **Which clusters go to leaves.** Autonomous (code shape): C3, C4 and C5 share no file with C1, C2 or each other, so each runs as a leaf; C1 and C2 stay with the owner, since their engine-diff and sweep checks read one checkout's record and C1 is the solver encoding the story runs at `xhigh` for.
