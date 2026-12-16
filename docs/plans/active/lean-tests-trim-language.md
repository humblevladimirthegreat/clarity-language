# Handoff: lean-tests-trim-language

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight).

## Work map

- **D1** (every `language` and `learner` test file read and lean): clusters C1 to C7, one leaf each; open.
- **D2** (coverage before and after, no line or branch lost): C8, after the leaves merge; the before record is taken (Facts); open.
- **D3** (`test-times -- --areas` lines before and after): before taken (Facts); after from the phase's full verify; open.
- **D4** (full runs with `TEST_BUDGETS=1`, no changed test in the per-test warnings): the baseline ran with it (Facts); after from the full verify; open.
- **D5** (`verify --since main` passes): at the end; open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Each cluster is a set of test files no other cluster shares, trimmed under `docs/meta/testing.md#lean-tests`; each leaf reads the sources its tests exercise and adds a targeted test where a cut loses coverage. Sizes are the test files' tokens.

1. **C1** grammar tables and their scripts (~42k; settles D1 for its files): `src/grammar/check.test.ts`, `every-program.test.ts`, `expand.test.ts`, `joins/arity.test.ts`, `registry.test.ts`, `render-reserved.test.ts`, `render.test.ts`, `rulings.test.ts`, `stamp.test.ts`, `trait-badge.test.ts`, `traits.test.ts`, `word-shapes.test.ts` (all under `src/grammar/`); `src/grammar-check/grammar-check.test.ts`; `scripts/grammar-rows.test.ts`, `scripts/grammar-sets.test.ts`, `scripts/lib/grammar-git.test.ts`, `scripts/cheat-sheet-blocks.test.ts`.
2. **C2** parser, sentence and scope (~46k; settles D1 for its files): under `src/parse/`: `parse.test.ts`, `resolve.test.ts`, `scope-profiles.test.ts`, `scope.test.ts`, `scope-rows.test.ts`, `slot-match.test.ts`, `sentence-parser.test.ts`.
3. **C3** parser, enforcement and constructions (~44k; settles D1 for its files): under `src/parse/`: `enforce-rows.test.ts`, `enforce-act.test.ts`, `enforce-bind-rows.test.ts`, `enforce-count.test.ts`, `enforce-failure.test.ts`, `invalid-forms.test.ts`, `classify.test.ts`, `construction-registry.test.ts`, `construction-sets.test.ts`, `discourse-hook-rulings.test.ts`, `discourse-slots.test.ts`, `holder-rulings.test.ts`, `closed-hinges.test.ts`, `fail-loudly.test.ts`.
4. **C4** parser, words, glosses and tools (~46k; settles D1 for its files): under `src/parse/`: `morph-gloss.test.ts`, `morph-gloss-labels.test.ts`, `gloss-inverse.test.ts`, `gloss-leaf-greeting-special.test.ts`, `word.test.ts`, `word-shape.test.ts`, `word-shape-rows.test.ts`, `tokens.test.ts`, `try-parse.test.ts`, `number-body.test.ts`, `numeric-rows.test.ts`, `overlay-grade.test.ts`, `series.test.ts`, `inspect.test.ts`, `llm-prompt.test.ts`, `lexicon-check.test.ts`, `cli-args.test.ts`, `cli-report.test.ts`, `context-report.test.ts`, `ambiguity.test.ts`, `boundaries.test.ts`, `allstar/fast-first.test.ts`.
5. **C5** retie, lexicon and the rest of language (~39k; settles D1 for its files): `src/retie/comments.test.ts`, `derived.test.ts`, `drift.test.ts`, `fixtures.test.ts`, `initials.test.ts`, `lexicon.test.ts`, `retie-tokens.test.ts`, `tokens.test.ts`, `unreadable.test.ts` (all under `src/retie/`); `src/lexicon-compounds.test.ts`, `src/lexicon-place.test.ts`, `src/lexicon-published-lint.test.ts`, `src/lexicon-search.test.ts`, `src/name-respell.test.ts`, `src/place-root.test.ts`, `src/root-tails.test.ts`, `src/sound-names.test.ts`, `src/word-converter.test.ts`; `docs/grammar/.vitepress/lib/reading-order.test.ts`; `scripts/lib/lexicon-review.test.ts`, `scripts/lint-forward-links.test.ts`, `scripts/lint-prose-style.test.ts`.
6. **C6** learner: flashcards, Claritish editor, speech (~29k; settles D1 for its files): `src/flashcards.test.ts`, `src/flashcards-claritish.test.ts`, `src/claritish-editor/data.test.ts`, `match.test.ts`, `place.test.ts`, `read-back.test.ts`, `src/learner-name.test.ts`, `src/tts/numbers.test.ts`, `phonemes.test.ts`, `plan.test.ts`, `spans.test.ts`, `src/vowel-pitch.test.ts`.
7. **C7** learner: English helper, site components, site scripts (~26k; settles D1 for its files): under `src/english-helper/`: `analyze.test.ts`, `browser.test.ts`, `coverage.test.ts`, `cues.test.ts`, `detectors.test.ts`, `lexicon.test.ts`, `llm-prompt.test.ts`, `load.test.ts`, `paradigms.test.ts`, `plant.test.ts`, `tag.test.ts`, `verify.test.ts`, `wordnet-index.test.ts`; under `docs/grammar/.vitepress/`: `components/popoverPlacement.test.ts`, `components/selectionToTokens.test.ts`, `composables/useMapSize.test.ts`, `lib/build-stamp.test.ts`, `lib/hash-redirect.test.ts`, `lib/map-node-tokens.test.ts`, `lib/mind-map-layout.test.ts`, `lib/pitch-detect.test.ts`, `lib/role-letters.test.ts`, `lib/roots-table-sort.test.ts`, `lib/vowel-voice.test.ts`; `scripts/lib/ipa-clips.test.ts`, `scripts/lib/llms-txt.test.ts`, `scripts/lib/site-redirects.test.ts`.
8. **C8** the owner's close (after C1 to C7 merge), settling D2, D3, D4 and D5: `scripts/lib/test-doc-reads.json` (`npm run test-doc-reads -- --write` over the changed tests), the after coverage and its comparison, any restore it calls for, the full verify with `TEST_BUDGETS=1`, `scripts/lib/test-times.tsv` and `scripts/lib/test-processes.tsv` if `test-times -- --write` lowers a row.

