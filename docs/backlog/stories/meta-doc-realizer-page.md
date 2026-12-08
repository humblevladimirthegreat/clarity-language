---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "meta-doc",
  "audit": "review"
}
---
Make the realizer, interpreter and grammar-tables reference pages agree with the code they describe: five description cells or sentences that lag the code, a *Canonical choices* example that does not parse, and the canonical-choice rows that sit in *Code* where `page-readers` does not read them. No rule or key changes; `review` only because moving the rows makes `page-readers -- --write` refresh the generated read-by blocks of pages under `docs/grammar/`.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 143 says `/ɡ/` and `/w/` asides stay gaps, but the realizer writes them today; line 110 says only an exact cite is written, but approximate cites are written too."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 146 gives the key `joinSeries:a` for an asked adverb placed first; the choice is the fill-ask `askedFirst` placement, so the key looks wrong."
- 2026-12-07 (`ageben-spec.md` P1): "`docs/meta/interpreter.md` line 87 says `body:topicMarker` is "a topic set by an `/x/` word", but the code makes it the mention marker before a span topic (`src/interpret/read.ts` 860); an `/x/` topic word rides on a `unit:linker` link with `root` and `ending` (`npm run -s reading -- 'xodozel zalen vowurol.'`)."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`docs/meta/interpreter.md` line ~250 says a channel against `contrary` keeps text order, but the `stance` × `contrary` pair row commutes. Bring the sentence in line with the row."
- 2026-12-06 (`word-rejection-ids.md` P3): "`docs/meta/grammar-tables.md` *Positions and scopes* says two kinds of row are read outside a parse tree's sites; the rows' `wordShape`s, read by the failed-word pass, are a third, and the list does not name them."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 114's example, a topic word after a linker (`xavedam xodozel …`), does not parse: the parser takes one `/x/` word per sentence."
- 2026-12-07 (`realizer-reads-rows.md` P4): "`docs/meta/realizer.md` *Code* holds 5 canonical-choice rows (a clause in a role as its stand-in word, a point-back on **-rth**, a grounds link with no word, a carried frame under attitudes, a resume on **-r**) right after the Table/Helper/Key table, where `page-readers` does not read them; they belong in the *Canonical choices* table (moving them changes the read-by blocks, so rerun `page-readers -- --write`)."

**State at the refill (2026-12-08):** the realizer page's lines have moved: the aside row is now line 150 (still "`/ɡ/` and `/w/` asides stay gaps"), the cite row line 117 (still "only an exact cite is written"), the asked-adverb row line 153 (still `joinSeries:a`), and the topic-after-linker row line 121 (*A topic word after any sentence linker and before the body (`xavedam xodozel …`)*, key `unit:linker`); `node scripts/parse.mjs --check-lexicon 'xavedam xodozel zazozon vowurol.'` still fails (*found `xodozel` after `xavedam` … expected EOF*). The *Code* table (from line 239) now has six canonical-choice rows after its six Table/Helper/Key rows: the five the item names and a sixth, *A **-r** resume of a house-cast root with no antecedent as the name's resume* (`anaphor:content`). `interpreter.md` line 87 still reads "a topic set by an `/x/` word". *Positions and scopes* is at `grammar-tables.md` line 171.

**The change.**
1. For each of the first five items, check the claim against the code first (`src/realize/details-aside.ts` and `npm run -s realize -- view '<sentence>'` for asides and cites; `src/realize/` for where the asked-adverb choice files its key, `npm run -s realize -- view` on a sentence with an asked adverb first; `src/interpret/read.ts` near `body:topicMarker` and `npm run -s reading -- 'xodozel zalen vowurol.'`; the `stance` × `contrary` row of `interpreter.md`'s pair table and the sentence near line 250 that contradicts it; the `wordShape` read in the failed-word pass, `wordShapeHit` in `src/parse/word-shape-rows.ts`, called from `src/parse/word.ts`). Then reword the description cell or sentence to say what the code does. Where a check shows the page right and the item wrong, leave the page and say so in the report. Change no key column unless the code files that choice under another key; in that case write the key the code files.
2. Line 121: read the `unit:linker` writer under `src/realize/` (`link-linker.test.ts` shows its cases) to see what it writes for a linker and a topic word. If the code writes the topic word in its own sentence or in place of the linker, reword the row to say that, with an example that parses (check it with `node scripts/parse.mjs --check-lexicon`); if no sentence can hold both, drop the row's claim about a topic word after a linker and keep what the code does. The row states what the code does and adds no rule.
3. Move the six canonical-choice rows out of the *Code* table into the *Canonical choices* table, keeping their text, so the *Code* table holds only its Table/Helper/Key rows.
4. Run `npm run page-readers -- --write` to refresh the read-by blocks the move changes, and commit its output alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

**Files:** `docs/meta/realizer.md`, `docs/meta/interpreter.md`, `docs/meta/grammar-tables.md`, and the generated read-by blocks `page-readers -- --write` refreshes.

**Definition of Done:** `grep -n 'stay gaps\|only an exact cite is written' docs/meta/realizer.md` and `grep -n 'a topic set by an \`/x/\` word' docs/meta/interpreter.md` print nothing (or the report says why a line stands); `node scripts/parse.mjs --check-lexicon` on line 121's new example prints a gloss, not an error; `grep -n '^| A ' docs/meta/realizer.md` shows no canonical-choice row inside the *Code* section (`npm run -s outline -- docs/meta/realizer.md` gives its range); `npm run page-readers -- --write` leaves no further diff on a second run; `npm run -s lint:anchors` passes; `npm run verify -- --changed` passes.
