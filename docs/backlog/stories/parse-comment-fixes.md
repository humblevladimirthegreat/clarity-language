---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make stale or misplaced comments in `src/parse/`, `src/lint/` and `src/mind-map/` agree with the code, and give the citation answer the same `askIndex` as the sameRole answer.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`realizer-tidy-order.md` P1): the comments on `topicLink` (`src/interpret/read.ts`, about line 568) and at `src/parse/grammar/clause-rules.ts` (about line 222) cite `glelel x[udozo]`, which no longer parses; cite `glegol x[odoze] zalen gamezem.` (as `interpreter.md` now does).
- 2026-12-09 (`mind-map-gloss-fixes.md` P1): the header comment of `src/parse/morph-gloss.ts` lists `yol` (an `-l` act word) in the row it notes as `-m` act words; give `yol` its own row or reword the row note.
- 2026-12-09 (`meta-docs-notes.md` P1): the header table of `src/parse/morph-gloss.ts` (lines 1-29) looks stale: its `zeman` / `zehan` / `zohan` rows do not match `glosses.md`'s `zuwen` / `zawan` / `zayan`.
- 2026-12-10 (`code-doc-comments.md` P1): in `src/parse/resolve.ts` (about line 1266) the citation answer sets `askIndex: i - 1`, an utterance index, while the sameRole answer uses `asks.indexOf(ask)`; they agree only while each utterance has one ask record.
- 2026-12-10 (`code-doc-comments.md` P1): in `src/parse/morph-gloss-tables.ts` `MorphGlossContext`, the doc of `fraction` is a trailing comment on the `scale?: boolean;` line; move it to its own line above `fraction`. `pointerFront` there has the same body as `roleFront`.
- 2026-12-10 (`code-doc-comments.md` P1): misplaced comments on private declarations: `src/parse/classify.ts` (about 248) the doc above `hookCompoundLexiconRoots` describes `lexiconContentRoots`; `src/parse/resolve.ts` (about 62) an orphaned doc block ("What a tag names: …") is stacked above `TagBinding`'s; `src/lint/template-trace.ts` the file's description block also documents the private `SLOT_RE` after it.
- 2026-12-10 (`code-doc-comments.md` P1): `src/mind-map/types.ts` field notes are trailing `//` comments, which the outline does not read; make them `/** */` lines above each field.

**State at the refill (2026-12-11):** all hold. `src/interpret/read.ts` `topicLink` (line 601) already cites `glegol`, so only the clause-rules comments are left of the first item. `node scripts/parse.mjs` on `glelel x[udozo].` fails (*a sentence linker or topic word comes only at the start of a sentence*), and `glegol x[odoze] zalen gamezem.` parses. It glosses `zuwen`, `zawan` and `zayan` as `z-speaker`, `z-listener` and `z-interlocutors`. `zeman` and `zohan` are not lexicon words, and `zehan` reads as the name *Ehan*.

**The change.** Every step but 6 changes comments only. Step 6 changes no output today.

1. `src/parse/grammar/clause-rules.ts` lines 226 and 229: replace `glelel x[udozo] …` and `glelel x[udozo].` with `glegol x[odoze] zalen gamezem.`, the example `docs/meta/interpreter.md` uses. Keep each comment's anchor.
2. `src/parse/morph-gloss.ts`, the header table (lines 6-27). Line 11 lists `yol` among the `-m` act words. Move `yol` / `y-command` to a row of its own with the note `-l` act word, and leave `yom` / `yam` / `yem` / `yum` on the `-m` row. On line 26, replace `zeman` / `zehan` / `zohan` with `zuwen` / `zawan` / `zayan`: the parser glosses these, and `glosses.md` lists them.
3. `src/parse/morph-gloss-tables.ts`, `MorphGlossContext` (line 341). The doc of `fraction` trails the `scale?: boolean;` line (357). Move it to its own line above `fraction?: boolean;` (358). `pointerFront` (line 306) has the same body as `roleFront` (line 301), so make its body `return roleFront(reach, part);` and keep its export and doc. Its importers stay as they are.
4. Misplaced private docs:
   - `src/parse/classify.ts` lines 244-251: the doc above `hookCompoundLexiconRoots` describes the inventories, which is `lexiconContentRoots`' subject (line 265). Rewrite it to say what the function returns: a hook compound's left root when `known` is given, and `undefined` with no `known` or no hook compound.
   - `src/parse/resolve.ts` line 70: an orphaned doc block (*What a tag names: …*) sits above `TagBinding`'s own (line 71). `TagBinding` is `{ word, key, pseudonym }`, so merge the two into one doc that names each field, and drop the stale *whether the phrase is a name (-n)* clause unless a field holds it.
   - `src/lint/template-trace.ts` lines 10-20: the description block, *Slots:* list included, sits directly above the private `SLOT_RE` (line 22). Fold it into the file's header block (lines 1-4), and give `SLOT_RE` a one-line doc of its own.
5. `src/mind-map/types.ts`: turn each trailing `//` field note (14 of them, lines 9-40 among them) into a `/** … */` line above its field, with the same words.
6. `src/parse/resolve.ts` line 1292: the citation answer sets `askIndex: i - 1`, an utterance index. The ask record it matched is `ask`, found at line 1281, so set `askIndex: asks.indexOf(ask)`, as the sameRole answer does (line 1308). Then both answers index `asks` and agree even when an utterance has more than one ask record. Check each reader of `askIndex` (`grep -rn askIndex src`) reads it as an index into `asks`.

**Files:** `src/parse/grammar/clause-rules.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/classify.ts`, `src/parse/resolve.ts`, `src/lint/template-trace.ts`, `src/mind-map/types.ts`.

## Definition of Done

- `npm test -- src/parse/resolve.test.ts src/parse/morph-gloss.test.ts` passes.
- `grep -c 'udozo' src/parse/grammar/clause-rules.ts` prints `0`.
- `grep -cE 'zeman|zohan' src/parse/morph-gloss.ts` prints `0`.
- `grep -c ' // ' src/mind-map/types.ts` prints `0`.
- `npm run -s engine-diff -- --diff` shows no change in output.
- `npm run verify -- --changed` passes.