## Open files

None.

## Facts

- **Coverage before**, at `ccf28ed8d`: `TEST_SHARDS=1 npm test -- <the 121 files of C1 to C7> --test-reporter=lcov --test-reporter-destination=tmp/scratch/ltl/before.lcov --test-reporter=dot --test-reporter-destination=tmp/scratch/ltl/before.dot -- --experimental-test-coverage` (one process, 95 s; the file list is `tmp/scratch/ltl/paths.txt`). The comparator is `npx --no-install tsx tmp/scratch/ltl/cov.ts BEFORE AFTER [PREFIX…]`: it prints each line of a `language` or `learner` source that ran before and not after, and each still-running line with more unreached branch blocks than before.
- **`npm run test-times -- --areas` before**, the baseline verify at `ccf28ed8d` with `TEST_BUDGETS=1` (files, tests, seconds, over 0.5 s): `language 82 2083 16.8 12.0`, `learner 38 533 7.4 1.0`; suite total 146.9 s.
- **Per-test warnings before** in the two areas (baseline, `TEST_BUDGETS=1`): warned (no allow row): `src/lexicon-published-lint.test.ts` *gives every published root + ending its own morph gloss label* 4.3 s, `src/retie/tokens.test.ts` *finds the same code spans on every Markdown page under docs/* 1.2 s, `src/english-helper/analyze.test.ts` *holds every pinned behavior* 1.0 s, `src/grammar/word-shapes.test.ts` *matches no word that parses with any row's wordShape* 0.8 s, `src/claritish-editor/data.test.ts` *produces only word forms that parse* 0.5 s. Over 0.5 s in files with an allow row: `fast-first` *reachable tokens…* 2.2 s and *optional first tokens…* 0.6 s, `gloss-inverse` *round-trips every morph-glossed example…* 1.8 s, `grammar-rows` *prints a grammar file's rows…* 1.2 s.
- No test file in the two areas is marked `// test-process: own` or `// test-git: real`.

## Decisions settled

None.
