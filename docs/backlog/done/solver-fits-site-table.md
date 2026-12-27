---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "lookup",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-26 refill (scouts S1 and S2 found it apart, as `translator-sites-held` and `solver-fits-site-table`): while the solver's translator compares every slot with every term, it keeps each reading's site in a table, in place of building it again for each comparison. No program, reading or output changes.

## The change

`fitLines` (`src/interpret/translate-facts.ts:52`) compares every slot and every denied term with every pooled term. For each comparison, `sites` (`src/interpret/translate-hinge-members.ts:49`) calls `Translator.site` (`src/interpret/translate.ts:346`) for both readings, which works out the turn's persons and makes new closures, for the same few reading ids.

1. In `translate-hinge-members.ts`, add `siteTable(tr)`. It returns a function of a query id and a target id that gives what `sites` gives, and keeps each reading's `TermSite` in a `Map<ReadingId, TermSite>` of its own.
2. `fitLines` makes one table and passes it to `pairFits` and `conditionalPairs`. `fullerActs` (`src/interpret/translate-ability.ts`, the call at line 227) makes one of its own.
3. `meeting` (`translate-hinge-members.ts:225`) takes that function as a parameter. `pairFits` passes the table. `namedPairs` passes the plain `sites`, because `everyHingeMembers` adds claims while it runs.
4. In `conditionalPairs` (`translate-facts.ts:126`), work out one row for each conditional before the double loop: its text, `pairOf`, `over` (a `JSON.stringify`), `stepsOf`, and those steps with their `back`. Today `over` and the steps are worked out again for each pair. Group the rows as `byPair` does, and keep the order of the output.

**The table's life.** Its key is the reading's id, and it is bounded by the log's readings. It lives for one pass, and is never kept on the translator. `site` reads `consts`, `turnOf`, `byId`, `people`, `answered` and `front`, which earlier steps of the translation still write. Confirm that nothing `fitLines`, `pairFits`, `conditionalPairs` and `fullerActs` call writes one of them. No caller changes a `TermSite`.

Leave the other callers of `sites` (`translate-unnamed.ts:119`) and of `site` as they are.

**Files:** `src/interpret/translate-hinge-members.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-ability.ts`.

## Evidence

Scout files `docs/plans/run-state/optimization-refill-2026-12-25/S2.md`, `## solver-fits-site-table`, and `S1.md` there, `## translator-sites-held`. Each scout ran a prototype of its own.

- One `translate` of the core and wizard packs' log (185 readings, 345 terms, 246 slots, 147 conditionals) makes 424,280 `site()` calls before and 4,293 after. Its user CPU is 2.14 and 2.21 s before, 0.86 and 0.89 s after, and the program's hash is the same.
- `src/knowledge/slice.test.ts`, the slowest file in `scripts/lib/test-times.tsv` (24 s), in user CPU: 25.8 against 14.5 s in S2's pair; 19.5 against 13.0 s and 22.1 against 14.2 s in S1's, whose prototype left out step 4. The two sides of S1's pairs ran at the same moment.
- The gain grows with the square of the log, so it reaches every question asked of a large store, such as the wizard game's. Tests with short logs show none.
- With S2's prototype of this change alone, the record of `engine-diff --save --only solve` (2,288 sentences) was the same byte for byte. The full engine diff and the round trip were not run.

## Definition of Done

- The hash of `translate(…).program` for the joined core and wizard packs is the same before and after. The engine diff's logs are short, so this is the check on a long one. The commit message names the hash and the user CPU of that call, before and after.
- `npm run engine-diff -- --diff` reports no difference.
- `npm run round-trip -- --check` reports no change.
- `npm run claims -- --solver --no-cache` prints the same line before and after, apart from the seconds.
- `npm test -- src/knowledge/slice.test.ts src/interpret/translate.test.ts src/interpret/solve.test.ts` passes, and the commit message names the first file's user CPU before and after.
- `npm run verify` passes.

**Audit:** moved to review: one figure did not reproduce: the log of the core and wizard packs holds 226 readings, not 185, and no other count tried gives 185. The rest of that measurement did: 345 terms, 246 slots, 147 conditionals, 424,280 `site()` calls and the scout's program hash, with the hash unchanged and the CPU cut to about a third when each site is kept while `finish()` runs. The story meets its kind's rules, and its effort fits.
