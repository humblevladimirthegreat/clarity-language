# follow-ups-refill-2026-12-17

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight)
**Landable cut:** none (no cluster's commits are on the branch yet)

The story's work is `follow-ups.md#refill`, its Definition of Done the epic's `### Definition of Done` under `## Refill`. `## Items` of `docs/backlog/follow-ups.md` holds 144 items (the runner's `follow-ups-prune --write` ran before this phase). `follow-ups-prune --stale` listed none. `--clusters` listed 8 source files; each cluster's items go to the checker of the cluster file's area.

## Work map

- D1 (each area's `W<n>.md`, its ideas): C1, C2, C3, C4, C5; open.
- D2 (`S.md`, stories written): C6; open.
- D3 (clusters judged, root-cause ideas): C2, C4; open.
- D4 (at most 6 stories, 5 items each or urgent, size at most 2, no shared file): C6; open.
- D5 (no `review` group in an `auto` story, runner groups `review`): C6; open.
- D6 (no item quoted twice): C6; open.
- D7 (`## Items` cleared of taken items, keeps *Left*): C7; open.
- D8 (`priority: null`, audit labels, items quoted, proof-command Done): C6; open.
- D9 (`npm test -- scripts/backlog.test.ts`, `verify --changed` after the last edit): C7; open.

- C1 (D1): landable.
- C2 (D1, D3): landable.
- C3 (D1): landable.
- C4 (D1, D3): landable.
- C5 (D1): landable.
- C6 (D2, D4, D5, D6, D8): landable.
- C7 (D7, D9): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Item numbers below are the order of `## Items` bullets; lines are `docs/backlog/follow-ups.md` lines at the fork. The area split follows `follow-ups.md#refill` (*The areas*), with a cluster's items moved to its file's area.

1. **C1 (D1), area 1 (grammar pages and data), 29 items**, lines 14, 15, 35, 36, 37, 38, 52, 54, 57, 64, 70, 71, 73, 74, 81, 87, 89, 94, 105, 111, 112, 125, 126, 129, 131, 132, 133, 183, 184. Writes `docs/plans/run-state/follow-ups-refill-2026-12-17/W1.md` and any idea files under `docs/backlog/ideas/`. Leaf.
2. **C2 (D1, D3), area 2 (the language engine), 73 items**, in three leaves that write partial files, merged by the owner into `W2.md`:
   - W2a, interpreter and solver: lines 20, 21, 25, 41, 44, 45, 46, 47, 48, 49, 60, 61, 62, 63, 69, 76, 80, 82, 92, 93, 100, 104, 106, 107, 113, 114, 119, 137, 138; clusters `src/interpret/solve-questions.ts` (lines 44, 47, 48, 62, 63), `src/interpret/equal.ts` (92, 119, 137), `src/interpret/read-terms.ts` (69, 76, 80).
   - W2b, realizer, parser, forms, game: the rest of the area outside `src/grammar/` and `src/page-contracts.ts`; clusters `src/parse/sentence-build.ts` (23, 27, 136), `src/realize/claim.ts` (33; also 34 in area 4 and 137 in W2a).
   - W2c, grammar rows (`src/grammar/`) and `src/page-contracts.ts`.
   Files: `docs/plans/run-state/follow-ups-refill-2026-12-17/W2.md`, idea files.
3. **C3 (D1), area 3 (the runner), 2 items**, lines 135, 182 (182 tagged urgent). `W3.md`. Leaf, with C5.
4. **C4 (D1, D3), area 4 (tooling), 26 items**, lines 13, 16, 22, 30, 34, 39, 43, 50, 51, 58, 72, 99, 102, 108, 109, 122, 123, 124, 127, 141-146, 147-151, 153-158, 159-164, 171, 177-181, 185; clusters `scripts/lib/changed-scope.ts` (34, 39, 99), `scripts/lib/build-jobs.ts` (39, 99, 171), `scripts/hooks/procedure-at-edit.mjs` (50, 124, 159). `W4.md`, idea files. Leaf.
5. **C5 (D1), area 5 (notes and the rest), 14 items**, lines 12, 19, 26, 79, 96, 98, 110, 120, 139, 140, 152, 165-170, 172-176, 186. `W5.md`, idea files. Leaf, with C3.
6. **C6 (D2, D4, D5, D6, D8), synthesizer**: reads `W1.md` to `W5.md`, writes at most 6 stories (`docs/backlog/stories/<new-id>.md`, by `npm run backlog -- new`) and `S.md`. One leaf.
7. **C7 (D7, D9), clean-up**: `docs/backlog/follow-ups.md`, the owner's.

## Open files

None.

## Facts

- `follow-ups-prune --clusters` numbers only the dated items, so its *item n* is the n-th dated bullet; the two undated bullets (lines 17, 18) are not numbered there.
- **Standing:** `stories 6` caps the refill.
- The story is docs-only (Markdown under `docs/backlog/` and `docs/plans/`): no baseline; its checks are `npm run verify -- --changed` and `npm test -- scripts/backlog.test.ts`.

## Decisions settled

None.
