---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "simplify-knowing-grade-glosses",
    "simplify-knowing-grammar-changes",
    "simplify-clause-words-glosses"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Bring three grammar-term passages up to date with the ending traits and the named vowel series: one want-and-decide sentence that overstates the open ending, the number grid's role names, and the terminology entries that predate the size, join and order series.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`ending-grades-principle.md` P2): "[want-and-decide § endings and changeability](../../grammar/intermediate/want-and-decide.md#endings-changeability) says `-m` leaves the value unstated "as it does on every stance word", while [knowing § when unsure](../../grammar/beginner/knowing.md#when-unsure) says "A plain `-m` still claims its own reading" (`thomam`). Check that the two sentences agree with the open trait on [knowing § ending traits](../../grammar/beginner/knowing.md#ending-traits), and reword the one that lags."
- 2026-12-07 (`simplify-numbers-grid.md` P1): "the role × marker grid on [number-roles](../../grammar/intermediate/number-roles.md#role-marker-grid) and the numbers cheat sheet name `/y/` *a cheer* and `/x/` *a list point*, while the role sections say *shout* and *list label*; pick one name for each role."
- 2026-12-08 (`vowel-series-principle.md` P1): "`terminology.md` `### Join series`, `### Vowel series` (*other series hang on size or order, or on join*) and `### Scale` predate the size, join and order series; point them at `/label-seams#size-series` and `/joins#join-series` and drop *hang on*."

**State at the refill (2026-12-08):** all three hold. `want-and-decide.md` line 199 still says `-m` leaves how final the decision is unstated "as it does on every stance word", and the sentence is quoted in `src/grammar/intention/core.ts` line 223; `knowing.md` line 196 ("A plain `-m` still claims its own reading") agrees with `#ending-traits` (line 216: open `-m` is *loose: the middle, approximate*), so want-and-decide is the one that lags. Neither related story settles it: `simplify-knowing-grade-glosses` turns that page's ending table into gloss rows and links its *when unsure* sentences, and `simplify-knowing-grammar-changes` reorders the intention stack; neither rewords this clause. `number-roles.md` lines 30 and 31 and `cheat-sheets/numbers.md` lines 185 and 186 still say *a cheer* and *a list point*. `terminology.md` `### Join series` (line 619) links `/joins#join-type-vowel-series` only, `### Scale` (line 953) says "Series hang on a scale", and `### Vowel series` (line 1145) says "other series hang on size or order, or on join"; neither phrase is quoted in `src/grammar/`.

**The change.**

1. `docs/grammar/intermediate/want-and-decide.md` line 199 (`#endings-changeability`): drop "as it does on every stance word". The table's own gloss for `thogem` (*how final unstated*, line 182) stays, since that is DECISION's own reading and `knowing.md#when-unsure` allows a set to name its own everyday member; say instead that `-m` is the one to use when you don't know whether the decision is final, keeping the [when unsure](/knowing#when-unsure) link. Leave `knowing.md` as it is. Change the noise quote in `src/grammar/intention/core.ts` line 223 to the new sentence word for word. No reading changes.
2. `docs/grammar/intermediate/number-roles.md` lines 30 and 31 (`#role-marker-grid`) and `docs/grammar/cheat-sheets/numbers.md` lines 185 and 186: rename the row labels `/y/` *a cheer* to *a shout* and `/x/` *a list point* to *a list label*, the names the role sections use in their headings (`### A number as a shout`, `### A number as a list label`) and in line 19. Leave cell text such as *a place cheer* and the uses on `special-values.md` and `numeric-derivation.md`, which name a kind of shout, not the role.
3. `docs/grammar/terminology.md`: in `### Join series` (line 619) add a link to `/joins#join-series` beside the existing one; in `### Vowel series` (line 1145) replace "other series hang on size or order, or on join" with a sentence that names the size series (`/label-seams#size-series`), the order series (no anchor of its own; name it in words) and the join series (`/joins#join-series`) as the maps the other series take their cells from; in `### Scale` (line 953) reword "Series hang on a scale; sibling scales do not hang on each other" with the same verb, so *hang on* is gone from the page.

Run `npm run -s grammar-rows -- --prose want-and-decide.md number-roles.md terminology.md` after the edits and fix any noise entry it reports.

**Files:** `docs/grammar/intermediate/want-and-decide.md`, `src/grammar/intention/core.ts`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/cheat-sheets/numbers.md`, `docs/grammar/terminology.md`.

**Definition of Done:** `grep -n "every stance word" docs/grammar/intermediate/want-and-decide.md src/grammar/intention/core.ts`, `grep -n "a cheer\|a list point" docs/grammar/intermediate/number-roles.md docs/grammar/cheat-sheets/numbers.md` and `grep -n "hang on" docs/grammar/terminology.md` print nothing; `npm run -s grammar-rows -- --prose want-and-decide.md number-roles.md terminology.md` reports `0 with no verdict` and no stale noise entry; `npm run verify -- --changed` passes; `npm run build` passes.
