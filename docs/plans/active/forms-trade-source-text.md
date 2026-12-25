# Handoff: forms-trade-source-text

**Status:** IN PROGRESS, 2026-12-25, phase 2 done (C5; the helper and two files of C4)
**Landable cut:** C5: D2 and D4 hold through it

## Work map

- D1 (after a trade of `concrete` and `named` is committed and retied, no test fails on a spelling the retie left; a test holds one case of each kind): the retie, its tests and the engines' glued endings are done (C1, C2, C5); the tests a traded tree still fails are C6, C7, C8, C9 and C10, open
- D2 (`LEXICAL_ENDING_FORMS` by set and job): C3, holds
- D3 (tests under `src/forms/` and `src/retie/` build their spellings from the inventory): C4, open, 28 files left
- D4 (`npm run engine-diff -- --diff` clean on the untraded tree): holds at the end of phase 2; run it again only after an engine edit

- C1 (D1): landable. The retie's source walk. Done.
- C2 (D1): landable. JSON and text files in the walk. Done.
- C3 (D2): landable. The flashcards' lexical endings. Done.
- C5 (D1, D4): landable. The causes that many files shared: engine code that glued `n` or `l` to a root, restrictor rules keyed by spelling, and the retie's rules for quoted words, number words, lone endings, object keys and hooks spelled as English. Done.
- C4 (D3): landable at any file. The 28 test files of `src/forms/` and `src/retie/` left.
- C6 (D1): landable at any file. Design search and the guess test, 13 files, ~66k.
- C7 (D1, D4): landable at any file. Interpreter, realizer, round trip and their hosts, 28 files, ~356k by `outline --cluster`, so by slices or split.
- C8 (D1): landable at any file. Grammar, lint and parse, 17 files, ~262k, so by slices or split.
- C9 (D1): landable at any file. Find, English helper, game, generic UI and the rest of `src/`, 31 files, ~219k, so by slices or split.
- C10 (D1): landable at any file. `scripts/` and the site, 9 files, ~54k.

## Done items that hold

- D2: phase 1 (`lexicalEndingForms()`, `src/flashcards.ts`; `src/flashcards.test.ts`)
- D4: phase 2 (`engine-diff -- --diff`: 0 differences, after the last engine edit)

## Closed files

- `src/flashcards.ts`
- `src/forms/moved-text.ts`
- `scripts/lib/retie-inputs.ts`
- `src/closed-roots.ts`
- `src/learner-name.ts`
- `src/name-respell.ts`
- `src/lint/stale-names.ts`
- `src/lint/template-trace.ts`
- `src/english-helper/plant.ts`
- `src/english-helper/detectors.ts`
- `src/interpret/view.ts`
- `src/grammar/restrictors/core.ts`
- `src/forms/name-labels.test.ts`
- `src/forms/series-parts.test.ts`
- `src/lint/number-speech-docs.test.ts`
- `src/tts/numbers.test.ts`

## Clusters left

1. C7 (D1), first its shared engine cause (**Facts**, *An engine cause not traced*), since it may settle several files. Files: `src/interpret/`: `cli`, `read-reply`, `read-values`, `solve-rounds`, `translate-holder`, `translate-hooked-join`, `translate-speech-acts`, `translate`, `word-test`, `translate-clauses`, `translate-rows`, `translate-universals`, `view-audit`, `read`, `translate-phrase-hooks`, `translate-time-bound`; `src/mind-map/`: `audit`; `src/search/`: `corpus`; `src/spec/`: `ir`, `render`; `src/realize/`: `clause-join`, `act-and-denial`, `frames-occasion`; `src/round-trip/`: `round-trip`, `round-trip-ratchet`; `src/argument/`: `trial`; `src/knowledge/`: `stored-hashes`, `taxonomy`.
2. C4 (D3), a leaf or two, with the pattern in **Facts**: `src/forms/`: `code-respell`, `drill`, `inventory-isolation`, `respell`, `retie`, `map`, `word-shape-rows`, `fragments`, `inventory`, `moved-inventory`, `spelling`, `tag-fragments`, `word-blocks`, `word-codes`, `word-endings`, `word-grammar`, `word-shape-rules`, `word-shape`, `word`, `closed-trade`, `ending-trade`, `hook-compound-trade`, `retie-committed`, `role-trade`, `series-trade`, `vowel-trade`; `src/retie/`: `retie-tokens`, `initials`. `retie-source.test.ts` trades by letters too.
3. C6 (D1). Files: `scripts/`: `design-search`; `scripts/lib/design-search/`: `dimensions`, `dossier`, `form-space`, `gaps`, `oracle`, `sweep`, `learner`, `moves`, `holes`, `program`; `scripts/lib/guess-test/`: `judge`, `items`.
4. C8 (D1). Files: `src/parse/`: `morph-gloss`, `scope`, `inspect`, `enforce-rows`, `llm-prompt`, `morph-gloss-labels`, `slot-match`; `src/grammar/`: `check`, `summary-homes`, `summary-templates`, `render`, `expand`, `mark-teaching`, `root-text`; `src/lint/`: `agent-summaries`, `ageben-docs`, `initials-docs`.
5. C9 (D1). Files: `src/agent/permissions/`: `command`, `check`; `src/find/`: `edit-pass`, `edits`, `query`, `walk`, `pass`, `rewrite`, `free-gloss`, `from`, `scope-diff`; `src/game/`: `build`, `application`, `recast`; `src/generic-ui/`: `place`, `filesystem`, `loop`; `src/english-helper/`: `cues`, `analyze`, `llm-prompt`, `plant`; `src/`: `flashcards`, `lexicon-published-lint`, `finger-code`, `learner-name`, `lexicon-compounds`, `lexicon-search`, `name-respell`, `root-tails`; `src/claritish-editor/`: `read-back`; `src/tts/`: `plan`.
6. C10 (D1). Files: `docs/grammar/.vitepress/lib/`: `highlight-md`; `scripts/`: `engine-diff-run`, `inventory-jobs`, `engine-diff`, `grammar-sets`, `cheat-sheet-blocks`, `lint-form-literals`; `scripts/lib/`: `retie-forms`; `docs/grammar/.vitepress/components/`: `selectionToTokens`. Then the last trial run (the whole `npm test` in the scratch tree).

