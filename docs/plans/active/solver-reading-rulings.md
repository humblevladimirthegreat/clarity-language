# Handoff: solver-reading-rulings

**Status:** IN PROGRESS (2026-12-23, phase 1).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (each table row is a test with its last column's answer): C1 (rows 3, 4, 7), C2 (rows 1, 2), C3 (row 8), C5 (rows 5, 6). Open.
- D2 (`npm test --` the five named files): C1, C2, C3, C5. Open.
- D3 (each ruling on its grammar page, stamps confirmed): C1 (decision 4), C2 (decision 2), C4 (decision 1), C6 (decision 3); decision 5 is on `docs/meta/solver.md` in C3. Open.
- D4 (`npm run engine-diff -- --diff` changes only these cases): C7. Open.
- D5 (`npm run round-trip -- --check`): C7. Open.
- D6 (`npm run build`): C7. Open.
- D7 (`npm test`): C7. Open.
- D8 (`npm run verify -- --changed`): each cluster, and C7. Open.

Clusters, in order:

- C1 (D1, D2, D3): landable. Story steps 2 and 3, an ability in a list and a denied *can*.
- C2 (D1, D2, D3): landable. Story step 4, a stand-in and an `-rn` verb before a period.
- C3 (D1, D2, D3): landable. Story step 5, the speaker's name.
- C4 (D3): landable. Story step 6, soft `zayam`.
- C5 (D1, D2): landable. Story step 7, the term for an unsaid part.
- C6 (D3): landable. Story step 8, the *is walking* rule on its page and the story that builds it.
- C7 (D4, D5, D6, D7, D8): landable. The generators, the diffs and the full checks.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `src/interpret/translate-ability.ts`, `src/interpret/translate.ts` (`unrowed`), `src/interpret/translate-links.ts` (`verbDenial`), `src/grammar/intention/ability.ts`, `src/interpret/translate-ability.test.ts`, `docs/grammar/beginner/can-and-cant.md`. Settles rows 3, 4 and 7 of the table and decision 4.
- C2 (D1, D2, D3): `src/interpret/read-terms.ts` (`standInNamed`, `verbOf`), `src/interpret/translate.ts` (`term`, `verbContent`'s caller, `reading`), `src/interpret/translate-speech-acts.ts`, `src/interpret/translate-speech-acts.test.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/advanced/stand-in-roles.md`. Settles rows 1 and 2 and decision 2.
- C3 (D1, D2, D3): `src/interpret/log.ts` (`speakerId`), `src/interpret/log.test.ts`, `src/agent/permissions/check.ts` (`missedBy`), `src/agent/permissions/command.test.ts`, `docs/meta/agent-permissions.md`, `docs/meta/solver.md`. Settles row 8 and decision 5.
- C4 (D3): `src/interpret/translate.ts` (`we`), `src/grammar/plurality.ts` (`word.softWe`), `docs/grammar/intermediate/collectives.md`. Settles decision 1.
- C5 (D1, D2): `src/interpret/read-terms.ts` (`shareEvents`), `src/interpret/types.ts`, `src/interpret/steps.ts`, `src/interpret/match.ts`, `src/interpret/match.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-helpers.ts` (`RESERVED`), `src/grammar/pronouns/pointers.ts`, `src/grammar/roles/parts.ts`, `docs/meta/solver.md`. Settles rows 5 and 6.
- C6 (D3): `docs/grammar/beginner/predication.md`, `src/grammar/predication/core.ts`, and a new story file. Settles decision 3.
- C7 (D4, D5, D6, D7, D8): generated files only.

## Open files

None yet.

## Facts

- The user answered all five decisions on 2026-12-23, each as recommended: 1 (b), 2 (a), 3 (a), 4 (b), 5 (a). The story's steps are written for those picks.
- Forecast: two phases, as the story's `size` says. C1 to C4 are small; C5 is the large one, since it adds a term.

## Decisions settled

None by an owner yet; the story leaves no decision open.
