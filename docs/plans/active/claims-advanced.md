# Handoff: claims for the Advanced pages

**Status:** IN PROGRESS, 2026-12-27, after phase 1. Every sentence has claims that a reader compared, and every stage page is claimed. The close is left.

**Landable cut:** C6: D1, D2, D3, D4, D5, D7 and D9 hold through it.

## Work map

| Item | What | Cluster | State |
|---|---|---|---|
| D1 | no sentence of these pages without a claim or a `noise` verdict | C1, C2, C3, C4, C5, C6 | holds |
| D2 | each `noise` verdict says why | C1, C2, C3, C4, C5, C6 | holds: none was given |
| D3 | every claim compared by a reader that did not write it, in two rounds at most | C7 | holds; the follow-up on what four claims leave out is still to log |
| D4 | every `untestable` reason says what no tool can check | C1, C2, C3, C4, C5, C6 | holds |
| D5 | every false claim fixed in the wording or `pending` | C1, C2, C3, C4, C5, C6 | holds |
| D6 | `prose-claims.md#found` lists each false sentence and counts the kinds | C8 | open |
| D7 | these pages are listed as claimed | C6 | holds |
| D8 | with no pass kept, no part of the claims takes longer than the build's slowest other job | C8 | open |
| D9 | every stage page is listed as claimed | C6 | holds: 121 pages, none left in any band |
| D10 | the last report gives every claim still `pending`, with an example and the side that looks wrong | C8 | open |
| D11 | `npm run engine-diff -- --diff` shows no text whose reading changed | C8 | open |
| D12 | `npm run build` passes | C8 | open |
| D13 | `npm run verify -- --since origin/main` passes | C8 | open |

- C1 (D1, D2, D4, D5): landable. Done.
- C2 (D1, D2, D4, D5): landable. Done.
- C3 (D1, D2, D4, D5): landable. Done.
- C4 (D1, D2, D4, D5): landable. Done.
- C5 (D1, D2, D4, D5): landable. Done.
- C6 (D1, D2, D4, D5, D7, D9): landable. Done.
- C7 (D3): landable. Done: the merge, both rounds of readers, the stamps.
- C8 (D6, D8, D10, D11, D12, D13): landable. The close.

## Done items that hold

- D1: `npm run grammar-rows -- --claims advanced --unclaimed` says *81 rule sentence(s), 0 with no claim*.
- D2: no `noise` verdict was given.
- D3: two rounds, all stamped in `data/claim-stamps.csv`; `grammar-rows -- --check` has 0 findings.
- D4: each leaf asked the solver first; its gaps are in the reasons and in the run state's `found.md`.
- D5: 14 new `pending` claims, the rest reworded.
- D7, D9: `claimedPages` holds every page of `docs/grammar/beginner`, `intermediate` and `advanced`.

## Closed files

- `src/grammar/hooks/joined.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/generations.ts`
- `src/grammar/numbers/measures.ts`
- `src/grammar/relations/as-of.ts`
- `src/grammar/sakes/bars.ts`
- `src/grammar/joins/universals.ts`
- `src/grammar/knowing/moods.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/reviews.ts`
- `src/grammar/claim-checks.ts`

## Clusters left

1. C8 (D6, D8, D10, D11, D12, D13), in this order:
   - `docs/backlog/epics/prose-claims.md`: a section `### By claims-advanced` under `#found`, shaped as the three before it (sentences and claims by kind, the false sentences, those that wait for the user), the table row and text of `#sentences` that still say 71 left, and the rows of `#time`.
   - `docs/backlog/follow-ups.md`: the leaves' follow-ups, grouped as the last three stories grouped theirs (wrong answers of the solver, words it can't read, *unknown* where a page settles it, what the parser takes or refuses), after a check that none is there already, with one item for what four claims leave out after two rounds.
   - D11: `npm run engine-diff -- --diff`.
   - D8 and D12: `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build` once, and read each claims part's time beside the slowest other job.
   - D13, then the landing: `git rm` this handoff and `docs/plans/run-state/claims-advanced/`.
   - D10: the list goes in the phase report, after its lines.

## Open files

None.

## Facts

- `docs/plans/run-state/claims-advanced/found.md` holds what each leaf found, under `### False`, `### Pending` and `### Follow-ups` for each cluster, and at its end what four claims leave out.
- `docs/plans/run-state/claims-advanced/pending.ts.txt`, copied to `tmp/scratch/pending.ts` and run with `npx --no-install tsx`, prints every `pending` claim with its frame and reason. 73 now: 59 from the stories before, 14 from this one. The tables of `prose-claims.md#found` say in plain words what differs in the 59, and which side looks wrong.
- Two wordings the leaves' files do not have, both the owner's: a digitless exponent *ends its number* (`special-values.md#the-umpteenth-place-toward-the-end-or-the-start`; the page had said that it sits in its own group, but the parser reads it over the whole number), and no claim says that the exact relation of a hook gives the loose one (*at* and *near*), since no page says it. The second is a question for the user: log it with the follow-ups.
- The last story's times, beside other sessions' builds: `docs:publish` 167 s, the longest claims part 161 s.
- Root-cause idea `claim-forms-by-letters.md`: this story's change to `src/grammar/claim-checks.ts` is its fourth case. Approach check: the named forms of claims: kept, since every sentence has its claims and the close adds no case.
- The phase's full `verify` passed (0 new, 323 s) on the commit before the last one, which changes only `docs/plans/` and `docs/backlog/`.
- `tips-from_claims-intermediate-rest.md` proposes a margin of 10% for D8. The user has not ruled on it, so D8 stands as written.

## Decisions settled

- **Leaves by grammar file** (autonomous, code shape): six leaves wrote claims, since their grammar files are disjoint, and the owner kept the readers and the merge.
- **How a claim names a prefix's shorthand** (blocking, accepted at high confidence, ledger line `claims-advanced-1`, flagged): the check reads `+exROOT`, `_xROOT` and `rawa` in a real word. The user settled the same question that way twice.
