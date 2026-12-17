---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language"
  ],
  "kind": "grammar",
  "audit": "review"
}
---
Splits the two cheat sheets whose print check fails on `main`; it stands alone because the failing check is urgent (`backlog.md#follow-ups`): any change to either sheet cannot show the clean print check `cheat-sheets.md#print-breaks` asks for.

**Items:**

- 2026-12-15 (`rulings-user-decisions`, session build): `npm run lint:cheat-sheet-print -- --only linking-clauses` fails on `main`: `docs/grammar/cheat-sheets/linking-clauses.md` prints on 10 PDF pages for 7 intended, its slices 1 (983px), 5 locative (1189px) and 7 roots (1092px) each taller than the page; rearrange them by the print rules (`docs/meta/procedures/cheat-sheets.md#print-rules`).
- 2026-12-15 (`rulings-roles-intention`, phase 1): `npm run lint:cheat-sheet-print -- to-english` fails: the `g-words-2` overlays table (`docs/grammar/cheat-sheets/to-english.md`, the `pos=g skip=22` block) is taller than one page (page 3, 1050px, 0px left), which pushes every later slice onto a later PDF page; split it per the print rules.

**State at the refill:** both still fail (`npm run lint:cheat-sheet-print -- --only <sheet>`, run today). `docs/grammar/cheat-sheets/linking-clauses.md` has `<PageBreak />` at lines 59, 104, 138, 186, 242 and 288; slice 1 (lines 14–58, `#linking-clauses-cheat-sheet`) ends on PDF page 2, slice 5 (`#locative`, lines 187–241) on page 7, slice 7 (`#roots` and `#dont-mix-up`, from line 289) on page 10, and every later slice is pushed one page on. `docs/grammar/cheat-sheets/to-english.md` line 103 holds `<!-- generated: overlays pos=g skip=22 -->` under `## /ɡ/ words {#g-words-2}` (line 101), the only overlays block of more than 22 rows with no `take`; the lint reports `table-too-tall` on «g-words-2» (pages 4 to 5) and slices 7 to 12 one or more pages late. The `/h/`, `/th/` and `/w/` blocks are already split in threes (`take=22`, `skip=22 take=22`, `skip=44`, lines 142–388).

**The change.**

1. `to-english.md` line 103: make the block `overlays pos=g skip=22 take=22`, and after its `<!-- /generated -->` add `<PageBreak />`, a heading `## /ɡ/ words {#g-words-3}` in the shape of `#h-words-3` and a block `<!-- generated: overlays pos=g skip=44 -->` `<!-- /generated -->`, as the `/h/` words do. Then `npm run cheat-sheet-blocks -- --write` fills both blocks. One way for all four letters keeps the sheet's slices alike.
2. `linking-clauses.md`: rearrange by `cheat-sheets.md#print-rules` (move a `<PageBreak />` before a heading, pack a short block into leftover space, or split a too-tall table with a marker between): save `npm run lint:cheat-sheet-print -- --only linking-clauses --report --json` to a file under `tmp/scratch/` and read the slice heights from it, then, for example, move the `<PageBreak />` at line 59 up before `### Pointing back` (line 47) so slice 1 fits, if slice 2 has the room, split slice 5 between `### Where, around, between` and `### Of` (a marker before line 227), and split slice 7 before `## Don't mix up` (line 319). Never shrink type or add a CSS break. Rerun the lint after each move.

**Files:** `docs/grammar/cheat-sheets/to-english.md`, `docs/grammar/cheat-sheets/linking-clauses.md`.

## Definition of Done

- `npm run lint:cheat-sheet-print -- --only linking-clauses`
- `npm run lint:cheat-sheet-print -- --only to-english`
- `npm run cheat-sheet-blocks`
- `npm run verify -- --changed`
