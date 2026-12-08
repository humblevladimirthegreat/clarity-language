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
  "audit": "auto"
}
---
Make five sentences of the realizer, interpreter and grammar-tables reference pages agree with the code they describe. Each is a description cell or a sentence; no rule, key or table changes shape.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 143 says `/ɡ/` and `/w/` asides stay gaps, but the realizer writes them today; line 110 says only an exact cite is written, but approximate cites are written too."
- 2026-12-07 (`realizer-reads-rows.md` P2): "`docs/meta/realizer.md` line 146 gives the key `joinSeries:a` for an asked adverb placed first; the choice is the fill-ask `askedFirst` placement, so the key looks wrong."
- 2026-12-07 (`ageben-spec.md` P1): "`docs/meta/interpreter.md` line 87 says `body:topicMarker` is "a topic set by an `/x/` word", but the code makes it the mention marker before a span topic (`src/interpret/read.ts` 860); an `/x/` topic word rides on a `unit:linker` link with `root` and `ending` (`npm run -s reading -- 'xodozel zalen vowurol.'`)."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`docs/meta/interpreter.md` line ~250 says a channel against `contrary` keeps text order, but the `stance` × `contrary` pair row commutes. Bring the sentence in line with the row."
- 2026-12-06 (`word-rejection-ids.md` P3): "`docs/meta/grammar-tables.md` *Positions and scopes* says two kinds of row are read outside a parse tree's sites; the rows' `wordShape`s, read by the failed-word pass, are a third, and the list does not name them."

**State at the refill (2026-12-08):** the realizer page's lines have moved: the aside row is now line 150 (still "`/ɡ/` and `/w/` asides stay gaps"), the cite row line 117 (still "only an exact cite is written"), and the asked-adverb row line 153 (still `joinSeries:a`). `interpreter.md` line 87 still reads "a topic set by an `/x/` word". *Positions and scopes* is at `grammar-tables.md` line 171.

**Change:** for each item, check the claim against the code first (`src/realize/details-aside.ts` and `npm run -s realize -- view '<sentence>'` for asides and cites; `src/realize/` for where the asked-adverb choice files its key, `npm run -s realize -- view` on a sentence with an asked adverb first; `src/interpret/read.ts` near `body:topicMarker` and `npm run -s reading -- 'xodozel zalen vowurol.'`; the `stance` × `contrary` row of `interpreter.md`'s pair table and the sentence near line 250 that contradicts it; the `wordShape` read in the failed-word pass, `wordShapeHit` in `src/parse/word-shape-rows.ts`, called from `src/parse/word.ts`). Then reword the description cell or sentence to say what the code does. Where a check shows the page right and the item wrong, leave the page and say so in the report. Change no key column unless the code files that choice under another key; in that case write the key the code files.

**Files:** `docs/meta/realizer.md`, `docs/meta/interpreter.md`, `docs/meta/grammar-tables.md`.

**Definition of Done:** `grep -n 'stay gaps\|only an exact cite is written' docs/meta/realizer.md` and `grep -n 'a topic set by an \`/x/\` word' docs/meta/interpreter.md` print nothing (or the report says why a line stands); `npm run -s lint:anchors` passes; `npm run verify -- --changed` passes.
