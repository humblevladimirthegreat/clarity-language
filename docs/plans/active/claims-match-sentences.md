# Handoff: claims-match-sentences

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).

**Landable cut:** none (every claim must be on the new form first: C4).

## Work map

- D1 (groups are one typed table, a fill names one, `tsc` refuses an unknown one): C1, open.
- D2 (a sentence's group phrase needs a fill of that group; an unknown phrase fails): C2, open.
- D3 (a limit with no backing, a quote not in the sentence, a limit the sentence states): C1, open.
- D4 (a listed rule leaves its words out, another rule breaks the claim, a rule that refuses nothing fails): C1, open.
- D5 (the same for the first of two frames, and for a claim the solver answers): C1, open.
- D6 (every claim of the trial is on the new form, nothing narrowed another way): C4, open.
- D7 (each claim false over its group is fixed in the wording or `pending`): C4, open.
- D8 (`--claims` prints each reading; a test holds one of each kind): C3, open.
- D9 (stamps: a changed sentence, claim or group fails until confirmed, a new root fails nothing): C3, open.
- D10 (a reader that wrote none of them compares every sentence and group; the differences listed here): C5, open.
- D11 (a page edit runs no claim's words, a changed claim runs alone): C1 keeps it, C6 checks it, open.
- D12 (time with no pass kept): C6, open.
- D13 (`docs/meta/grammar-tables.md`): C7, open.
- D14 (`prose-claims.md#found`): C7, open.
- D15 (`npm run engine-diff -- --diff`): C7, open.
- D16 (`npm run build`): C7, open.
- D17 (`npm run verify -- --since origin/main`): C7, open.

Clusters:

- C1 (D1, D3, D4, D5, D11): not landable (the claims are still on the old fills, which the new checks pass over).
- C2 (D2): not landable (the check is off for a sentence whose claims are on the old fills).
- C3 (D8, D9): not landable (no claim is confirmed yet).
- C4 (D6, D7): not landable (its stamps wait for C5).
- C5 (D10): landable.
- C6 (D11, D12): landable.
- C7 (D13, D14, D15, D16, D17): landable.

Forecast: 3 phases, as the story's size says. C1 to C3 are about 85k by `outline --cluster` and are phase 1. C4 is 332 claims in 60 grammar files, about 100k, and is phase 2, with what phase 1 leaves room for taken early. C5 to C7 are phase 3.

The general change for the 332 cases: one script takes each old fill to its group, its place and the limits left over, so that only the limits need a judgement.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3, D4, D5): `src/grammar/word-groups.ts` (new), `src/grammar/types.ts` (its claims section), `src/grammar/claims.ts`, `src/grammar/claim-words.ts`, `src/grammar/claims.test.ts`, `src/grammar/claims-solved.test.ts`, `scripts/lib/claims-run.ts`, `scripts/lib/claims-run.test.ts`, `src/lint/grammar-literals.ts` (its list of code files).
2. C2 (D2): `src/grammar/word-groups.ts`, `src/grammar/claims.ts`, `src/grammar/claims.test.ts`.
3. C3 (D8, D9): `src/grammar/claim-reading.ts` (new), `src/grammar/claim-stamps.ts` (new), `data/claim-stamps.csv` (new), `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`.
4. C4 (D6, D7): the `claims` of the 60 grammar files under `src/grammar/` that have one, and the pages whose sentence turns out false.
5. C5 (D10): `data/claim-stamps.csv`, and the claims and sentences a reader finds different.
6. C6 (D11, D12): `scripts/claims.ts`, `scripts/lib/build-jobs.ts`, `src/grammar/claims-solved.test.ts`.
7. C7 (D13, D14, D15, D16, D17): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/epics/prose-claims.md`.

## Open files

None.

## Facts

- The trial's list has 163 sentences with 332 claims: 75 for the solver, 24 `untestable`, 3 `pending`.
- One word of each kind: an open root gives about 14 roots by its endings, so a group of nouns on every ending is about 160 kinds.

## Decisions settled

- Autonomous, code shape: a word's place in the frame (subject, object, landmark, a citation after the frame's own letter) is written beside the group and is no limit, since the frame is what puts the word there.
