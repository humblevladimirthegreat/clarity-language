---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "learner"
  ]
}
---
Trim the language and learner areas' tests aggressively under the lean tests rules: `lean-tests.md#trimming`. The learner area is small (36 files, about 12 s), so it rides with the language trim rather than taking a story of its own.

## Definition of Done

- Every test file whose path `areaOf` (`scripts/lib/story-areas.ts`) gives as `language` or `learner` has been read and meets `docs/meta/testing.md#lean-tests`: no existence, type or length assertion a later one makes redundant, no run of `match` calls one `deepEqual` replaces, no test that restates another or a type, no row-by-row table test.
- Node's test coverage over each area's test files, before and after, shows no line or branch of the area's non-test sources lost, except each one the handoff lists with why it needs no test (`lean-tests.md#trimming`).
- The handoff gives each area's `npm run test-times -- --areas` line before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.

## Result

Built in one phase of a run; this section keeps the handoff's record, which the landing deletes.

- **Tests read and trimmed (D1):** all 121 test files `areaOf` gives as `language` (82) or `learner` (39), in seven leaves (C1 grammar tables and their scripts, C2 parser sentence and scope, C3 parser enforcement and constructions, C4 parser words, glosses and tools, C5 retie, lexicon and the rest of language, C6 flashcards, Claritish editor and speech, C7 English helper and site), 108 changed; 10 were already lean. `src/parse/series.test.ts` held only a test of `enforce-act.ts`'s `stackKind` after the trim, so the test moved to `src/parse/enforce-act.test.ts` and the file was deleted. Tests run: language 2,083 before, 945 after; learner 533 before, 361 after. Most of the cut came from row-per-test tables folded into one test over the table (`morph-gloss` 112 to 12, `word` 62 to 4, `invalid-forms` 335 to 5, `numeric-rows` 68 to 1, `retie-tokens` 102 to 21, `claritish-editor/match` 90 to 13), with rows that repeat a branch dropped by measured coverage; the rest from tests that restated another and from `ok`/`match`/length runs replaced by one `deepEqual` on probed values.
- **Coverage (D2):** Node's test coverage over the two areas' test files in one process (`TEST_SHARDS=1 npm test -- FILES --test-reporter=lcov … -- --experimental-test-coverage`), before at `ccf28ed8d` (95 s) and after (49.5 s), compared per line and per branch over the areas' non-test sources: a line lost when it ran before and not after, a branch lost when a line that still runs has more unreached blocks than before. Both runs started without the build caches `dist/parse/llm-examples.json` and `dist/find/docs-grammar-entries.json`, which the first run builds; a run that finds them built reaches about 550 fewer lines of `src/parse/`. Three losses inside leaves were restored with one targeted case each (`morph-gloss.ts` `bindFor`, `lexicon-compounds.ts` 240–250, `tts/plan.ts` 87–88, `parse/cli-args.ts` 7). One exception needs no test: `docs/grammar/.vitepress/lib/build-stamp.ts:1-3`, `buildStampIso`, whose body is `date.toISOString()`; its one test checked Node, and the site build calls it on every `npm run build` (`config.ts`).
- **`npm run test-times -- --areas` (D3)**, files, tests, seconds, over 0.5 s. Before, the baseline verify at `ccf28ed8d` with `TEST_BUDGETS=1`: `language 82 2083 16.8 12.0`, `learner 38 533 7.4 1.0` (suite 146.9 s). After, the phase's full verify with `TEST_BUDGETS=1`: `language 81 945 16.2 12.1`, `learner 38 361 6.3 1.3` (suite 140.5 s). The seconds barely move: most of each area's time is in the corpus and parser passes the trim keeps (`lexicon-published-lint` 4.3 s, `fast-first` 3.2 s, `gloss-inverse` 1.7 s) and the parser's first build, which a folded table's one test pays instead of its first row's test.
- **Budgets (D4):** the baseline and the full verify ran with `TEST_BUDGETS=1`. The area's tests in the per-test warnings after, all warned before: `lexicon-published-lint` *gives every published root + ending its own morph gloss label* 4.3 s, `retie/tokens` *finds the same code spans on every Markdown page under docs/* 1.1 s, `english-helper/analyze` *holds every pinned behavior* 0.7 s, `english-helper/llm-prompt` *numbers several inputs…* 0.5 s (unchanged body, 0.2 s before), and `grammar/word-shapes` *matches no word that parses with any row's wordShape* 0.7 s (0.8 s before). The last is the one the story changed; see the decision below.
- **D5:** `verify --since main: PASS, 0 new, 0 resolved`.
- **Decision (Autonomous, medium):** `src/parse/invalid-forms.test.ts` checks its 335 rejection rows in groups of 75, one `deepEqual` a group, rather than one test over the table (about 2.1 s alone, over the half-second budget); each group but the first, which pays the parser's warm-up, takes 150 to 310 ms. Reversible: one test over the table with an allow row in `scripts/lib/test-cost-allow.tsv` is the user's call.
- **Decision (Autonomous, high):** D4 counts as holding for `word-shapes` *matches no word that parses*: the story only deleted from it a second empty-walk guard that restated the one it keeps, the test was warned before the story at 0.8 s, and it is faster after.
