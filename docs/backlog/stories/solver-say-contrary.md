---
{
  "epic": "full-check.md",
  "after": [],
  "related": [
    "solver-every-order"
  ],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "fault",
  "audit": "review"
}
---
Fixes a wrong answer of the solver: it does not tell whether a say word covers a *contrary to* phrase or the phrase covers the say word, so the two orders answer every question alike.

**Cases:** one, from `npm run solver-laws -- --jobs 4` (law `differ`, row `word.family.say`): `zazozon vowurol hwuvam uom blerulal.` / `zazozon vowurol uom blerulal hwuvam.` After either one, the other as a question is *yes*. The readings do differ: `node scripts/reading.mjs` gives `order wordFamily:say > slot:newMember` for the first and the reverse for the second.

**Since:** the merge of `row-quotes-whole` (`8d5ff6610`), whose `3780ff232` added the pair to the row. The solver's answer is older than the pair.

**What the page says:** "When the clause also has an *if*, a *because*, a *maybe* or a *contrary to*, the earlier of the two words covers the later" (`permission-consent.md#say-words`). So the first allows a walk despite the rain, and the second says that, despite the rain, he may walk.

`solver-every-order` fixes another order the solver does not tell, an *every* phrase or a channel against a new noun. Read it, or what it landed, first: one change may settle both.

**Fixed by `solver-every-order`** (`8ac88283a`): one change settled both. A *contrary to* phrase before the say word is a mark on the say (`contraryToSay`, `src/interpret/translate-cover.ts`), and its test is in `src/interpret/translate-marks.test.ts`. This story changes no code, and only checks the items below.

## Definition of Done

- `zazozon vowurol hwuvam uom blerulal.` ? `zazozon vowurol uom blerulal hwuvam.` is no longer *yes*, nor the other way round, with a solver test.
- `npm run solver-laws -- --law differ --sentences FILE` passes on a file that lists the two statements.
- `npm run engine-diff -- --diff` changes only what this story names.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
