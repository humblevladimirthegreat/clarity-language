# Handoff: forms-trade-source-text

**Status:** IN PROGRESS, 2026-12-25, phase 3 done (C6, C7, C8, C9 and C10 but for two files; the helper and five files of C4)
**Landable cut:** C10: D2 and D4 hold through it

## Work map

- D1 (after a trade of `concrete` and `named` is committed and retied, no test fails on a spelling the retie left; a test holds one case of each kind): open. The retie and its test of each kind are done. On the trade tree 26 files still fail: 24 are C4, and two are C11
- D2 (`LEXICAL_ENDING_FORMS` by set and job): holds
- D3 (tests under `src/forms/` and `src/retie/` build their spellings from the inventory): C4, open
- D4 (`npm run engine-diff -- --diff` clean on the untraded tree): holds at the end of phase 3; run it again only after an engine edit

- C1 (D1): landable. Done.
- C2 (D1): landable. Done.
- C3 (D2): landable. Done.
- C5 (D1, D4): landable. Done.
- C6 (D1): landable. Done.
- C7 (D1, D4): landable. Done.
- C8 (D1): landable. Done.
- C9 (D1): landable. Done.
- C10 (D1): landable. Done.
- C4 (D3, and D1 for its files): landable at any file. 24 test files that fail on the trade tree, and `retie-source.test.ts`, which passes there by luck.
- C11 (D1): landable. The two files whose failure is no left spelling, and the last whole run on the trade tree.

## Done items that hold

- D2: phase 1 (`lexicalEndingForms()`, `src/flashcards.ts`; `src/flashcards.test.ts`)
- D4: phase 3 (`engine-diff -- --diff`: 0 differences, after the last engine edit)

## Closed files

- `src/flashcards.ts`
- `src/forms/moved-text.ts`
- `src/forms/test-spelling.ts`
- `src/forms/map.ts`
- `src/forms/respell.ts`
- `src/forms/retie.ts`
- `src/forms/retie-source.ts`
- `src/retie/initials.ts`
- `scripts/lib/retie-inputs.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-forms.test.ts`
- `scripts/lib/design-search/dimensions.ts`
- `src/grammar/plurality-dimensions.ts`
- `src/grammar/render.ts`
- `src/knowledge/hash.ts`
- `src/closed-roots.ts`
- `src/learner-name.ts`
- `src/name-respell.ts`
- `src/lint/stale-names.ts`
- `src/lint/template-trace.ts`
- `src/english-helper/plant.ts`
- `src/english-helper/detectors.ts`
- `src/english-helper/cases.ts`
- `src/english-helper/cases.tsv`
- `src/interpret/view.ts`
- `src/interpret/word-test-lists.ts`
- `src/grammar/restrictors/core.ts`
- `src/forms/name-labels.test.ts`
- `src/forms/series-parts.test.ts`
- `src/forms/retie-committed.test.ts`
- `src/forms/role-trade.test.ts`
- `src/forms/series-trade.test.ts`
- `src/retie/initials.test.ts`
- `src/tts/numbers.test.ts`

## Clusters left

1. C4 (D3, D1), as leaves of about four files each: phase 3's two leaves took 13 and 16 files, read them all first and stopped at their threshold. What each file needs, from their reports (suggestions, not tried):
   - Respellers: `src/forms/respell.test.ts` (the `ending:` and hook letters of `PARTS`, the words through `written`, the `Inventory` maps by job); `src/forms/code-respell.test.ts` (`CASES` by jobs, through `inventoryTraded`); `src/forms/moved-inventory.test.ts` (trades by job, expected forms by `onEnding`); `src/forms/retie.test.ts` (the synthetic `parser.ENDINGS` map by job; wrap the Ageben in backticks, never the English around it).
   - Drill and tags: `src/forms/drill.test.ts` (wrap `text` once around `drillContext`, held-back members by job; in the `forward` cases only names and sentences, since `on.it` and `(vul)` are labels); `src/forms/inventory-isolation.test.ts` (the texts of `CASES`, the role-letter cycle by job); `src/forms/map.test.ts` (only the hook-compound case fails; the synthetic endings and act words pass by luck); `src/forms/fragments.test.ts` and `src/forms/tag-fragments.test.ts` (`-n` is the `named` ending; the claritish case also expects `form.letter.alveolarNasal`, a job to take from the letter).
   - Lexicon retie: `src/retie/retie-tokens.test.ts` (`// retie: skip` with its reason first, as `initials.test.ts` has, then `written` in the case tables and what reads `mapOf`).
   - Trades: `src/forms/ending-trade.test.ts` and `src/forms/hook-compound-trade.test.ts` (their assert on `["l", "n"]` stops them: read both letters from the form table, give `commitPartTrade` the swap, build `JOIN_TRADE` so, then map the cases as `role-trade.test.ts` does, importing `written` after the trade); `src/forms/closed-trade.test.ts` (`before` holds `uwen`, `awan`, `alen`, `eyen`: take them from `DATA_FORMS`); `src/forms/vowel-trade.test.ts` (one case: the gloss of `graewal` gains `.named`).
   - Word grammar: `src/forms/word-grammar.test.ts` (`memberText` at lines 25 and 30-42); `src/forms/word-shape-rows.test.ts` (86, 89, 149); `src/forms/word-shape-rules.test.ts` (52, 80-81); `src/forms/word-shape.test.ts` (160, 171); `src/forms/word.test.ts` (`WORDS` and `REJECTED` mapped once; check marks, codes such as `z@_nl`, and foreign payloads); `src/forms/word-blocks.test.ts` (40-47); `src/forms/word-codes.test.ts` (36-41, 46-55); `src/forms/word-endings.test.ts` (11-21); `src/forms/inventory.test.ts` (66-72, 88); `src/forms/spelling.test.ts` (41, 94).
   - `src/forms/retie-source.test.ts` passes on both trees but trades by letters. Its `ENGLISH` list holds `on`, `an`, `al`, `hal` and `dal`, so wrapping whole lines would break those cases.
