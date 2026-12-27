# Handoff: claims for the Advanced pages

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

The 71 rule sentences with no claim, by the page and the grammar file whose rows cite it: `hook-compounds.md` 4 and `hooked-joins.md` 10 (`src/grammar/hooks/joined.ts`), `numeric-derivation.md` 11 (`src/grammar/numeric-prefixes.ts`), `special-values.md` 10 (`src/grammar/numbers/special-values.ts`), `stacked-markers.md` 6 (`src/grammar/numbers/roles.ts`), `generations.md` 5 (`src/grammar/numbers/generations.ts`), `open-ranges.md` 1 (`src/grammar/numbers/measures.ts`), `as-of.md` 8 (`src/grammar/relations/as-of.ts`), `stance-bars.md` 4 (`src/grammar/sakes/bars.ts`), `join-limits.md` 2 (`src/grammar/joins/universals.ts`), `mood-on-one-adjective.md` 1 and `usually-vs-must.md` 1 (`src/grammar/knowing/moods.ts`), `span-nesting.md` 2 (`src/grammar/spans/core.ts`), `stand-in-roles.md` 3 (`src/grammar/dependents/stand-in-vowels.ts`), `review-advanced.md` 3 (`src/grammar/reviews.ts`). Five stage pages have no rule sentence and are not listed as claimed: `initials.md`, `nested-dependents.md`, `singability.md`, `tail-suffixes.md` and, in Intermediate, `quote-contents.md`.

| Item | What | Cluster | State |
|---|---|---|---|
| D1 | no sentence of these pages without a claim or a `noise` verdict | C1, C2, C3, C4, C5, C6 | open |
| D2 | each `noise` verdict says why | C1, C2, C3, C4, C5, C6 | open |
| D3 | every claim compared by a reader that did not write it, in two rounds at most | C7 | open |
| D4 | every `untestable` reason says what no tool can check | C1, C2, C3, C4, C5, C6 | open |
| D5 | every false claim fixed in the wording or `pending` | C1, C2, C3, C4, C5, C6, C7 | open |
| D6 | `prose-claims.md#found` lists each false sentence and counts the kinds | C7 | open |
| D7 | these pages are listed as claimed | C6 | open |
| D8 | with no pass kept, no part of the claims takes longer than the build's slowest other job | C7 | open |
| D9 | every stage page is listed as claimed | C6 | open |
| D10 | the last report gives every claim still `pending`, with an example and the side that looks wrong | C7 | open |
| D11 | `npm run engine-diff -- --diff` shows no text whose reading changed | C7 | open |
| D12 | `npm run build` passes | C7 | open |
| D13 | `npm run verify -- --since origin/main` passes | C7 | open |

- C1 (D1, D2, D4, D5): landable. Leaf: the two pages on hooked words.
- C2 (D1, D2, D4, D5): landable. Leaf: numeric prefixes.
- C3 (D1, D2, D4, D5): landable. Leaf: special values.
- C4 (D1, D2, D4, D5): landable. Leaf: stacked markers, generations, open ranges.
- C5 (D1, D2, D4, D5): landable. Leaf: as-of, stance bars.
- C6 (D1, D2, D4, D5, D7, D9): landable. Leaf: six pages with 12 sentences, and the pages with no rule sentence.
- C7 (D3, D5, D6, D8, D10, D11, D12, D13): landable. The owner's, after the merge: the readers, the stamps, the epic, the time, the landing.

A cluster ends landable only once a reader has compared its claims and they are stamped, since `grammar-rows -- --check` fails on a claim with no stamp.

**Forecast:** 1 phase, as sized (71 sentences, where `claims-intermediate-rest` did 143 of 149 in its first phase).

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. C1 (D1, D2, D4, D5): `src/grammar/hooks/joined.ts`, `docs/grammar/advanced/hook-compounds.md`, `docs/grammar/advanced/hooked-joins.md`
2. C2 (D1, D2, D4, D5): `src/grammar/numeric-prefixes.ts`, `docs/grammar/advanced/numeric-derivation.md`
3. C3 (D1, D2, D4, D5): `src/grammar/numbers/special-values.ts`, `docs/grammar/advanced/special-values.md`
4. C4 (D1, D2, D4, D5): `src/grammar/numbers/roles.ts`, `src/grammar/numbers/generations.ts`, `src/grammar/numbers/measures.ts`, `docs/grammar/advanced/stacked-markers.md`, `docs/grammar/advanced/generations.md`, `docs/grammar/advanced/open-ranges.md`
5. C5 (D1, D2, D4, D5): `src/grammar/relations/as-of.ts`, `src/grammar/sakes/bars.ts`, `docs/grammar/advanced/as-of.md`, `docs/grammar/advanced/stance-bars.md`
6. C6 (D1, D2, D4, D5, D7, D9): `src/grammar/joins/universals.ts`, `src/grammar/knowing/moods.ts`, `src/grammar/spans/core.ts`, `src/grammar/spans/words.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/reviews.ts`, `src/grammar/sounds.ts`, `src/grammar/compounds.ts`, `docs/grammar/advanced/join-limits.md`, `docs/grammar/advanced/mood-on-one-adjective.md`, `docs/grammar/advanced/usually-vs-must.md`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/advanced/review-advanced.md`
7. C7 (D3, D5, D6, D8, D10, D11, D12, D13): `data/claim-stamps.csv`, `docs/backlog/epics/prose-claims.md`, `docs/backlog/follow-ups.md`, `src/grammar/word-groups.ts`

## Open files

None.

## Facts

- `npm run -s grammar-rows -- --claims advanced --unclaimed` lists what is left in seconds.
- `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build` times the claims with no pass kept.
- The briefs of the last story's writers and readers: `git show 8fadfd70a:docs/plans/run-state/claims-intermediate-rest/writer.md`, with `reader.md` and `put-claims.ts.txt` beside it.

## Decisions settled

- **Leaves by grammar file** (autonomous, code shape): six leaves write claims, since their grammar files are disjoint, and the owner keeps the readers, the epic and the landing. One recipe for every sentence is the claim itself, so there is no general change to build first.
