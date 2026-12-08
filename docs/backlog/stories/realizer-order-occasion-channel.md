---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Fix three places where the realizer cannot write a sentence the grammar has, or writes its words in an order that changes the reading: a hooked occasion before `hal`, an evidence channel beside an `el` member, and a phase word beside a restrictor.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`newcomer-rewrite-leftovers.md` P5): "`hal` after an `/h/` word with its `/b/` (`zahelan vozuyel halam blozulul hal.`, more-occasions.md): the parser glosses `h-only-when`, as the reader reads it, but `src/realize/frames-occasion.ts` still says `h-never` (`lexReading:restrictor`, `unit:h`)."
- 2026-12-07 (`who-knows-what.md` P2): "a claim with an `el` phrase does not spell back under an added channel: `zanal thebam blazozon el bubogal.` parses the `el` phrase under `bl-Azozon` (`noSpell`, key `overlay:evidential:th`), and with a hand number between them (`zanal thebam blalazun throdol el bubogal.`) the realizer files `noRule slot:newMember` (`src/realize/frames-stance.ts` 219). So `spellView` declines *The book is in the box* in Alazun's view, the epic's own example. A realizer rule that places the channel before an `el` member would let it spell."
- 2026-12-07 (`bounded-evaluator.md` P1): "the realizer spells `yol huvum vowurol hual.` (`already-still-yet.md#stage-of-change`, a command under *no longer* with a restrictor) as `yol vowurol hual huvum.`, putting `huvum` after the restrictor so that `hual` covers it, and `yol huvum vowurol herulal hal.` fails the same way; `yol huvum vowurol.` round-trips. P1 used that form on the page instead; the realizer's order for a phase word beside a restrictor wants fixing."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `zahelan vozuyel halam blozulul hal.` (a `>` block at `docs/grammar/intermediate/more-occasions.md` line 58): the `h-never` half is fixed (`restrictorPieces` now asks `restrictorLeaf` with the occasions, so it writes `h-only-when`), but the trip is now `gap:noRule lexReading:restrictor` *unit:h that is not a plain content word*, raised at `plainWord` (`src/realize/terms.ts` line 234) from `adverb` (line 369) from `restrictorPieces` (`src/realize/frames-occasion.ts` line 47): the occasion `halam blozulul` is a hooked `/h/` word with its `bl-` landmark, and `adverb` takes only a plain content word.
- `zanal thebam blazozon el bubogal.` now parses as `z-book | [th-REPORTED | [bl-Azozon | [at | b-box]]]` and is `gap:noRule slot:newMember` *frame slot:newMember* (raised at `writeFrame`, `src/realize/frames.ts` line 80, from `clauseFrames`, `src/realize/claim.ts` line 172); `zanal thebam blalazun throdol el bubogal.` is still `gap:noRule slot:newMember` *a stance word between two framed nouns*, raised at `stancePlace` (`src/realize/frames-stance.ts` line 219).
- `yol huvum vowurol hual.` is still written `yol vowurol hual huvum.` (`different edge:force`, path `0.order.2.over.family`), and `yol huvum vowurol herulal hal.` as `yol vowurol herulal hal huvum.` the same way.

**The change.**
1. In `restrictorPieces` (`src/realize/frames-occasion.ts` line 34), write an occasion that is a hooked `/h/` word with its landmark as the word and its `bl-` word together (`unit([word, landmarkOf(hosted)])`, as the same function already writes a hooked restrictor), instead of sending it to `adverb`.
2. In `stancePlace` (`src/realize/frames-stance.ts` line 219), place an evidence channel (with or without a hand number) before an `el` member, as `zanal thebam blalazun throdol el bubogal.` writes it, and give the `el` member under a `bl-` channel word a writer for its `slot:newMember` frame so `zanal thebam blazozon el bubogal.` spells. Take the parse as it stands; if the `el` phrase should not sit under `bl-Azozon`, that is a reader question for the planner to report, not to change here.
3. Keep a phase word (`huvum`, the `phasal` frame) before the verb when a restrictor follows the verb, so the restrictor does not come to cover it: find where the phasal frame is placed (`npm run -s outline -- src/realize --exports`; the order is settled with `coversLater`, `src/realize/frames-order.ts`), and write it in its source position when the restrictor is written after the verb.
4. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`).

**Files:** `src/realize/frames-occasion.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-order.ts` (or the phasal frame's writer), their tests under `src/realize/`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'zahelan vozuyel halam blozulul hal.' 'zanal thebam blazozon el bubogal.' 'zanal thebam blalazun throdol el bubogal.' 'yol huvum vowurol hual.' 'yol huvum vowurol herulal hal.'` prints `trip: ok` for each; `npm test -- src/realize` passes with a case for each; `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass after `--lower`; `npm run verify -- --changed` passes.
