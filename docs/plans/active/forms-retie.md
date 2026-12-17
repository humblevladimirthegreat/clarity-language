# Handoff: forms-retie

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1, C2); parked on the fragment marks.

## Work map

- D1 (`npm run forms -- --map REV` writes the map between the inventories of REV and of the tree): C1, holds.
- D2 (`npm run retie-docs -- --forms MAP` respells row witnesses, grammar pages, data files that spell a form, and tests, with a dry run and its `blocking`, `warning` and `review` lines): C3.
- D3 (the handoff holds the count of fragment spans on the grammar pages, and how many resolve by their section's sets): C2, holds (Facts).
- D4 (a fragment that is a member of exactly one of its section's sets is respelled as that member): C2 (resolution, done), C3 (respelling).
- D5 (a fragment that fits two sets or none carries a mark after the span naming its set and job; the build fails an unmarked fragment that does not resolve): C2 (the check, done, not yet wired), C4 (marks, wiring).
- D6 (every fragment on the grammar pages resolves or is marked, and no page's rendered text changes): C4.
- D7 (a trial in a scratch worktree trades two members of one set, runs the mode with `--write`, and builds clean; result in the phase report, nothing merged): C5.
- D8 (retie.md states the closed-form mode and its limits; retie-safe writing states the fragment rule and the mark): C6.
- D9 (`AGENTS.md` names the `forms` command among what is never done by hand): C6.
- D10 (`npm run build` is clean): C7.
- D11 (`npm run verify -- --changed` passes): C7.

## Done items that hold

- D1: phase 1, C1; `src/forms/map.test.ts`, and a probe that swapped two join-series vowels and two `overlay.attempt` senses (9 sets, 14 moves; inventory `senses {howal→owam, howam→owal}`, `series {a→o, o→a}`).
- D3: phase 1, C2; the counts under **Facts**, from `npx --no-install tsx scripts/lint-ageben-docs.ts --fragments`.

## Closed files

- `src/forms/map.ts`
- `src/forms/map.test.ts`
- `src/forms/drill-sets.ts`
- `src/forms/tables.ts`
- `scripts/forms.ts`

## Clusters left

1. C4a (first, once decision 1 below is answered), fragment resolution: `src/forms/fragments.ts` (the section's sets and the resolution the answer calls for), `src/forms/fragments.test.ts`. Re-run the count and put it here.
2. C3, the retie mode: `scripts/retie-docs.ts:76-150` (the `--forms MAP` flag, handing off to the mode; walk lists at `:44-75`, `listSource` at `:123-140`), `scripts/lib/retie-forms.ts` (new: the walk, the dry run, `--write`), `src/forms/retie.ts` and its test (new: a Markdown page's spans by `respellText` with `mapInventory(map)`, each resolved or marked fragment by its member's move, a source file's literals by `sourceLiterals` / `encodeValue` of `src/retie/source.ts`, data files that spell a form; skip the inventories themselves, `data/closed-words.csv`, `data/lexicon-overlays.csv` and `src/grammar/forms/`, which already hold the tree's spellings). Blocking lines: an old spelling the tree's word grammar cannot read, a new spelling that already spells another word, a map already applied. Settles D2 and the respelling half of D4.
3. C4, the marks: the grammar pages the count lists, each unresolved fragment given its mark (by leaves, page groups sharing no file); then `scripts/lint-ageben-docs.ts` fails on `fragmentIssues`. Settles D5, D6.
4. C5, the trial, in a scratch worktree from the branch: trade two members of one row-driven overlay set (`overlay.locative`, `overlay.ofRelation`, `overlay.mirative`, `overlay.mention`, `overlay.decision`, `overlay.attempt`) in `data/lexicon-overlays.csv`, `npm run forms -- --map HEAD`, `npm run retie-docs -- --forms tmp/state/forms-map.json --write`, `npm run build`. Settles D7.
5. C6, docs: `docs/meta/procedures/retie.md` (the closed-form mode and its limits in place of *A respelling of closed grammar in `src/` … makes no map* in `#before`, and the already-applied message in `scripts/retie-docs.ts:197-200`), `docs/meta/grammar-docs.md` (`#retie-safe-writing`: the fragment rule and the mark), `docs/meta/grammar-tables.md` (`--map` beside `#forms-drill`), `AGENTS.md` (the *Never by hand* bullet). Settles D8, D9.
6. C7, the phase end: the full `verify` and `npm run build`. Settles D10, D11.

## Open files

- `src/forms/fragments.ts`: the section's sets and resolution, per decision 1 below (`judgedSets` builds them from every `set` / `notSet` value in the rows of the files whose `prose.judged` holds the page; rows' `endings` and `letters` fields name no set yet).
- `scripts/lint-ageben-docs.ts`: has the `--fragments` report mode (exit 0, its full list in the fragments log under tmp/logs/); the build check (`fragmentIssues`) is not wired in yet, which C4 does once the pages are marked.

## Facts

- **The count (D3).** 9,056 fragment spans on the grammar pages: 6,450 in prose, 2,606 in agent summaries. By their section's sets (the files that judge the page): 633 resolve (463 + 170), 0 fit two, 6,779 fit none of their section's sets but spell a member of another set (4,841 + 1,938), 1,644 spell no set member (1,146 + 498; `bl-` 538, `the` 89, `wa`, `gl-`, `la`). By the sets of rows that cite the section: 471 resolve. Of the 8,423 unresolved, 2,568 sit on pages no family file judges (`phonotactics` 239, `terminology` 218, `letter-names` 190), and 5,446 spell exactly one form of any set. Top pages by unresolved: `numeric-derivation` 272, `number-markers` 205.
- **A fragment** (`src/forms/fragments.ts` doc comment): an inline code span of one token of native letters (one leading and one trailing `-` stripped), that `tryParseWord` rejects and that is no bare root; fenced blocks, `<!-- generated: … -->` blocks and spans after a `<!-- lint: … -->` marker are skipped; agent summaries count, flagged. Resolving means exactly one form after merging `same` chains with no `drop`.
- `src/forms/fragments.ts` exports `fragmentIssues(text, path, rule = judgedSets()): FragmentIssue[]`, `pageFragments(text, page, rule = judgedSets()): Fragment[]`, `judgedSets(files?)`, `citedSets(files?)`, `membersSpelled(letters, sets?): MemberRef[]`, `fragmentLetters(span): string | undefined`, `refSet(ref)`, types `MemberRef`, `FragmentBucket`, `Fragment`, `FragmentIssue`, `SectionSets = (page, section, anchors) => ReadonlySet<string>`.
- `src/forms/map.ts` exports `formTableOfSource(text, path): FormTable`, `spellingInventory(tables, closedWordsCsv, overlaysCsv)`, `readSpellingInventory(rev?)` (no rev: the tree), `commitOf(rev)`, `formsMap(rev, commit, from, to, indexOf)`, `changeLine(change)`, `serializeFormsMap(map)`, `parseFormsMap(text)`, `mapChanges(map): [set, job, from, to][]`, `mapInventory(map): Inventory` (throws when two sets move one spelling in one place to different spellings), types `SpellingInventory`, `SetChange`, `MovedMember`, `FormsMap`.
- The map file (default `tmp/state/forms-map.json`): `{ rev, commit, sets: [{ set, madeOf: { kind, slot? }, moved: [{ job, from, to, roles? }], added: [{ job, to }], removed: [{ job, from }] }] }`; `roles` holds REV's role letters for a sense set. REV's form tables are read from `git show` text through the TypeScript parser, literals only.
- `src/forms/drill-sets.ts`: `senseRoles(set, index, overlays)` and `movedInventory(name, madeOf, moves, rolesOf)` underlie `tradedInventory`. `src/forms/tables.ts`: `formOf`, `memberForm`, `formsByJob` take an optional last `tables: FormTables`.
- Only the overlay sets reach the engines through their inventory today (`src/forms/drill-baseline.json`: the 6 row-driven sets are all `overlay.*`); the word grammar's inventory rules are hand-written (story `forms-word-grammar` has not landed).
- The respeller (`src/forms/respell.ts`): `respellText(text, from, to)`, `textWords`, `Inventory = { name, words, senses, slots }`, `DEFAULT_INVENTORY`; `from` must be the default inventory.
- The build runs `scripts/lint-ageben-docs.ts` as its `lint ageben` job (`scripts/lib/build-jobs.ts:128`).

## Decisions settled

1. **How the mode reads old spellings.** It parses with the tree's word grammar and blocks each old spelling that grammar cannot read, as the lexicon retie blocks an unreadable old root; retie.md states it as a limit. Class: autonomous, Following the grammar.
2. **A section's sets.** The sets named by the rows of every family file whose `prose.judged` holds the page. Class: autonomous, Code shape (open to widening under decision 1 below).
3. **The mark.** `<!-- form: <set>.<job> -->` right after the span on the same line; `<!-- form: none -->` for a fragment that spells no set member. Class: autonomous, Code shape.
4. **The trial's set.** An overlay set, the only sets whose trade reaches the engines today. Class: autonomous, Following the grammar.
5. **The part tables in the map.** `forms --map` includes the `form.*` part tables (`form.forceVowel`), which `grammar-sets` leaves out, since a move of a part moves every form built on it. Class: autonomous, Code shape.

## Decisions for the user

1. **How many fragments take a mark.** The count is 9,056 fragment spans, of which 633 resolve by their section's sets; about 8,400 would take a hand mark. Decision 2 of `forms-from-rows.md#open-decisions` chose (a) before the count, and its *Settled by* said a count in the thousands would favour (b).
   - (a) Keep decision 2 (a) as written: widen a section's sets (rows' `endings` and `letters` fields), resolve a fragment that spells one form of any set when its section's sets hold none, and mark every other fragment, `<!-- form: none -->` included: about 3,000 marks.
   - (b) Switch to decision 2 (b): every fragment becomes a reference to its set and job, and the site renders the spelling; a script writes the references from the resolution, and only the fragments it cannot resolve need a person.
   - (c) As (a), but a fragment that spells no set member takes no mark, since no forms retie can move it: about 1,300 marks; the retie's dry run lists each fragment resolved by the any-set fallback as `review`.

   **Class:** blocking, Process.
   **Recommendation (medium):** (c). Pages stay readable in source as decision 2 wanted, the build still fails an unmarked fragment that names a form ambiguously, and the hand marks drop to the cases where a set is truly in doubt; (b) is safer against staleness but changes how every page that names an ending is written.
