# Solver: sentences left out (handoff)

**Status:** IN PROGRESS (2026-12-28, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet)

Items are named by part and place in the story: 1.4 is the fourth item of Part 1. Probe files with every item's sentences: `tmp/scratch/items.probe` (Parts 1 and 2) and `tmp/scratch/items3.probe` (Part 3), not committed.

## Work map

- D1 (Part 1 items fixed or dropped): C1, C2, C3; open
- D2 (Part 1 tests and claims): C1, C2, C3; open
- D3 (Part 2 items fixed or dropped): C4; open
- D4 (Part 2 tests and claims): C4; open
- D5 (Part 3 items fixed or dropped): C5, C6, C7; open
- D6 (Part 3 tests and claims): C5, C6, C7; open
- D7 (`npm run sweep -- --diff`): every cluster; open
- D8 (`npm run engine-diff -- --diff`): every cluster; open
- D9 (`claims -- --solver`, `truth-check`, `word-test`): every cluster; open
- D10 (`npm test`): every cluster; open
- D11 (`verify -- --changed`): every cluster; open

Clusters:

- C1 (D1, D2): landable. Words shared by a list and a hook on one item: 1.1, 1.2 with 1.5, 1.10.
- C2 (D1, D2): landable. Sets, order and terms: 1.4, 1.7, 1.8, 1.9, and 2.5, which is in the same file as 1.7.
- C3 (D1, D2): landable. Rows the classification lacks: 1.3, 1.6.
- C4 (D3, D4): landable. Resumes and replies: 2.1, 2.2, 2.3, 2.4.
- C5 (D5, D6): landable. Sake words: 3.2, 3.9, 3.10, 3.11.
- C6 (D5, D6): landable. Hinges: 3.3, 3.4.
- C7 (D5, D6): landable. The rest of the clause: 3.5, 3.7, and the drops 3.1, 3.6, 3.8.

Forecast: 2 phases, the story's size. The files the clusters read come to about 40k tokens by slices, so C1 to C4 in phase 1 and C5 to C7 in phase 2.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2): `src/interpret/translate.ts` (`ranked`, `sharedPredicate`, `members`), `src/interpret/translate-members.ts`, `src/grammar/joins/structure.ts`
- C2 (D1, D2): `src/interpret/steps.ts`, `src/interpret/match.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/joins/structure.ts`
- C3 (D1, D2): `src/grammar/joins/structure.ts`, `src/grammar/sakes/stances.ts`, `src/interpret/translate.ts`
- C4 (D3, D4): `src/interpret/read-recast.ts`, `src/interpret/reply-clause.ts`, `src/interpret/translate.ts` (`namedAdjectives`)
- C5 (D5, D6): `src/interpret/translate-sake.ts`, `src/grammar/feelings/core.ts`, `src/grammar/sakes/core.ts`
- C6 (D5, D6): `src/interpret/translate-condition-items.ts`, `src/interpret/translate-conditions.ts`
- C7 (D5, D6, D7, D8, D9, D10, D11): `src/interpret/translate-reading.ts` (`heldWrap`), `src/interpret/match.ts`

## Open files

None.

## Facts

- 1.4 holds only with the open list: after `zodozel vuzuvem. xodozer zalen vehohel.`, `zodozel vuzuvem vehohel vam.` is *unknown* and the same with `vowurol` is *yes*. With the closed `val` every verb gives *unknown*, which is right, since two sentences close no list.
- 2.5 and 1.7 are both in `src/interpret/steps.ts`: `saidIn` is there and `throughAntecedent` calls it only for a role compound.

## Decisions settled

- General fix or case by case (autonomous): case by case. The items share no recipe; 1.2 and 1.5 are one fault and get one fix.

Open, each settled in its cluster:

- 3.11, what `hual` before a motive word says (class: review later, **Meanings**): no page states it.
- 1.6, the reading of `/w/` + sake word before an ordinary adjective (class: autonomous, *following the grammar*, if the row adds no inference): `for-a-sake.md#attachment-sites` says it is about that one property.
- 3.10, whether *Should I …?* is answered by the other person's *you should …* (class: autonomous): `ought-for-a-sake.md` teaches the question.
