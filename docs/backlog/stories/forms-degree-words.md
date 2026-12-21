---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "tooling"
  ]
}
---
The degree words (`parser.DEGREE_WORDS`, `src/grammar/forms/degree-words.ts`, very-and-slightly.md#grading-a-quality) are the one set the forms drill finds not row-driven: 97 of the 116 texts that use them read otherwise under a trade (`npm run forms -- --drill parser.DEGREE_WORDS`). The baseline (`src/forms/drill-baseline.json`) records that result, so `forms --drill --compare` passes over it, and a degree word that came to read worse would pass too.

**Why the trade moves the readings.** Each member is a whole word on a lexicon root: `welazem` is `w`, the root `elaze` (🐘) and **-m**. The parser uses the form table only to say that a word is a degree word (`degreeWords` in `src/parse/mark-context.ts`). What the word means comes from its root's row in `data/lexicon-published.csv`: the morph gloss reads an `m.w:` cell where the row has one (`elaze` `m.w:very`, `adowe` `m.w:quite`, `uhura` `m.w:completely`), and the root's concrete sense where it has none (`wohalal` reads `w-ocean`, `wamezem` `w-mouse`, `waburom` on `aburo`, whose cell is `m.h:kind-of`). The table's jobs (`slightly`, `quite`, `very`, `extremely`, `completely`, `sortOf`) are read by nothing that gives a meaning. So under a trade `wohalal` takes very's place and still reads `w-ocean` (`parse beginner/clause.md:259`, `zodozel welazem gonumul vowurol.` → `zodozel wohalal gonumul vowurol.`).

This is not a code-table set (`src/parse/code-table.ts`), and no engine tests its letters, so `forms-job-closed-sets` does not cover it: the meaning is stated twice, once by the table's job and once by the lexicon row, and only the second is read.

**Items:**

- 2026-12-20 (`forms-drill-follow-ups-2026-12-20`, phase 1): **urgent:** a check passes when it should fail. `src/forms/drill-baseline.json` now holds `parser.DEGREE_WORDS` (added by `rulings-replies-ability-restrictors`) at `differs` 97 of 116 (first `parse beginner/clause.md:259`), so `forms --drill --compare` passes over it: the six degree words are whole words on lexicon roots (`welazem` on `elaze`), which the engines read by the root, so a trade of the set's members changes the reading; either the set is held back from its own trade with the row that says why, or the readers read a degree word by its job.

## Definition of Done

- Decision 1 is built as its User decision says, and `npm run forms -- --drill parser.DEGREE_WORDS` no longer reports the set as differing: under (a) it is row-driven, and a test that commits a trade of two degree words to an in-memory copy of the tables holds that the doc examples using them read as they read untraded, each with its traded spelling's job; under (b) the report names each member held back and the row that says why.
- `src/forms/drill-baseline.json` is saved again (`npm run forms -- --drill --save`), and no set reads worse than before.
- Every grammar page's morph gloss of a degree word matches what the parser now prints for it (`npm run build`), and `npm run engine-diff -- --diff` reports no reading changed on the untraded tree except the glosses decision 1 changes, each named in the phase report.

## Open decisions

1. **Where a degree word's meaning comes from.** The drill finds the meanings moving because the readers take a degree word's meaning from its lexicon root, not from the form table's job.
   - (a) Read by job: the morph gloss, the interpreter and the realizer take a degree word's meaning from its form-table job, and the `m.w:` cells of `elaze`, `adowe` and `uhura` are removed (or generated from the table), so the table is the one statement. Every degree word then glosses by its job (`w-extremely`, not `w-ocean`), and a trade of degree words becomes a move the design search can try.
   - (b) Hold back: a row says a degree word's spelling is its root's, so a respelling of one goes through the lexicon procedure (`lexicon.md`, `retie.md`), and the drill holds the whole set back (`heldBackMembers` in `src/forms/drill-sets.ts`), as it holds members whose spelling carries a second job. The glosses stay as they are.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It meets the epic's goal that every spelling set is row-driven, gives all six words a gloss that says what they do, so a learner never sees *ocean* where the page teaches *extremely*, and keeps the drill a real check on the set; (b) leaves the set out of the trade for good and the glosses mixed.

   **User decision (2026-12-21):** (a). It meets the epic's goal that every spelling set is row-driven, gives all six words a gloss that says what they do, so a learner never sees *ocean* where the page teaches *extremely*, and keeps the drill a real check on the set; (b) leaves the set out of the trade for good and the glosses mixed.
