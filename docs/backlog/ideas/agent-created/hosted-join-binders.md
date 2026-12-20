# Binder frames for every hosted join

**Status:** IDEA (2026-12-20). Written by the follow-ups refill `follow-ups-refill-2026-12-20` from an item of story `realizer-follow-ups-2026-12-17` (phase 1).

**Related:** [`src/parse/scope.ts`](../../../../src/parse/scope.ts) (`hostedJoin`, the binder loop of the clause's units), [joins](../../../grammar/beginner/joins.md)

## Problem

A join word that a hinge or a relation hosts gets a `joinSeries` binder frame only when it is on `-l` with no items. `hostedJoin` (`src/parse/scope.ts:469`) returns undefined for a word with `hosted.boundJoin`, a hook, or any ending but `-l`, and the clause's loop over its units' hosts (line 602) makes a binder only from what it returns. A role phrase's join gets a binder whatever its ending (the loop over `unit.coord.parts` at line 609). Three hosted cases therefore bind nothing:

- a hosted `-r` join in a binder series (`blur`);
- a hosted join with an amount;
- a `boundJoin` list with items.

The comment on `hostedJoin` (lines 464-468) ties the `-l`, no-items case to the plain adjectives after it being the join's shared words, so widening the test changes more than the binder: it may change which words count as shared.

## Sketch

Make `hostedJoin`'s test match the role phrase's: a hosted join word in a binder series (`binderSeries`, line 606) gets its `joinSeries:<series>` frame whatever its ending and items, as a role phrase's join does. Keep the shared-words reading tied to the `-l`, no-items case by splitting `hostedJoin` into the binder test and the shared-words test. Each case's reading then shows up in `npm run engine-diff -- --diff`, to be checked against what the pages teach for it.

## Open questions

1. Does each of the three cases bind on the pages? A hosted `blur` points back; a binder on it may bind twice, once by the point-back and once by the series. Options: (a) bind all three as a role phrase does; (b) bind the amount and item-list cases and leave `-r` to the point-back; (c) bind none, and say on the joins pages why a hosted join binds only on `-l`. **Recommendation:** (b), since a point-back already names its referent, with **low** confidence: no example on the pages was found that settles any of the three.
2. Should the shared-words reading stay on the `-l`, no-items case alone? **Recommendation:** yes, **medium**: the comment ties it to the adjectives after the join, which an item list or an amount would take.
3. Open stories it would trim: none found. `rulings-replies-ability-restrictors` and `rulings-zone-stance-words` edit `src/parse/scope.ts` but not `hostedJoin`, so the story built from this idea runs after them.
