# Handoff: solver-wrong-answers-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight)

**Landable cut:** none (no cluster built yet)

**Files:** `src/interpret/` (translate-marks, solve-marks, sense, value, match, translate-numeric, translate-links, translate-conditions, translate-body, translate-cover, translate-closed, translate-members, translate-answers, solve-questions, log, standing-orders, translate, their tests and golden fixtures), `src/plan/sayings.ts`, `src/parse/` (the topic word's slot), claims under `src/grammar/`, `docs/grammar/intermediate/topic.md`, `docs/meta/solver.md`, `docs/meta/solver-jobs.md`

## Work map

Every item was probed on 2026-12-28 with its own sentences (`tmp/scratch/items.txt`, a `reading.mjs probe` file), and each still holds. The parts of an item are named by the item's first words.

- D1 (Part 1, every item fixed or dropped): C1, C2, C3, C4, C5; open
- D2 (Part 1, tests and claims): C1, C2, C3, C4, C5; open
- D3 (Part 2, every item fixed or dropped): C6, C7; open
- D4 (Part 2, tests and claims): C6, C7; open
- D5 (Part 3, every item): C8; open
- D6 (Part 3, an adjective on a topic word parses, `topic.md` says so): C8; open
- D7 (Part 3, the claims with no `pending`): C8; open
- D8 (`sweep -- --diff`): the last cluster; open
- D9 (`engine-diff -- --diff`): the last cluster; open
- D10 (`claims`, `claims -- --solver`, `truth-check`): each cluster, and the last one; open
- D11 (`build`, `npm test`): the full `verify`; open
- D12 (`verify -- --changed`): each cluster, and the full `verify`; open

The clusters:

- C1 (D1, D2): landable. Marks and what a channel says: the claim of a snapshot nobody claims (`hunom`), the endings of MEMORY and of the plan words, a channel's frame, source, offset, time and strength, the strength of NOTIONAL, the date of WANT, *possibly* (`hogugem`), `-x` on a name in one role and not another, and the claim on `for-a-sake.md#whose-stake` that passes for the wrong reason. About 63k.
- C2 (D1, D2): landable. Words and senses: a word on `-r` that resumes nothing, `zexam` for `zexal`, a fused verb's relation, a count of zero, `gragel oel grazal`. About 47k.
- C3 (D1, D2): landable. Links and conditions: `xan` and `xun` at the front of a sentence, *we* with someone taken out, *because* over an open *every*, the denied outcome with a same-role word, `xugohul`, *rain unless*, *always* beside MAY and at an hour, *knows who*. About 117k over whole files, read by slices.
- C4 (D1, D2): landable. The log: ids of `Reading.people` in a question, a command with a bounded *always*, `yel. yuol.` after a statement. About 26k.
- C5 (D1, D2): landable. Lists and cover: which covers which beside `hual` and a say word, `zurx`, `dogudal dal`. About 29k.
- C6 (D3, D4): landable. Replies and clause lists: a clause that resumes a word in an *or* list, *yes, maybe*, *yes* after a question with a stance or sake word. About 27k.
- C7 (D3, D4): landable. Questions: a named one of a kind, a kind that isn't there, a place and *exists*, two dogs, a question of several sentences and the claims that have one. About 57k.
- C8 (D5, D6, D7, D8, D9, D11): landable. The topic word: the parser takes an adjective, `topic.md` says what the hook takes, the claims. About 40k by slices.

Forecast: about 410k over the eight clusters, 3 phases of clusters and one to close, so the story's size of 5 stays.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1 to C8, in the order above, each with the files its line in **Files** names.

## Open files

None.

## Facts

- `prose-claims.md` is gone (its epic landed), so *update the topic row of `prose-claims.md#found`* has nothing to update. What waited there is a `pending` claim or an open follow-up now.

## Decisions settled

- General fix or case by case (autonomous): most wrong answers of Part 1 are one of two kinds, a part of the sentence that neither the term nor a mark holds, and a rule that reads two things as one. The first kind goes to the marks in one table (C1) instead of one row per word. The others have a cause each.
- *A question with a motive asks only about the act* (stated by an owner, `for-a-sake.md#whose-stake`): the solver's *yes* is right there, so only the claim that asks it changes.

## Decisions for the user

None.
