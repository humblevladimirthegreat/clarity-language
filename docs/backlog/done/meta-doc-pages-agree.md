---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "meta-doc",
  "audit": "auto"
}
---
Make five meta pages agree with the code and with themselves: the backlog's tie order and turn-down sentence, a held cloud launch's unnamed *X*, a link to a page that is gone, two cheat-sheet links that have closer targets, and a hand entry of `unassigned-reserved.md` that a generated line already covers.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P4): `docs/meta/procedures/backlog.md`, *The top level*, says ties go oldest first by *the file's first commit*, while a story's `created` is its record's (`Story.created` in `scripts/lib/backlog.ts`), with git asked only when an item has none.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run backlog -- turn-down --help` says it deletes *a standing epic's story*, while `backlog.md` says *a story*; bring the two into line with the code.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `docs/meta/procedures/cloud-runs.md`, *A held launch* (line 46) says *so once X merges* and no sentence of the section says what X is; name the story.
- 2026-12-08 (`cli-lint-fixes.md` P1): the `grammar-gaps.md` row in `docs/meta/grammar-docs.md` (line 18) describes a page that no longer exists; drop the row.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): `docs/meta/procedures/cheat-sheets.md`: step 4 of *Adding a sheet* and *Fixing a failure* under *Print breaks* link the parent `#cheat-sheets`, and now have the closer targets `#rows-and-checks` and `#print-rules`.
- 2026-12-10 (`simplify-numbers-magnitude-and-spelling.md` P3): in `docs/meta/unassigned-reserved.md` under *Overlay `/x/`*, the hand entry *Digitless-exp on the end-relative marker `ruo`* repeats the generated line of row `number.reserved.discourseFromEnd`, which already covers `x#-e`; the hand entry could go.

**State at the refill (2026-12-10):** every item holds except where noted. The `grammar-gaps.md` row is gone from `grammar-docs.md`, but the same dead page is still named at line 504. `turn-down --help` (the header comment of `scripts/backlog.ts`, line 31) matches the code: `turnDown` (`scripts/backlog.ts`, about line 750) refuses a lone story and edits the epic's `## Turned down` section, which only a standing epic has.

**The change.**

1. `docs/meta/procedures/backlog.md` line 101 (*The top level*): ties go oldest first by the item's `created` time in its record, and by its file's first commit only when it has none (`ageOf`, `scripts/lib/backlog.ts` line 483), then by name.
2. `docs/meta/procedures/backlog.md` line 154 (*Turning down*): *deletes a story that has not started* becomes *deletes a standing epic's story that has not started*, as the help and the command table (line 185) say; the code refuses a lone story, and an epic with no `## Turned down` section.
3. `docs/meta/procedures/cloud-runs.md` line 49 (*A held launch*): replace *X* with the story the launch waits for, one named in its `by`, so the sentence reads *so once a story in its `by` merges, …*.
4. `docs/meta/grammar-docs.md` line 504: drop the parenthesis *(especially when closing a grammar gap, `grammar-gaps.md`)*, which names a page that no longer exists.
5. `docs/meta/procedures/cheat-sheets.md`: line 44 (step 4 of *Adding a sheet*, *opting an owning table in*) links `#rows-and-checks`; line 64 (*Fixing a failure*, *the print rules*) links `#print-rules`.
6. `docs/meta/unassigned-reserved.md` line 82 (under *Overlay `/x/`*, outside the generated blocks): delete the hand entry *Digitless-exp on the end-relative marker `ruo`*, after checking that the generated `numbers` block (lines 38 to 55) still holds the line of row `number.reserved.discourseFromEnd`.

**Files:** `docs/meta/procedures/backlog.md`, `docs/meta/procedures/cloud-runs.md`, `docs/meta/grammar-docs.md`, `docs/meta/procedures/cheat-sheets.md`, `docs/meta/unassigned-reserved.md`.

## Definition of Done

- `grep -n "first commit\|once X\|grammar-gaps\|Digitless-exp on the end-relative" docs/meta/procedures/backlog.md docs/meta/procedures/cloud-runs.md docs/meta/grammar-docs.md docs/meta/unassigned-reserved.md` prints only the *first commit* fallback clause of step 1
- `grep -n "](#cheat-sheets)" docs/meta/procedures/cheat-sheets.md` prints neither line 44 nor line 64
- `npm run -s lint:meta-docs -- docs/meta/procedures/backlog.md docs/meta/procedures/cloud-runs.md docs/meta/grammar-docs.md docs/meta/procedures/cheat-sheets.md docs/meta/unassigned-reserved.md` passes
- `npm run verify -- --changed` passes
