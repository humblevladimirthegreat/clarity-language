---
{
  "epic": "follow-ups.md",
  "after": [
    "rulings-knowing-frames",
    "rulings-close-tables-refactor",
    "rulings-pages-and-data"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language"
  ],
  "kind": "grammar",
  "audit": "review"
}
---
Fixes a link and a bolding on two grammar pages, rejects the number forms two pages already rule out (a second percent group, an exponent on the label below zero), and splits the two cheat sheets whose print check fails on `main`. It runs at `xhigh` because the number rows are grammar row changes with their parser, page and `unassigned-reserved.md` edits.

Parts, in order: 1, Grammar page fixes (links and bolding); 2, Number rows (percent groups and the label below zero); 3, Cheat-sheet print breaks.

## Part 1: Grammar page fixes (links and bolding)

**Items:**

- 2026-12-15 (`rulings-user-decisions`, session build): `docs/grammar/beginner/here-there.md` line 195 links *stand-in* (`darl`, the stand-in that holds the object's place) to `dependents.md#which-noun`, a section about *who / that / which*; the stand-in is taught at `dependents.md#dependent-clauses`, so retarget the link there.
- 2026-12-16 (`rulings-stand-ins`, phase 3): the Fix it 1 answer of `dependents.md#beginner-fix-it` bolds `blarl` twice (*A hinge's stand-in is … and with …*); `doc-style.md` bolds a form only where the page introduces it. The row `standInHost` (`src/grammar/dependents/stand-ins.ts`) quotes the sentence, so the fix changes the cite with it and confirms the stamp.

**State at the refill:** both hold. `docs/grammar/beginner/here-there.md` line 195 still links *stand-in* to `dependents.md#which-noun` (line 41 of `docs/grammar/beginner/dependents.md`, *Which person or thing*), while the stand-in is taught under `### Dependent clauses {#dependent-clauses}` (line 60; `darl` and *stand-in* at line 138). `dependents.md` line 643 (`#beginner-fix-it`, Fix it 1's answer) still reads *A hinge's stand-in is **`blarl`**, never plain `barl`, and with **`blarl`**, `zagayul` becomes …*, and the row `standInHost` (`src/grammar/dependents/stand-ins.ts` line 144) quotes that sentence word for word in its third cite (line 155).

**The change.**

1. `docs/grammar/beginner/here-there.md` line 195: change the link target `dependents.md#which-noun` to `dependents.md#dependent-clauses`; the link text *stand-in* stays.
2. `docs/grammar/beginner/dependents.md` line 643: unbold both `blarl` (*A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes …*). The page introduces `blarl` in `#hinges` (line 289, *the stand-in **`blarl`***), so by `doc-style.md` neither repeat in the answer is bold; the bold on `thezem` earlier in the answer is not this item's.
3. `src/grammar/dependents/stand-ins.ts` line 155, row `standInHost`: change the cite's `quote` to the new sentence exactly as step 2 leaves it.
4. Run `npm run grammar-rows -- --render` and, for each block it names as changed, `npm run grammar-rows -- --confirm dependents.md#beginner-fix-it` (or the section id the render names); a cite quote is words only (`WORDS_ONLY`), so the rows hash should not move, and the confirm records the prose look. Item 8 needs no confirm: `here-there.md`'s sentence is no row's quote.

**Files:** `docs/grammar/beginner/here-there.md`, `docs/grammar/beginner/dependents.md`, `src/grammar/dependents/stand-ins.ts`.

## Part 2: Number rows (percent groups and the label below zero)

**Items:**

- 2026-12-16 (`rulings-numbers`, phase 2): `measures-and-percent.md#percent-and-percentage-points` says *the word has at most one `yo` or `yu` group*, and the parser accepts two (`g+2%,3%` gives two groups with `percent`); the sentence has no absolute the prose check reads, so no verdict names the difference. Rule 1 of `grammar-tables.md#settling` would reject it with a row beside `number.percentMarker` in `src/grammar/numbers/measures.ts`.
- 2026-12-16 (`rulings-numbers-special-values`, phase 2): a label below zero still parses with an exponent the page gives it none of. `special-values.md#special-values` says *The label below zero, `rue`, takes neither an exponent nor a letter* (D-61), and `number.reserved.negativeLabelSpecial` (`src/grammar/numbers/special-values.ts`) rejects only a body with no digit group (`xruewal`): a mantissa of 2 or more before an exponent (`g_-3e`, `g_-5e3`) is accepted, and so is a numeric prefix with a digitless exponent (`zruewaxobewom`), `src/grammar/numeric-prefixes.ts` having no twin row. Rule 1 of `grammar-tables.md#settling` rejects them: widen the row's slot and give the prefix its twin.

**State at the refill:** both hold (one batched `parse.mjs --rejections` call). `zogozelx g+2%,300% vehohel.` parses as `g-2yo,300yo`, and so do `g+2%,003%` and `g+2%*,300%` (`g-2yu,300yo`); `g+2%,3%` is refused, but only under `thousandsGroup`, for its short second group. `g+2,300%` (one percent group, two digit groups) parses and must keep parsing. The sentence is at `docs/grammar/intermediate/measures-and-percent.md` line 205 (*The word has at most one `yo` or `yu` group, …*); the agent summary on line 149 says the same. The row `number.percentMarker` is at `src/grammar/numbers/measures.ts` line 58, with `number.percentExponent` after it (line 81). No `NumberBody` field counts percent groups: `percent` and `percentPoints` (`src/grammar/types.ts` lines 291–294) say only that one group has one, and `bodyMatches` (`src/parse/number-body.ts` line 128) tests them at lines 146–147.
For item 59: `zazozon g_-3e vayebel.` (`g-negative-label-3.short`), `zazozon g_-5e3 vayebel.` (`g-negative-label-5e3`) and `zruewaxobewom vayebel.` (`z-_--e-x-draft`) all parse; `xruewal zazozon vayebel.` is refused under `specialValueMarker`. The row `number.reserved.negativeLabelSpecial` is at `src/grammar/numbers/special-values.ts` line 126, slot `{ body: { markers: ["rue"], special: true } }` (line 130), and its comment (lines 124–125) still says a hyperbole with digits *still parses*. The page sentence is in the paragraph at `docs/grammar/advanced/special-values.md` line 88. `src/grammar/numeric-prefixes.ts` has the `ruo` twin, `numeric.reserved.rankFromEndSpecial` (line 840, slot `{ markers: ["ruo"], tails: ["wa", "wu"] }`), and none for `rue`.

**The change.**

1. Item 37, a body field: add `percentGroups?: { min?: number; max?: number }` to `NumberBody` in `src/grammar/types.ts` (after `percentPoints`, line 294), the number of digit groups with `yo` or `yu`, read as `groupCount` is; add it to `BODY_FIELDS` (`src/parse/number-body.ts` line 9) and test it in `bodyMatches` beside line 144 (`stem.groups.filter((group) => group.percent).length`). The existing fields cannot state the rule: `groups: true, percent: true` would also refuse `g+2,300%`. Render the field where `src/grammar/render.ts` renders `percentPoints` (`grep -n percentPoints src/grammar/render.ts`).
2. Item 37, the row: in `src/grammar/numbers/measures.ts` add a row after `number.percentMarker` (line 58), id `number.percentGroups`, `shape: "word"`, `rejection: "percentGroups"`, `slotsList: "rejected"`, slot `{ body: { percentGroups: { min: 2 } } }`, `status: "allowed"`, a message such as *a number word has at most one `yo` or `yu` group (`g+2,300%`)*, cite `measures-and-percent.md#percent-and-percentage-points` quoting *The word has at most one `yo` or `yu` group*, accept `zogozelx g+2,300% vehohel.` and `zogozelx g+25% vehohel.`, reject `zogozelx g+2%,300% vehohel.`, `zogozelx g+2%*,300% vehohel.` and `zogozelx g+2%,003% vehohel.`. A new id, not `percentMarker` (settling rule 4): that message speaks of the marker and would mislead here. Then `npm run grammar-sets -- --write` regenerates `src/grammar/ids.generated.ts`.
3. Item 59, the row: in `src/grammar/numbers/special-values.ts` line 130, widen `negativeLabelSpecial`'s slots to `[{ body: { markers: ["rue"], special: true } }, { body: { markers: ["rue"], tails: ["wa", "wu"] } }, { body: { markers: ["rue"], exponent: {} } }]` (a digitless tail after digits, and an exponent with digits), add `zazozon g_-3e vayebel.` and `zazozon g_-5e3 vayebel.` to `reject`, keep `zazozon debebul g_-1 vozedal.` among `accept`, and rewrite the comment at lines 124–125, which says `_-3e` still parses. Check with `grammar-rows --check` that the second and third slots meet the two forms (`bodyTail`, line 60, and `bodyExponents`, line 88, of `number-body.ts` say which).
4. Item 59, the twin: in `src/grammar/numeric-prefixes.ts` after `numeric.reserved.rankFromEndSpecial` (line 840), add `numeric.reserved.negativeLabelSpecial` on its model: `rejection: "specialValueMarker"`, `slotsList: "rejected"`, slots `{ body: { markers: ["rue"], tails: ["wa", "wu"] } }` and `{ body: { markers: ["rue"], exponent: {} } }`, `status: "closed"`, `decision: "D-61"`, the same cite as the row in step 3, reject `zruewaxobewom vayebel.`, accept `zruebaxezuyol vayebel.` (a `rue` prefix with digits alone; it parses today). Its reservation goes in the § Numeric prefixes list of `docs/meta/unassigned-reserved.md` if the row family's tests ask for one.
5. `npm run grammar-rows -- --render --write`, then `npm run grammar-rows -- --confirm measures-and-percent.md#percent-and-percentage-points` and `npm run grammar-rows -- --confirm special-values.md#special-values`: the prose is unchanged, the rows changed. Save an `engine-diff` record before step 1 and compare after: only the forms named above may change.

**Files:** `src/grammar/types.ts`, `src/parse/number-body.ts`, `src/grammar/render.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/ids.generated.ts` (generated), `docs/grammar/intermediate/measures-and-percent.md` and `docs/grammar/advanced/special-values.md` (generated row blocks and stamps), perhaps `docs/meta/unassigned-reserved.md`.

## Part 3: Cheat-sheet print breaks

**Items:**

- 2026-12-15 (`rulings-user-decisions`, session build): `npm run lint:cheat-sheet-print -- --only linking-clauses` fails on `main`: `docs/grammar/cheat-sheets/linking-clauses.md` prints on 10 PDF pages for 7 intended, its slices 1 (983px), 5 locative (1189px) and 7 roots (1092px) each taller than the page; rearrange them by the print rules (`docs/meta/procedures/cheat-sheets.md#print-rules`).
- 2026-12-15 (`rulings-roles-intention`, phase 1): `npm run lint:cheat-sheet-print -- to-english` fails: the `g-words-2` overlays table (`docs/grammar/cheat-sheets/to-english.md`, the `pos=g skip=22` block) is taller than one page (page 3, 1050px, 0px left), which pushes every later slice onto a later PDF page; split it per the print rules.

**State at the refill:** both still fail (`npm run lint:cheat-sheet-print -- --only <sheet>`, run today). `docs/grammar/cheat-sheets/linking-clauses.md` has `<PageBreak />` at lines 59, 104, 138, 186, 242 and 288; slice 1 (lines 14–58, `#linking-clauses-cheat-sheet`) ends on PDF page 2, slice 5 (`#locative`, lines 187–241) on page 7, slice 7 (`#roots` and `#dont-mix-up`, from line 289) on page 10, and every later slice is pushed one page on. `docs/grammar/cheat-sheets/to-english.md` line 103 holds `<!-- generated: overlays pos=g skip=22 -->` under `## /ɡ/ words {#g-words-2}` (line 101), the only overlays block of more than 22 rows with no `take`; the lint reports `table-too-tall` on «g-words-2» (pages 4 to 5) and slices 7 to 12 one or more pages late. The `/h/`, `/th/` and `/w/` blocks are already split in threes (`take=22`, `skip=22 take=22`, `skip=44`, lines 142–388).

**The change.**

1. `to-english.md` line 103: make the block `overlays pos=g skip=22 take=22`, and after its `<!-- /generated -->` add `<PageBreak />`, a heading `## /ɡ/ words {#g-words-3}` in the shape of `#h-words-3` and a block `<!-- generated: overlays pos=g skip=44 -->` `<!-- /generated -->`, as the `/h/` words do. Then `npm run cheat-sheet-blocks -- --write` fills both blocks. One way for all four letters keeps the sheet's slices alike.
2. `linking-clauses.md`: rearrange by `cheat-sheets.md#print-rules` (move a `<PageBreak />` before a heading, pack a short block into leftover space, or split a too-tall table with a marker between): save `npm run lint:cheat-sheet-print -- --only linking-clauses --report --json` to a file under `tmp/scratch/` and read the slice heights from it, then, for example, move the `<PageBreak />` at line 59 up before `### Pointing back` (line 47) so slice 1 fits, if slice 2 has the room, split slice 5 between `### Where, around, between` and `### Of` (a marker before line 227), and split slice 7 before `## Don't mix up` (line 319). Never shrink type or add a CSS break. Rerun the lint after each move.

**Files:** `docs/grammar/cheat-sheets/to-english.md`, `docs/grammar/cheat-sheets/linking-clauses.md`.

## Definition of Done

- Part 1: `grep -n 'stand-in\](dependents.md#dependent-clauses)' docs/grammar/beginner/here-there.md`
- Part 1: `npm run -s grammar-rows -- --prose docs/grammar/beginner/dependents.md docs/grammar/beginner/here-there.md`
- Part 1: `npm run -s lint:ageben -- docs/grammar/beginner/dependents.md docs/grammar/beginner/here-there.md`
- Part 1: `npm run grammar-rows -- --check`
- Part 2: `node scripts/parse.mjs --rejections "zogozelx g+2%,300% vehohel." "zogozelx g+2,300% vehohel." "zazozon g_-3e vayebel." "zazozon g_-5e3 vayebel." "zruewaxobewom vayebel." "zazozon debebul g_-1 vozedal."` (the first refused under `percentGroups`, the third to fifth under `specialValueMarker`, the second and sixth parse)
- Part 2: `npm run grammar-rows -- --check`
- Part 2: `npm test -- src/parse/enforce-rows.test.ts`
- Part 2: `npm run engine-diff -- --diff`
- Part 3: `npm run lint:cheat-sheet-print -- --only linking-clauses`
- Part 3: `npm run lint:cheat-sheet-print -- --only to-english`
- Part 3: `npm run cheat-sheet-blocks`
- `npm run verify -- --changed`
