---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fixed-codes"
  ],
  "related": [
    "forms-job-closed-sets"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-21 from decision 3 of `forms-fragment-trial.md#open-decisions`, answered (a): the gaps that the second trial of a trade of `concrete` and `named` (`parser.WORD_ENDING_CONSTRUCTIONS`) found and that no other story holds. The closed-word, overlay-sense, pronoun and hook sets read by their letters are story `forms-job-closed-sets`; this story is the retie, the trade's steps, the name labels and the oracle. What the trial ran and each failure it met are in that story's handoff Facts, restated here where the work needs them.

A tree trade is the form table's two members swapped, committed, then `npm run forms -- --map HEAD~1` and `npm run retie-docs -- --forms <map> --write` (`docs/meta/procedures/retie.md#closed-forms`). In the trial, with `forms-fixed-codes` landed, the build still failed beyond the trade in these ways:

- **The inventories are not respelled.** The retie respells on the pages a word whose spelling holds a traded ending (an overlay, a pronoun, a closed word: `havel` → `haven`, `uwen` → `uwel`), but not in `data/lexicon-overlays.csv`, `data/closed-words.csv` or `data/lexicon-compounds.csv`, so `lint table sources` (97) and `lint cheat sheets` (4) fail on the pages against the data.
- **Hook compounds are respelled at the wrong letter.** A compound of `data/lexicon-compounds.csv` that cites an ending and a hook (`owurolul`, *walk* cited `-l` + `ul`) is respelled at the hook's last letter (`owurolun`, an unknown root), and its cited ending and its CSV row not at all (`lint ageben`, `hook-compounds.md:57` and 10 more sentences).
- **The word grammar is not regenerated.** `word.peggy` holds blocks generated from the form tables: with only the table edited, `forms --map HEAD~1` throws `UnspelledWord` and the traded spelling still parses as the old job. `npm run grammar-sets -- --write` and `npm run generate:word` in the trade's commit fix it; the steps do not say so, and no tool runs them.
- **`grammar-exceptions` goes stale.** The retie's `--write` does not run `npm run grammar-exceptions -- --write`, so `docs/meta/grammar-exceptions.md` fails its check.
- **A code span in a meta heading is respelled.** `npm run` became `npm rul` in a heading of the done story `run-story-in-cloud.md` (two heading ids with it).
- **A name label is spelled two ways.** Under the trade a name's label takes the traded ending in the oracle's candidate (`yalol golowol.` read `[y-Alol | g-Olowol]`), while the traded tree's build still labels it with `n` (`nameRoot` in `src/parse/gloss-labels.ts:28` takes a name label to end in `n`), sometimes both within one gloss (`d-NAME.CITE.about[Onurel | Alazun]`). `npm run engine-diff -- --forms FILE` on the untraded tree then fails with 2732 undeclared changes, all such labels, since its expected side does not respell labels; and it loses one case (`zazozon dabowum vowuroluel.`, a hook compound, `WordParseError`).
- **Letter tests of an ending left in `src/`:** `src/flashcards-sets.ts:44` (`endsWith("m")`), `src/english-helper/detectors.ts:229`, `src/retie/markdown.ts:125` (`endsWith("l")`). Those of the hooks (`writtenHookForm` in `src/parse/written-forms.ts:18`, the hooked-join block of `src/parse/word-blocks.ts:69`) and of the closed words (`actWordShape`'s invariant in `src/parse/classify.ts:825`) are `forms-job-closed-sets`'s.

## Definition of Done

- `npm run retie-docs -- --forms MAP --write` respells every member of `data/closed-words.csv`, `data/lexicon-overlays.csv` and `data/lexicon-compounds.csv` whose spelling holds a moved form, as it respells the pages, and a hook compound at its cited ending and its hook, each by its parts; it leaves code spans in headings alone; and it runs `npm run grammar-exceptions -- --write`. A test holds each on a trade of `concrete` and `named`.
- A trade's steps regenerate the word grammar: `forms --map` or the retie runs `grammar-sets -- --write` and `generate:word` (or refuses with the commands to run), and `docs/meta/procedures/retie.md#closed-forms` says so.
- A name's label is spelled one way under a trade, in the build's glosses and in `engine-diff --forms`'s candidate, and the oracle's expected side is respelled to it, so that `npm run engine-diff -- --forms FILE` with the candidate trading `concrete` and `named` reports no undeclared change and loses no case once `forms-job-closed-sets` has landed.
- No engine code reads an ending of the word-ending set by its letter: the three tests above name the job, as `forms-fixed-codes` does.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
