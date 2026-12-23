# Handoff: engine-follow-ups-2026-12-23

**Status:** IN PROGRESS, 2026-12-23; phase 1 at preflight
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (Part 1 tests): C1, open
- D2 (Part 1 tests, workarounds gone): C1, open
- D3 (Part 1 `engine-diff`): C1, open
- D4 (Part 1 `round-trip`): C1, open
- D5 (Part 2 new cases): C2, open
- D6 (Part 2 tests with no edit): C2, open
- D7 (Part 2 `realize -- view`): C2, open
- D8 (Part 2 probe): C2, open
- D9 (Part 2 `engine-diff`): C2, open
- D10 (Part 2 `round-trip`): C2, open
- D11 (Part 3 test): C3, open
- D12 (Part 3 `realize -- view`): C3, open
- D13 (Part 3 `engine-diff`): C3, open
- D14 (Part 3 `round-trip`): C3, open
- D15 (Part 4): C4, open
- D16 (Part 5 `engine.test.ts`): C5, open
- D17 (Part 5 tests with no edit): C5, open
- D18 (`verify`): every cluster, open

- C1 (D1, D2, D3, D4): landable
- C2 (D5, D6, D7, D8, D9, D10): landable
- C3 (D11, D12, D13, D14): landable
- C4 (D15): landable
- C5 (D16, D17, D18): landable

No page changes: `predication.md#property-is-adj`, `social-ties.md#genitive`, `list-structure.md#a-word-for-the-whole-list` and `very-and-slightly.md#grading-a-quality` already teach the rules. Sizes by `outline --cluster`: C1 30k, C2 54k, C3 to C5 49k, so two phases or fewer, as the story's `size` 2 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4): `src/parse/sentence-build.ts`, `src/generic-ui/narrow.ts`, `src/game/live.ts`, `src/game/host.ts`, `src/parse/parse.test.ts`, `src/interpret/read-audit.test.ts`
2. C2 (D5, D6, D7, D8, D9, D10): `src/parse/gloss-structure.ts`, `src/parse/morph-gloss.test.ts`, `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`, `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/realize/terms-list.test.ts`, `src/realize/terms.ts`, `src/realize/frames-occasion.ts`, `src/realize/frames-occasion.test.ts`, `src/realize/variants-genitive.test.ts`, `src/realize/replies.test.ts`
3. C3 (D11, D12, D13, D14): `src/interpret/read.ts`, `src/realize/grounds-offset.ts`, `src/realize/grounds-offset.test.ts`
4. C4 (D15): `src/interpret/labels.test.ts`
5. C5 (D16, D17, D18): `src/game/host.ts`, `src/game/scene.ts`, `src/game/engine.ts`, `src/game/engine.test.ts`

## Open files

None.

## Facts

- The story settles every reading it needs and leaves no decision open. `genitive-after-shared-adjective.md` holds the one form it does not touch.

## Decisions settled

None.
