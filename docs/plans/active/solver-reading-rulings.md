# Handoff: solver-reading-rulings

**Status:** IN PROGRESS (2026-12-23, phase 1 done).

**Landable cut:** C6: no whole Done item holds through it; rows 3, 4, 7 and 8 of the table (D1a) and decisions 3, 4 and 5 (D3a) do.

## Work map

- D1 (each table row is a test with its last column's answer): D1a, rows 3, 4 and 7 (C1) and row 8 (C3), holds. D1b, rows 1 and 2 (C2) and rows 5 and 6 (C5), is open.
- D2 (`npm test --` the five named files): `translate-ability.test.ts`, `log.test.ts` and `command.test.ts` pass with their new tests; `translate-speech-acts.test.ts` (C2) and `match.test.ts` (C5) get theirs. Open.
- D3 (each ruling on its grammar page, stamps confirmed): D3a, decision 4 on `can-and-cant.md`, decision 3 on `predication.md` and decision 5 on `docs/meta/solver.md`, holds. D3b, decision 2 (C2) and decision 1 (C4), is open.
- D4 (`npm run engine-diff -- --diff` changes only these cases): C7. After C3 it showed one line, the new page example. Open.
- D5 (`npm run round-trip -- --check`): C7. Open.
- D6 (`npm run build`): C7. Open.
- D7 (`npm test`): C7. Open.
- D8 (`npm run verify -- --changed`): each cluster, and C7. Open.

Clusters, in order:

- C1 (D1, D2, D3): landable, done. Story steps 2 and 3.
- C3 (D1, D2, D3): landable, done. Story step 5.
- C6 (D3): landable, done. Story step 8.
- C2 (D1, D2, D3): landable. Story step 4, a stand-in and an `-rn` verb before a period.
- C4 (D3): landable. Story step 6, soft `zayam`.
- C5 (D1, D2): landable. Story step 7, the term for an unsaid part.
- C7 (D4, D5, D6, D7, D8): landable. The generators, the diffs and the full checks.

## Done items that hold

None whole. D1a and D3a hold, by the tests and pages named under **Work map**.

## Closed files

- `src/interpret/translate-ability.ts`
- `src/interpret/translate-ability.test.ts`
- `src/interpret/translate-types.ts`
- `src/interpret/normalize.ts`
- `src/interpret/solve.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `src/interpret/log.ts`
- `src/interpret/log.test.ts`
- `src/parse/pronoun-parts.ts`
- `src/agent/permissions/check.ts`
- `src/agent/permissions/command.test.ts`
- `docs/meta/agent-permissions.md`
- `docs/grammar/beginner/predication.md`
- `src/grammar/predication/core.ts`
- `docs/backlog/stories/event-roots-walking-walks.md`

## Clusters left

- C2 (D1, D2, D3): `src/interpret/read-terms.ts:325-341` (`standIn` links a bare `darl` before a period by `nextSentence(here)`; `standInNamed` does not yet) and `verbOf` in the same file, for a verb on `-rn` with no sentence after it; `src/interpret/translate.ts` (the `pronoun` case of `term`, beside its `standInBack` branch; `claim`, where `verbContent(claim)` is read; `reading` and `rowed`, which must not claim a sentence a stand-in stands for); `src/interpret/translate-speech-acts.ts:95-110` (`ownActOf`, by `verbContent` and a `standIn` link whose ending is `standInNamed`); `src/interpret/translate-speech-acts.test.ts`; `src/grammar/dependents/stand-in-vowels.ts:440-470` (rows 64 and 74); `docs/grammar/advanced/stand-in-roles.md` (`#speech-act-verbs`). A later `darth` still reaches the sentence. Settles rows 1 and 2 and decision 2 (a).
- C4 (D3): `src/interpret/translate.ts` (the `we` case of `term`, and the reading's own rule), `src/grammar/plurality.ts` (`word.softWe`, near 361), a test beside the plurality or solver tests, `docs/grammar/intermediate/collectives.md` (`#addressing-several-people`). Settles decision 1 (b): the claim with the speaker's own term holds, and `may(..)` over the claim with *we*, when the `we` term's `values.hedge` is `share`.
- C5 (D1, D2): `src/interpret/read-terms.ts:120-165` (`shareEvents`), `src/interpret/types.ts`, `src/interpret/steps.ts` (`throughAntecedent`), `src/interpret/match.ts:310-400` (`termMatch`, and the share branch of `structural`), `src/interpret/match.test.ts`, `src/interpret/translate.ts` (`resume`, `term`, `kind`), `src/interpret/translate-helpers.ts` (`RESERVED`), `src/grammar/pronouns/pointers.ts` (`pointer.share`, near 246), `src/grammar/roles/parts.ts`. Settles rows 5 and 6.
- C7 (D4, D5, D6, D7, D8): `src/grammar/fixtures/expand-rows.jsonl` and the other generated files, then the full checks.

## Open files

- `src/interpret/translate.ts`: C2, C4 and C5, at the functions named above.
- `src/interpret/translate-helpers.ts`: C5's functor joins `RESERVED` (line 18); C1 added `unable`.
- `docs/meta/solver.md`: C5's term under `## Encoding`, if it needs a line there; C3's line on speakers is in.

## Facts

- The user answered all five decisions on 2026-12-23, each as recommended: 1 (b), 2 (a), 3 (a), 4 (b), 5 (a). The story's steps are written for those picks.
- Forecast: two phases, as the story's `size` says. C5 is the largest cluster left; take C2, C4, C5, C7.
- A denied *can* is `neg(able(V, T))`: `wrapText` and `unwrapText` (`translate-types.ts`) put an ability's denial outside the ability. `deniedAbility(claim)` returns the denying list, `verbAbility` and `predicateAbility` look through it, and the normal reading writes `gozuyexal gul` as `vozuyexal vul`.
- `unable(T) :- on(Id).` marks the act of a denied `able(open, T)`; the two rules by which a stated act or quality gives *can* then have `not unable(T)`. The rule groups are row 61's `when: "unable"`, `"denied"` and `"deniedQuality"`.
- `Translator.unrowed(reading, own = false)`: `rowed` passes `true`. A clause of a join, a condition or a content passes nothing, and a denied *can* there stays left. A plain *can* there is still dropped, as on `main`; that is in `docs/backlog/follow-ups.md`.
- `speakerId(label)` (`log.ts`) returns the name's root for a label that spells a name word (`ahelan` gives `ahela`) and `sp("…")` for any other. `isPronounRoot(root)` is new in `src/parse/pronoun-parts.ts`.
- Readings of a log built from several turns are numbered `t:0.0`, `t:0.1`, … in tests, not by turn.
- Probe file for the whole table: `tmp/scratch/state.txt` (`node scripts/reading.mjs probe`), when the worktree still has it.
- After a row or page edit, in this order: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, `npm run -s grammar-rows -- --render --write`, `--confirm PAGE#ID`, then `npm run -s page-readers -- --write` last, since a cite added after it makes its block stale.

## Decisions settled

- A denied *can* in a clause of a joined sentence, a condition or a content stays left (autonomous): it was left before, and passing it there would read *isn't able to sing* as *doesn't sing*.
- `event-roots-walking-walks` is written on the run branch, not from the main checkout (autonomous): a run's story files reach `main` with the merge, and an owner never writes in the main checkout.