2. C11 (D1): `src/flashcards.test.ts` and `src/root-tails.test.ts` (**Facts**, *Two files that hold no left spelling*), then the whole `npm test` on the trade tree, which no phase has run.

## Open files

- `src/forms/retie-source.test.ts`: C4.

## Facts

- **The count, by the failing-file list alone:** 164 files after phase 1, 125 measured at the start of phase 3 (97 outside `src/forms/` and `src/retie/`, 28 in them), 26 at its end, over the 134 files of `failfiles.txt` and the tests of the two folders. No whole `npm test` has run on the trade tree since phase 1, so a test outside those lists that fails now would not show.
- **Read the shard lines before the count.** One run at the end of phase 3 printed `shard 4/5: ?/? passed` and listed 13 files, since that shard's failures never reached the footer. Its cause is not known. A rerun with every shard counted gave 26.
- **The measure** is untracked, in `tmp/scratch/`: the trade tree `trial` and `zsh tmp/scratch/cycle.sh 1e9f2cf1d N` (2 minutes; it takes the working tree's files, committed or not); then `npm test -- FILE…` there, and `python3 -I tmp/scratch/list.py LOG REGEX WIDTH` or `show.py LOG LINES FILE:N…`. For leaves: `mk.sh DIR` makes a trade tree at `<leaf>/tmp/scratch/trial`, `try.sh FILE…` from the leaf's root carries its changed files through the retie and runs the tests there in seconds, and `brief.txt` is the leaves' shared brief. `one.ts`, which `try.sh` runs, copies a Markdown file unrespelled, and `brief.txt` wrongly says that the retie leaves `src/retie/`: only the lexicon retie does. Remove a leaf's trade tree (`git worktree remove --force`) before `unit-worktree -- remove`. If the runner's rebase changed the fork, make the trade tree again: trade `concrete` and `named` in `src/grammar/forms/word-ending-constructions.ts`, `grammar-sets -- --write`, `generate:word`, commit, `npm run forms -- --map HEAD~1`.
- **The helper:** `written(text, ...trades)` (`src/forms/test-spelling.ts`) gives a test's text as the tree spells it, and unchanged on the untraded tree. A trade is `[set, job, job]`, for text as it reads after the test's own trade. `inventoryTraded(inventory, ...trades)` makes such a trade. A single form is `memberText(set, job)` (`src/forms/set-jobs.ts`) or `onEnding(stem, ENDING.named)` (`src/forms/word-endings.ts`). In a `.map`, call it as `(text) => written(text)`. Over a whole gloss it also respells English that is spelled like a hook (`[on |`). A test that trades the default inventory in memory needs `builtWordParser`, not `wordParserFor`.
- **API:** `formsMap(rev, commit, from, to, indexOf, source?)`, `mapInventory(map, tree?, source?)` and `formsRetieContext(map, english, tree?, source?)` take the parser of the inventory moved from, for a map whose new spellings are not the tree's. A map that moves a graded ending gives `Inventory.hosts`, so a holder's host moves with its anchor. `respellWords` reads a `SELF` slot as the name that fills it.
- **Two files that hold no left spelling.** `src/flashcards.test.ts` (*shows a compound's parts*): the join of a dictionary compound is its left root's `concrete` ending (`compounds.md`), and the retie leaves the 785 joins as they were, which `retie.md#closed-forms` states under *Not respelled*. `src/root-tails.test.ts`: under the trade `evunu`, `evuno` and `ahuno` start with a holder's host, so `thevununoban` reads as a holder: a rule of the lexicon that the trade itself breaks. Whether D1 wants the joins respelled is still to settle (`decisions.md`); the leaf that found it recommends respelling them, with medium confidence.
- `docs/meta/procedures/retie.md#closed-forms` states the rules (*Source, JSON and text files*, *Name slots and holders*).

## Decisions settled

- **What reads a literal as Ageben** (autonomous, Implementation): one general rule in the walk, not a case per file, since the kinds are cases of one recipe.
- **A row's quote moves by aligning the page before and after,** letter run by letter run (autonomous, Implementation).
- **The tests of `src/forms/` and `src/retie/` are written in one recorded spelling** (autonomous, Implementation), respelled to the tree's by the retie's own respeller: they hold both spellings of a trade, which the walk cannot tell apart.
- **An entry's hash leaves out a closed word's stem** (autonomous, Implementation): it was hashed by its spelling, which its series and ending already say by job, so a trade changed the hash of an entry that says the same. `HASH_VERSION` is 2, and `data/packs/hashes.json` follows each old hash to its new one.
- **The plurality dimension table names an ending by its job** (`named`, `named plural`; autonomous, Implementation), since a row file holds literals alone.
