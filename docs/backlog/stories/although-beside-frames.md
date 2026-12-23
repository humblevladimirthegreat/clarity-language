---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-universal-set-step"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Lets the pair table say what may stand beside *although*, in place of a list kept by hand, and reads a say word before *although* or *even if* as one thought, as the page says.

**Ideas:**

- `although-beside-frames-by-pair.md`, *What stands beside* although *from the pair table*:

  > Translation row 59 (*although*, the hinge `thezem`) writes its rules only when `althoughAlone` in `src/interpret/translate-although.ts` lets the reading's other frames through. That guard is a hand list of every frame that may not stand beside `thezem`, and each frame that came to have a reading beside it was let through by one more exception:
  >
  > - a holder whose seam word is a channel, and a holder right before `thezem` (`21de4c416`, `pilot-ruling-leftovers` S5, row B);
  > - the *if* hinge of *even if*, `thezem thohem` (`prose-in-step-judge-intermediate-2`, the commit *decide an even-if stack read as its outcome claimed, its condition not*);
  > - MAY right before `thezem`, marked `reach: "expectation"` (`prose-in-step-judge-intermediate-3`, the commit *decide MAY right before thezem hedging only the expectation*), which also needed a case in `mayOverOf` (`translate-steps.ts`).
  >
  > Each of these already has a pair exception with rules (`holder` × `hinge.although` in `src/grammar/knowing/holder.ts`, `hinge.although` over `hinge.if` in `hinge.ts`, `stance.may` × `hinge.although` in `src/grammar/knowing/may.ts`), so the rule is stated twice: once on the row, once in the guard. The next frame given a reading beside `thezem` (a restrictor, *likely*, a say word) will stay `noRow` until another exception is added by hand.

- `solver-readings-to-rule.md`, *Solver gaps that wait on a reading*, its case 4 alone (`solver-reading-rulings` takes the rest):

  > 4. ***Even if* under a say word.** `hwovol … thezem thohem blarl …` (`src/interpret/translate.test.ts` near line 297, `src/spec/fixtures/lending.spec.ab:82`) takes the say-data path and leaves `thezem` unused, while the plain stack claims its outcome (`evenIf`, `src/interpret/translate-although.ts:25`).

**State at the refill (2026-12-23):** holds in part. `althoughAlone` (`src/interpret/translate-although.ts:37-41`) is still a list of 14 frames kept by hand, with `standalone` and the holder beside it. Two commits since the idea changed what it says:

- `913fe9125` dropped the holder's pair row, `expectationHolder` and the holder's `reach` mark. A holder and *although* now compose, so the idea's first example is gone.
- `647457773` read MAY earlier than *although*, and paid what the idea predicted: a new condition in the guard (`wholeMay`, 49) and one in `mayOverOf` (`src/interpret/translate-steps.ts:104`).

What the pair table says beside `hinge.although` today:

| Frame | Before *although* | After it |
|-------|-------------------|----------|
| holder | composes | composes |
| MAY | rules | composes |
| *if* | no row | rules (*even if*) |
| say word | **data** | no row |
| restrictor, *because*, zone, motive, attitude | no row | no row |
| universal, `thul` | `pairFrame` throws: neither family has a `frameRefs` line | the same |

**The say word needs no ruling.** `permission-consent.md#say-words` says of the earlier word: "Put the say word first, and it allows or forbids the whole thought, and says nothing about a part of it alone". `solver.md#holders-and-say-words` writes that as data: "one `say` term over the whole. No part holds, no MAY choice, no hinge rule." `sayDataOver` (`src/interpret/translate-steps.ts:31`) lists the hinge, *because*, MAY and a zone, and misses *although*. So `zazozon vowurol hwovol thezem blerulal.` (*It's required that Azozon walk although it rains*) has no row, and `hwuvam zazozon vowurol thezem thohem blarl zalazun vezuvel.` leaves `thezem` unused.

**Cases so far:** `21de4c416` (the holder), `939602b41` (*even if*), `eec8b7c25` (MAY right before *although*) and `647457773` (MAY earlier; 13 files, +99 −35), the last one since the idea.

**Cases still open**, each left with `noRow`: a say word (above), a restrictor (`hual zazozon vowurol thezem blerulal.`) and a universal (`zual geyel vowurol thezem blerulal.`). Only the say word has a reading a page states.

**Open stories it would trim:** none. `solver-universal-set-step` edits `headRule` in `translate-steps.ts`, so this story waits for it.

## Open decisions

1. **The pair table, or an exception each time.** The guard and the pair table both say what may stand beside *although*, and each new reading has to change both.
   - (a) The guard asks the pair table, and the say word is fixed. One phase.
   - (b) Fix the say word alone. Half a phase; the next reading beside *although* takes another exception in the guard, and may take one in `mayOverOf`.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The one reading added since the idea took both exceptions, and a restrictor or a universal beside *although* parses today and has no reading. The gain is smaller than the idea says: the holder's exception is gone, three combinations stay by hand (step 4), and no example on the grammar pages puts a restrictor or a universal beside *although*, so nothing asks for the next reading yet. (b) is defensible.

   **User decision (2026-12-23):** (a). The one reading added since the idea took both exceptions, and a restrictor or a universal beside *although* parses today and has no reading. The gain is smaller than the idea says: the holder's exception is gone, three combinations stay by hand (step 4), and no example on the grammar pages puts a restrictor or a universal beside *although*, so nothing asks for the next reading yet. (b) is defensible.

## The change

Written for the recommended pick. Under (b), steps 1, 6 and 7 alone.

1. Run `npm run engine-diff -- --save --reuse` first.
2. In `src/interpret/translate-although.ts`, a helper beside `evenIf` says whether one frame may stand beside `frames.although`. With `p = readingPair(reading, frames, f, frames.although)`, it is true when `p.over` is `f` and `p.rule` is `rules` or `composes`, and when `f` is the *if* hinge and `evenIf` holds. It must look at which frame is over: MAY **after** the hinge is `composes` in the table and stays left.
3. A universal and a `standalone` frame are refused before the call, since `pairFrame` throws on both (`src/interpret/translate-pairs.ts:46`).
4. `althoughAlone` runs the helper over the frames it lists today. Three conditions stay as they are, since a pair sees only two frames: a holder needs its seam channel (`!frames.holder || !!frames.channel`, with the channel itself left out of the walk), MAY beside a holder only right before *although*, and no *even if* beside MAY or a holder.
5. `mayOverOf` asks the helper about `frames.may`, then picks `link` or `whole` by `expectationMay`.
6. `sayDataOver` takes *although*: alone, or with the *if* hinge of *even if* counted as one frame with it. Both sentences above then write one `say` term with nothing left over. The combination checks that run after it must let the pair through as they do a plain *if* under a say word.
7. In `src/interpret/translate.test.ts:296-297`, the pinned *unused `thezem`* becomes nothing left. Do the same in `src/spec/fixtures/lending.findings.md` where it holds a gap of `D9` (`lending.spec.ab:82`).
8. In `src/interpret/translate-although.test.ts`, a table of every frame the guard lists, each *left* or *decided*, with the universal and `thul` in it.

**Files:** `src/interpret/translate-although.ts`, `src/interpret/translate-although.test.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate.test.ts`, `src/spec/fixtures/lending.findings.md`.

## Definition of Done

- `npm test -- src/interpret/translate-although.test.ts src/interpret/translate-pairs.test.ts src/interpret/translate.test.ts`
- `npm run engine-diff -- --diff` changes only sentences with a say word before *although* or *even if*
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
