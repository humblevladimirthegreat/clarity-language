# Simplify the clause words: reach slot, seams and compounds

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none.

Story `simplify-clause-words-reach-and-seams.md`, epic `simplify-clause-words.md#seams`. No reading change: every edit is grammar prose, and no example's parse changes.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `label-seams.md#reach-vowels` owns the reach vowels and pairs, slot at the `w` front or the `th` seam | C1 | open |
| D2 `role-parts.md#reach` and `roles.md#one-time-or-a-practice` point back, keep only what differs | C3 | open |
| D3 `compound-families.md#decision-order` gives the two seam meanings | C4 | open |
| D4 compounds and tail-suffixes: looked up, never built | C2, C5 | open |
| D5 the ending on the last root stated once in compounds; viewpoint and roles point back | C2, C3 | open |
| D6 `lint:forward-links` passes for every new back-pointer | C3, C4 | open |
| D7 no example's parse changes | all | open |
| D8 `npm run verify -- --changed` passes | all | open |
| D9 `npm run build` is clean | all | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1): `docs/grammar/beginner/label-seams.md` 36-253 (`#reach-vowels`, `#reach-role`).
2. **C2** (D4, D5): `docs/grammar/beginner/compounds.md` 32-145 (`#x-compounds`, `#dictionary-compounds`).
3. **C3** (D2, D5, D6): `docs/grammar/beginner/roles.md` 38-139, `docs/grammar/intermediate/role-parts.md` 34-108, `docs/grammar/intermediate/viewpoint.md` 40-122 and 363-402.
4. **C4** (D3, D6): `docs/grammar/intermediate/compound-families.md` 27-114.
5. **C5** (D4): `docs/grammar/advanced/tail-suffixes.md` 25-91.

## Open files

None.

## Facts

- Anchors: `label-seams.md#reach-vowels`, `#reach-role`, `#reach-stacks`; `role-parts.md#reach`; `roles.md#one-time-or-a-practice`, `#role-compounds`; `compound-families.md#decision-order` (an `<a id>` above *Which family is this?*), `#families-by-shape`, `#ordinary-compound-order`; `compounds.md#x-compounds`, `#dictionary-compounds`; `viewpoint.md#a-side-of-a-facing-person`, `#landmark-facing`; `tail-suffixes.md#tail-suffixes`.
- The slot is called *the label-reach slot*, never a trait (`scope-traits.md` owns *reach*).

## Decisions settled

None yet. Every choice this story leaves open is **Writing** (autonomous): wording, where a back-pointer sits, heading wording that keeps its id.
