# Handoff: prose-in-step-teaching-witnesses

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- D1 (the mark, `--lint` passes): C1.
- D2 (the row check fails a teaching witness no cited section shows): C1.
- D3 (a fixture test edits a page example and the row fails): C1.
- D4 (bulk command marks what matches, its own commit, count in the report): C2 (the command), C3 (the run).
- D5 (blocks show teaching witnesses, `--render --write` in its own commit, stamps confirmed): C1 (render), C4 (the write).
- D6 (report flag of rows with no teaching witness, total and per band in the report): C2.
- D7 (`retie-docs` respells a teaching witness): C5.
- D8 (`grammar-tables.md` states the two kinds, the check and the bulk command): C6.
- D9 (`verify --changed` passes): C7.
- D10 (`npm run build` clean): C7.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the mark and the check:** `src/grammar/types.ts` (`accept` on `WordRule` and `ConstructionRow`, a new `Accept` type beside `Reject`), `src/grammar/expand.ts` (`fill` keeps the mark; the helpers `witnessText`, `isTeaching`), a new `src/grammar/teaching.ts` (where a witness stands, the check, the gaps, the source rewrite) and `src/grammar/teaching.test.ts`, `src/grammar/check.ts` (`checkWitnesses` reads the text; a `teach` finding), `src/grammar/stamp.ts` (`canon` hashes a teaching witness as its text; `teach` in `WORDS_ONLY_FACTS`) and `src/grammar/stamp.test.ts`, `src/grammar/render.ts` (`rowLines`, `wordRuleLines`: a `teach:` fact) and `src/grammar/render.test.ts`, and each reader of `.accept` the type check names (`src/parse/enforce-rows.test.ts`, `src/parse/numeric-rows.test.ts`, `src/round-trip/prefer-witnesses.ts`, `src/lint/grammar-absolutes.ts` and any other). Settles D1, D2, D3 and D5's render.
2. **C2, the commands:** `scripts/grammar-rows.ts` (`--mark-teaching [FILE…]`, `--teaching [PAGE|BAND…]`) and its test if one covers the flags. Settles D4's command and D6.
3. **C3, the bulk mark:** `npm run grammar-rows -- --mark-teaching`, rewriting the grammar files under `src/grammar/`; one commit holding nothing else. Settles D4.
4. **C4, the render:** `npm run grammar-rows -- --render --write` over `docs/grammar/**/*.md`; one commit holding nothing else. Settles D5.
5. **C5, retie:** a case in the retie tests (`src/retie/retie-tokens.test.ts` or the test of `src/retie/source.ts`) that a `{ text, teach: true }` literal is respelled. Settles D7.
6. **C6, docs:** `docs/meta/grammar-tables.md` (`## What a row holds`, `## Tools`). Settles D8.
7. **C7, the checks:** `npm run verify -- --changed` after each cluster, `npm run build` and the full `verify` at the end; no file of its own. Settles D9 and D10.

## Open files

None.

## Facts

- `accept` holds `Accept = string | { text: string; teach: true }`, as `reject` holds `Reject`; every reader takes `witnessText(w)`.
- Where a witness stands: in a cited section (the heading section `pageSections(...).anchors.get(id)` gives), with every HTML comment (generated blocks, agent summaries) taken out; in an example block's Ageben text as `exampleBlocks` reads it, or in an inline code span, as a run bounded by the text's ends or spaces, whitespace collapsed.
- The stamp's dump reads a teaching witness as its text, so marking changes no stamp.
- A block shows each teaching witness on one `teach:` line (` ; ` between), after `accept:`, which still shows the first witness.

## Decisions settled

- **The mark's shape** (autonomous, Code shape): `{ text, teach: true }`, the shape a named reject already has, so the grammar files stay literals and `retie-docs` respells the string as it does any literal under `src/`.
- **The stamp ignores the mark** (autonomous, Following the grammar): the epic's stamp hashes what the engine accepts, rejects or reads; the mark says what the page shows, which the teaching check already holds, so marking 500 witnesses stales no stamp and asks for no bare confirm. D5's *each changed section's stamp confirmed* then covers the sections whose stamp the render finds stale, expected none.
- **A set row's witness** (autonomous, Code shape): the check runs on the expanded rows, so a teaching witness with `{member}` must stand for each member; the bulk command skips witnesses with `{member}`.