## Open files

- `src/forms/retie-source.ts`: only what a cause that several files share asks of it. Its rules: `readingOf`, `byContext` (with `placeOf`), `endingBeside`, `keys`, `namesJob`.
- `src/forms/retie-source.test.ts`: C4 (its spellings from the inventory).
- `src/forms/test-spelling.ts`: C4, if a trade test needs a text under its own trade as well as the tree's.

## Facts

- **The count, by the failing-file list alone:** phase 1 left 164 files. The last run of phase 2 over the 134 of them outside `src/forms/` and `src/retie/` left 99, with 243 failing tests. `src/grammar/registry.test.ts` was one, and the retie was changed for it after that run (a three-letter key moves again, `rel` does not), so it is off the lists above and its pass is not measured. No whole `npm test` ran in the scratch tree in phase 2, so a file outside the 164 that phase 2 broke there would not show.
- **The measure** is the scratch worktree `tmp/scratch/trial` and `zsh tmp/scratch/cycle.sh 1e9f2cf1d N` (2 minutes): it resets the scratch tree to its commit of the trade, copies every file this branch changed since its fork, reties, confirms the stamps and commits. Then in the scratch tree `npm test -- FILE…`, or `npm test -- $(cat ../failfiles.txt)` for the 134 files (about 4 minutes). `python3 -I tmp/scratch/list.py LOG REGEX WIDTH` lists each failing file with its first error, `python3 -I tmp/scratch/show.py LOG LINES FILE…` prints one failure of each file named, and `tmp/scratch/trial-fails-p2.txt` is the last list. `tmp/scratch/left.ts` (copied to the scratch tree's root and run there with `npx --no-install tsx left.ts ../failfiles.txt HEAD~1`) prints the words the retie left in each file. All are untracked. A leaf that measures needs a scratch tree of its own: `cycle.sh` holds the path `W`. If the runner's rebase changed the fork, make the scratch tree again: trade `concrete` and `named` in `src/grammar/forms/word-ending-constructions.ts`, `grammar-sets -- --write`, `generate:word`, commit, `npm run forms -- --map HEAD~1`.
- **An engine cause not traced:** under the trade, the discourse hook of the job `add` is not read by the solver (`zazozol vowuron. an zalazul.` then `zalazul vowuron.` gives *unknown*, and `solve-links.txt` fails with `unused 'link edge:hook "an"'`, which also stops the retie's `UPDATE_GOLDEN` step). It is in `translate.test.ts`, `translate-phrase-hooks.test.ts`, `translate-time-bound.test.ts` and `solve-rounds.test.ts`, and maybe `translate-rows.test.ts` and `src/grammar/expand.test.ts` (*job: fromMember* where *add* is expected).
- **Causes seen in the files left,** each for the file and not for the retie: a role letter, series and ending glued in a template (`` `z${series}rn` ``, `` `${lex.root("lion")}n` ``: use `onEnding`); a test helper called with a letter (`join([…], "and", "n")`: name the job); a pattern that lists hooks (`/^(al|an|el) /`); `on` and `an` in a text of another kind (`"2:on"`); a root the test invents, or one that a trade makes a holder's host (`src/root-tails.test.ts`); an IPA fixture (`src/tts/plan.test.ts`, `// retie: skip`).
- **Pattern for C4:** `written(text)` (`src/forms/test-spelling.ts`) gives a test's text, names in glosses included, as the tree spells it, from the spellings `test-spelling.json` holds; it returns the text as it is on the untraded tree. A single form is `memberText(set, job)` (`src/forms/set-jobs.ts`) or `onEnding(stem, ENDING.named)` (`src/forms/word-endings.ts`). A trade is built from those letters, never from `"l"` and `"n"`. `name-labels.test.ts` and `series-parts.test.ts` show it, and pass on both trees.
- **API:** `respellSourceForms(source, file, ctx, names?, quotes?)` returns `{ text, changes, lines, messages }`; `namedEnglish(root)` (`src/closed-roots.ts`) follows the `named` ending; `FORMS_RETIE_SKIP_RE` (`src/retie/source.ts`) is the closed-form retie's skip mark, and `// retie: skip roots` skips the lexicon retie alone. The solver rules of a bare restrictor are keyed `always`, `never` and `alwaysOpen`, with `alwaysMark`, `neverListed` and so on.
- `docs/meta/procedures/retie.md#closed-forms` states the rules (*Source, JSON and text files*).

## Decisions settled

- **What reads a literal as Ageben** (autonomous, Implementation): one general rule in the walk (every word parses, and one is no common English word; an English-spelled word alone goes by what is around it), not a case per file, since the kinds are cases of one recipe.
- **A row's quote moves by aligning the page before and after,** letter run by letter run (autonomous, Implementation), so it equals the page whatever moved in it; a tag-less quote could not be read by itself.
- **The tests of `src/forms/` and `src/retie/` are written in one recorded spelling** (autonomous, Implementation), respelled to the tree's by the retie's own respeller, not walked by the retie: they hold both spellings of a trade, which the walk cannot tell apart.
