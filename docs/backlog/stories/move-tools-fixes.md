---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Let `move-heading` move a page's last taught section in a merge, and let `move-decl` start a new file with a declaration whose doc comment spans lines.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`simplify-numbers-prefix-rule.md` P2): `npm run move-heading` refuses a move that leaves the source page with no taught H3 (`scripts/lib/move-heading.ts`, about line 61), so a page merge cannot move its last section with the tool; the conductor cut it by script and wrote its hash row with `--record-only`. Add a flag (say `--emptying`) for a merge whose next step removes the page, which still rewrites links and writes the hash rows.
- 2026-12-10 (`backlog-store-cloud.md` P2): `npm run move-decl` refuses a move into a new file with no imports when the first moved declaration has a multi-line JSDoc comment: its check seems to take that comment for the file's header (`scripts/move-decl.ts`). Moving a declaration with a one-line comment first gets round it.

**State at the refill (2026-12-11):** both hold. `moveHeadings` (`scripts/lib/move-heading.ts` line 44) throws when the source would have no taught H3 left (line 61); `scripts/move-heading.ts` documents its flags in its header (lines 4 to 12). `scripts/move-decl.ts` reads a file's header with `headerLines` (`scripts/lib/deps.ts` line 426) at line 698, and stops a header scan at a `BANNER` comment at line 77.

**The change.**

1. `scripts/lib/move-heading.ts` `moveHeadings` (line 44): add an `emptying` option that skips the check at line 61 and does everything else (moves the sections, rewrites links, writes the hash rows); `scripts/move-heading.ts`: an `--emptying` flag that sets it, documented in the header beside `--record-only` as *for a merge whose next step removes the source page*. Test in `scripts/lib/move-heading.test.ts`: without the flag the move of a page's last taught H3 is refused as now; with it, the move lands and the hash rows are written.
2. `scripts/move-decl.ts`: reproduce the refusal first, with a test in `scripts/move-decl.test.ts` that moves into a new file a declaration whose JSDoc comment spans several lines; find the check that takes that comment for the new file's header (start from line 698 and `headerLines`, `scripts/lib/deps.ts` line 426, and the header written for a new file), and make a new file's header only the banner `move-decl` writes, so the declaration's comment moves with it. The test then passes, with the comment above the declaration in the new file.

**Files:** `scripts/lib/move-heading.ts`, `scripts/move-heading.ts`, `scripts/lib/move-heading.test.ts`, `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, and `scripts/lib/deps.ts` if the fix is in `headerLines`.

## Definition of Done

- `npm test -- scripts/lib/move-heading.test.ts scripts/move-decl.test.ts scripts/lib/deps.test.ts` passes, with the new cases above.
- `npm run verify -- --changed` passes.
