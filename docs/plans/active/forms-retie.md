# Handoff: forms-retie

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (`npm run forms -- --map REV` writes the map between the inventories of REV and of the tree): C1.
- D2 (`npm run retie-docs -- --forms MAP` respells row witnesses, grammar pages, data files that spell a form, and tests, with a dry run and its `blocking`, `warning` and `review` lines): C3.
- D3 (the handoff holds the count of fragment spans on the grammar pages, and how many resolve by their section's sets): C2.
- D4 (a fragment that is a member of exactly one of its section's sets is respelled as that member): C2 (resolution), C3 (respelling).
- D5 (a fragment that fits two sets or none carries a mark after the span naming its set and job; the build fails an unmarked fragment that does not resolve): C2 (check), C4 (marks).
- D6 (every fragment on the grammar pages resolves or is marked, and no page's rendered text changes): C4.
- D7 (a trial in a scratch worktree trades two members of one set, runs the mode with `--write`, and builds clean; result in the phase report, nothing merged): C5.
- D8 (retie.md states the closed-form mode and its limits; retie-safe writing states the fragment rule and the mark): C6.
- D9 (`AGENTS.md` names the `forms` command among what is never done by hand): C6.
- D10 (`npm run build` is clean): every cluster, the phase end.
- D11 (`npm run verify -- --changed` passes): every cluster, the phase end.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1, the map: `src/forms/map.ts` (new: the inventory of a revision and of the tree, by set and job, read from `data/closed-words.csv`, `data/lexicon-overlays.csv` and `src/grammar/forms/*.ts` at REV with `git show`; the map file; the map as the respeller's `Inventory`), `src/forms/map.test.ts`, `scripts/forms.ts` (the `--map REV` mode). Reads `src/forms/tables.ts`, `src/forms/drill-sets.ts:139-192`, `src/forms/respell.ts`. Settles D1.
2. C2, fragments: `src/forms/fragments.ts` (new: each inline code span on a grammar page that parses as no word, its section's sets, its resolution, its mark), `src/forms/fragments.test.ts`, `scripts/forms.ts` (a `--fragments` count mode), `scripts/lint-ageben-docs.ts` (fails an unmarked fragment that does not resolve). Settles D3, the resolution half of D4, the check half of D5.
3. C3, the retie mode: `scripts/retie-docs.ts:76-150` (the `--forms MAP` flag, which hands off to the mode), `scripts/lib/retie-forms.ts` (new: the walk, the dry run and `--write`), `src/forms/retie.ts` and its test (new: respelling a Markdown page, a source file's literals and a data file by the map). Settles D2 and the respelling half of D4.
4. C4, the marks: the grammar pages the count lists, each unresolved fragment given its mark. Settles D6 and the marks half of D5.
5. C5, the trial, in a scratch worktree from the branch: trade two members of one row-driven set (an overlay set: `overlay.locative`, `overlay.ofRelation`, `overlay.mirative`, `overlay.mention`, `overlay.decision`, `overlay.attempt`), `forms --map HEAD`, `retie-docs --forms MAP --write`, `npm run build`. Settles D7.
6. C6, docs: `docs/meta/procedures/retie.md` (the closed-form mode and its limits in place of *A respelling of closed grammar in `src/` … makes no map*, and its `#before` line), `docs/meta/grammar-docs.md` (`#retie-safe-writing`: the fragment rule and the mark), `docs/meta/grammar-tables.md` (the `forms` command's `--map`, beside `#forms-drill`), `AGENTS.md` (the *Never by hand* bullet). Settles D8, D9.
7. C7, the phase end: the full `verify` and `npm run build` over every cluster's work. Settles D10, D11.

## Open files

none.

## Facts

- Only the overlay sets reach the engines through their inventory today (`src/forms/drill-baseline.json`: 6 sets row-driven, all `overlay.*`); the word grammar's inventory rules are still hand-written (story `forms-word-grammar` has not landed), so the word parser reads the old spellings of a trade.
- The respeller (`src/forms/respell.ts`): `respellText(text, from, to)`, `respellWord`, `textWords`, `Inventory = { name, words, senses, slots }`, `DEFAULT_INVENTORY`; `from` must be the default inventory. `tradedInventory(madeOf, held, index, overlays)` in `src/forms/drill-sets.ts` turns a set's cycle into an `Inventory` by its made-of (`words`, `senses`, `slot`).
- A set's members: `GRAMMAR_SETS` in `src/grammar/sets.generated.ts`; a form table's members by job: `formsByJob`, `memberForm`, `formOf` in `src/forms/tables.ts`.
- A family file names the pages whose prose it judges in `prose.judged`; rows name sets in slots (`set`), with `eachMember` on a set row.
- The lexicon retie's walk lists (`markdownDirs`, `SKIP_DIRS`, `RETIE_SKIP_RE`, `sourceDirs`, `SOURCE_SKIP`, `listSource`) are in `scripts/retie-docs.ts:44-140`.
- The build runs `scripts/lint-ageben-docs.ts` as its `lint ageben` job (`scripts/lib/build-jobs.ts:128`).

## Decisions settled

1. **How the mode reads old spellings.** The parser reads only the tree's inventory, so the mode parses with the tree's word grammar and blocks each old spelling of the map that grammar cannot read, as the lexicon retie blocks an unreadable old root; retie.md states it as a limit. Class: autonomous, Following the grammar (the epic's design, under the engines that exist).
2. **A section's sets.** The sets named by the rows of every family file whose `prose.judged` holds the page. Class: autonomous, Code shape.
3. **The mark.** `<!-- form: <set>.<job> -->` right after the span, on the same line. Class: autonomous, Code shape (decision 2 of `forms-from-rows.md#open-decisions` fixed the rest).
4. **The trial's set.** An overlay set, the only sets whose trade reaches the engines today. Class: autonomous, Following the grammar.
