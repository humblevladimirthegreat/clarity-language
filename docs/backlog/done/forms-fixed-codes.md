---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [
    "forms-fragment-trial"
  ],
  "effort": "high",
  "size": 5,
  "defer_until": null,
  "reload": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-21 by decision 1 of `forms-fragment-trial.md#open-decisions` (*a trade committed to the tree moves the job codes*), answered (a): the codes are made independent of the tree's spellings, and `forms-fragment-trial` waits on this story, then reruns its trial.

A word of a code-table set is read by its job's **code**, the job's spelling in the default inventory ([code table](../../meta/grammar-tables.md#code-table)). The drill and the oracle (`npm run engine-diff -- --forms FILE`) trade in memory and keep the base codes, so they pass. A trade committed to the tree changes the form table, so the traded spelling becomes the code, and every engine site that tests a code as a letter then reads the other job. The trial of `forms-fragment-trial` traded `concrete` (`l`) and `named` (`n`) of `parser.WORD_ENDING_CONSTRUCTIONS` in `src/grammar/forms/word-ending-constructions.ts` and ran `npm run retie-docs -- --forms MAP --write`: `zazozol vowuron.` then parsed `z-swan | v-Owuron`, the reading of the untraded `zazozon`, `GlossLabelError: no say ending gloss label for "n"` came 370 times, and the build failed in 13 jobs (the list is in that story's handoff, `forms-fragment-trial.md`, under **Facts**).

The sites the trial named: `src/parse/resolve.ts` (`word.ending === "l"` at about lines 555, 705 and 714), `SAY_ENDING` in `src/parse/morph-gloss-tables.ts` (keyed `l`, `m`, `r`), the rules and messages of `src/parse/word.peggy` that name `-l`, `-m`, `-n` and `-r`, and the cells of `data/claritish-flows.json` that hold `-l` and `-n` by spelling. On 2026-12-21 a grep for `.ending === "…"` / `!== "…"` over `src/`, tests left out, found 168 such tests in about 20 files, most of `src/parse/` and `src/interpret/`; about 140 of them name a member of `parser.WORD_ENDING_CONSTRUCTIONS` (`l`, `m`, `n`, `r`, `ln`, `rl`, `rm`, `rn`), and the rest name a word kind, not a code.

**Scope: the ending set only.** Decision 1 (b) holds for every set of `CODE_TABLE` (`src/parse/code-table.ts`), and the epic builds it set by set. This story builds it for `parser.WORD_ENDING_CONSTRUCTIONS`, the one set the trial of `forms-fragment-trial` trades, wherever an ending is read: on a content word, a pronoun, a say word, a tag or a stand-in. The other sets are later stories of the epic, each `after` this one: `forms-job-series` (the series and series-ending sets), `forms-job-role-letters` (`form.roleLetter`), and `forms-job-closed-sets` (the closed words, overlay senses, pronoun roots and hooks). Where a member of another set holds an ending as part of its code (`closed.pronoun`'s `rootEnding`, `parser.TIME_JOINS`'s `seriesEnding`), its ending is this story's to read as a job, and the rest of its code is the later story's.

## Definition of Done

- No engine code, grammar row, form table reader or data file reads a member of `parser.WORD_ENDING_CONSTRUCTIONS` by the letters the tree spells it with: each names the member's job (`concrete`, `named`, `standInNamed`, …) through a lookup, a word's ending is typed so that a test against a bare letter does not compile, and a trade committed to the set's form table changes the spellings and leaves every reading, row key and classification key as it was. Decision 1 is built as its User decision says, for this set.
- A test commits the trade of `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` to an in-memory copy of the tables, the way a tree trade does (the traded spelling as the default inventory's), and holds that `zazozol` and `zazozon` read as they read untraded, each with its traded spelling's job, and that the morph gloss of a say word with the traded ending has its label.
- Parser messages, morph glosses and the cues of `data/claritish-flows.json` that show a learner an ending spell it with the tree's spelling, not the code.

## Open decisions

1. **How a code stays fixed.** The engines compare codes as letters, and a code is the default inventory's spelling, so a tree trade moves it.
   - (a) Fixed codes: each code-table member gets a code of its own in its form table, set once to its spelling of today and never moved by a trade; the engines keep testing codes, and only what a learner sees (messages, glosses, cues) is spelled through the tables.
   - (b) Jobs, never letters: every engine test of a code-table member names the member's job (`SET.JOB`) through a lookup, and the code as a letter goes away.

   **Class:** blocking, Maintainability.
   **Recommendation (medium):** (a). It changes no row key and no reading, so the solver, the classification table and the round trip stay as they are, and each letter test keeps working; (b) is the cleaner end state but rewrites about 150 tests and every key that holds a letter, which is where a model is most likely to read a test wrong.

   **User decision (2026-12-21):** (b) Jobs, never letters: every engine test of a code-table member names the member's job (`SET.JOB`) through a lookup, and the code as a letter goes away.
