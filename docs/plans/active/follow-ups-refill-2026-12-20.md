# follow-ups-refill-2026-12-20

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight)
**Landable cut:** none (no cluster's commits are on the branch yet)

A full refill of `follow-ups.md` (`follow-ups.md#refill`): 62 items under `## Items` of `docs/backlog/follow-ups.md`. Docs-only: every file it writes is Markdown under `docs/plans/` or `docs/backlog/`.

## Work map

Items are numbered as `follow-ups-prune` numbers them: item n is the nth bullet under `## Items` (item 1 at line 10, item n at line n+10 for n of 2 or more, on the file as of the run branch's start).

- D1 (each area's `W<n>.md` holds its sections, ideas written): C1 (areas 1, 3, 5), C2 and C3 (area 2), C4 (area 4); open.
- D2 (`S.md` quotes every grouped item, stories written, ideas listed root-cause first): C5; open.
- D3 (the cluster `follow-ups-prune --clusters` listed is judged under *Clusters*): C3 (`src/agent/permissions/check.ts`, items 5, 6, 13); open.
- D4 (at most 6 stories, each 5 items or more or urgent, size at most 2, no shared file under **Files:**): C5; open.
- D5 (no `auto` story holds a `review` group; runner groups `review`): C5; open.
- D6 (no item quoted by two stories): C5; open.
- D7 (`## Items` cleared of *Written*, *Dropped* and *Ideas*, keeps *Left*): C6; open.
- D8 (each story `priority: null`, an allowed `audit`, items quoted, a Definition of Done of proof commands): C5; open.
- D9 (`npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit): C6; open.

- C1 (D1): landable.
- C2 (D1): landable.
- C3 (D1, D3): landable.
- C4 (D1): landable.
- C5 (D2, D4, D5, D6, D8): landable.
- C6 (D7, D9): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, leaf `W135`: areas 1, 3 and 5 (D1).** Writes `docs/plans/run-state/follow-ups-refill-2026-12-20/W1.md`, `W3.md`, `W5.md`, and any idea under `docs/backlog/ideas/` or `docs/backlog/ideas/root-cause/`. Items: area 1: 11, 14, 15; area 3: 7, 32, 34, 36, 44; area 5: 18, 20, 49 (11 items).
2. **C2, leaf `W2a`: area 2, the parser, glosses, realizer, forms and grammar rows (D1).** Writes `W2.md` and ideas. Items 10, 12, 19, 21, 26, 28, 29, 30, 31, 33, 39, 41, 48, 53, 54, 62 (16 items; item 54 marked *repeat of item 53* by `--stale`).
3. **C3, leaf `W2b`: area 2, the interpreter, solver, agent permissions, structural search and highlighting (D1, D3).** Writes `W2b.md` in the shape of a `W` file, and ideas; the owner merges it into `W2.md` after both leaves land and deletes `W2b.md`. Items 5, 6, 9, 13, 16, 17, 25, 27, 50, 51, 55, 58, 60, 61 (14 items); the cluster `src/agent/permissions/check.ts` (items 5, 6, 13).
4. **C4, leaf `W4`: area 4 (D1).** Writes `W4.md` and ideas. Items 1, 2, 3, 4, 8, 22, 23, 24, 35, 37, 38, 40, 42, 43, 45, 46, 47, 52, 56, 57, 59 (21 items; item 57 marked *repeat of item 56*).
5. **C5, the synthesizer (one `worker` leaf `S`; D2, D4, D5, D6, D8).** Reads `W1.md` to `W5.md`, writes the stories with `npm run backlog -- new` under `docs/backlog/stories/` and `S.md`.
6. **C6, the clean-up (owner; D7, D9).** Edits `docs/backlog/follow-ups.md` `## Items`.

## Open files

None.

## Facts

- `follow-ups-prune --stale`: item 54 (2026-12-19, `forms-words-spelled-once`, phase 2) repeats item 53; item 57 (2026-12-20, `design-search-audit`, phase 1) repeats item 56.
- `follow-ups-prune --clusters`: `src/agent/permissions/check.ts`, items 5, 6, 13; shared: none.
- **Standing:** `stories 6`.
- Commits: `follow-ups-refill-2026-12-20 C<n>: W<area>: check N items, M groups` for a checker, `… C5: S: write N stories`, `… C6: Y: clear N items`.

## Decisions settled

1. **The area of an item whose first named file is a bare grammar-page name.** Class: Autonomous (following the epic's rule). The area rule takes *the first file path* an item names. A bare page name cited only as where an example sentence sits (`say-amounts.md:353` in item 27, `more-hinges.md` in item 31) is not the path the item is about; the first path with a folder decides, and a bare name counts only when the item names no such path (items 11, 14, 15 go to area 1 by their grammar page). Item 59's `tmp/state/…` path is output, so its first tracked path, `scripts/lib/design-search/exceptions.ts`, decides (area 4). Items 42 and 43 name `scripts/backlog.ts` and `scripts/runner-ui/controls.ts`, which area 3's file list does not hold, so they are area 4.
