---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 11,
  "after": [],
  "related": [],
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Close the realizer gaps on ranked stance joins, stance bars, and stand-in and pointer words, then move the grammar examples kept inline because of them back to `>` example blocks.

It runs in 2 parts, in this order (1. realizer-gap-joins-bars; 2. realizer-gap-stand-ins). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: realizer-gap-joins-bars

Close the realizer gaps on a ranked stance join (`thuol`) and on stance bars with a holder word or a `blarl` clause, then move the grammar examples kept inline because of them, and the `thor` one whose gap has closed, back to `>` example blocks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`grammar-newcomer-rewrite.md` P14): "realizer gaps `joinSeries:uo` and `joinSeries:o`: verb-and-stance-joins.md's `thuol` and `thor` examples are kept inline; once the gaps close, move them back to blocks."
- 2026-12-03 (`newcomer-rewrite-leftovers.md` P6): "realizer gaps `joinSeries:uo`, `shared:scale`: the realizer does not remake a holder word folded into a PLAN or WANT bar. `zanal theyomalazun thalom zuol garolem.` on stance-bars.md `#who-sets-the-bar` is kept inline; once the gap closes, move it back to a block."
- 2026-12-03 (`newcomer-rewrite-leftovers.md` P1): "realizer gaps `lexReading:standIn`, `shared:scale`: `blarl` on a CLUES bar. `zanal theyom blarl zol garolem zanal gamezem.` on stance-bars.md `#ranking-a-kind` is kept inline; once the gap closes, move it back to a block."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `yel thor zazozon vowurol.` (`docs/grammar/intermediate/verb-and-stance-joins.md` line 452, inline) now round-trips (`trip: ok edge:force`): only the move to a block is left.
- `zazozon vowurol thahum blerulal thohem blalazun thuol.` (same page, line 288, inline) is now `gap:noRule overlay:clause_hinge:th` *a stance list with a frame on its join*, raised at `stanceListGloss` (`src/realize/frames-stance.ts` line 253): the `uo` join carries a frame besides its polarity frame. The `thol` version of the same sentence is the model.
- `zanal theyomalazun thalom zuol garolem.` (`docs/grammar/advanced/stance-bars.md` line 146, inline) is `gap:noRule joinSeries:uo` *a bar with a party or its own detail*, raised at `barLeaf` (`src/realize/terms.ts` line 450): the holder-seam branch above it (line 446) takes a bar with a party only when nothing else is on it, and this bar also carries the `thalom` stance.
- `zanal theyom blarl zol garolem zanal gamezem.` (stance-bars.md line 199, inline) is `gap:noRule lexReading:standIn` *a clause term with a binder, a verb, a frame or a link*, raised at `plainIsland` (`src/realize/terms-clause.ts` line 28): the `blarl` clause after the CLUES bar is written as a plain clause island, which refuses a reading with a verb.

**The change.**
1. In `stanceListGloss`, write a stance list whose join carries the ranking frame of a `uo` (or any ranking) join: find with `npm run -s realize -- view` which frame sits in `list.inner` for `thuol` against `thol`, and let the join word carry it as it carries the polarity frame, so `thuol` spells back.
2. In `barLeaf`, let the holder-seam branch take a bar that also hosts a stance word or other detail of its own, writing the holder word inside the fence before the WANT or PLAN bar as stance-bars.md `#who-sets-the-bar` writes it (`theyomalazun thalom`), instead of throwing.
3. For `blarl` on a CLUES bar, write the grounds clause as the evidentiality page's `blarl` clause is written elsewhere (the hinge or channel that hosts `blarl` writes it, per the *Canonical choices* row in `docs/meta/realizer.md` on a grounds link with no word), not through `plainIsland`.
4. Move each example back to a `>` block in the page's usual shape (Ageben line, morph gloss, English), keeping the sentence that introduces it: `yel thor zazozon vowurol.` now, and each of the other three whose `realize -- view` trip is `ok` after steps 1 to 3; leave a still-failing one inline and say so in the plan's report.
5. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`; accept a rise only with `--accept KEY --reason TEXT`).

**Files:** `src/realize/frames-stance.ts`, `src/realize/terms.ts`, `src/realize/terms-clause.ts` (or the grounds-link writer), their tests under `src/realize/`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/advanced/stance-bars.md`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'yel thor zazozon vowurol.' 'zazozon vowurol thahum blerulal thohem blalazun thuol.' 'zanal theyomalazun thalom zuol garolem.' 'zanal theyom blarl zol garolem zanal gamezem.'` prints `trip: ok` for each; `npm test -- src/realize` passes with a case for each new rule; `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass after `--lower`; `npm run build` passes (the `docs/grammar/` edits); `npm run verify -- --changed` passes.

## Part 2: realizer-gap-stand-ins

Close the realizer gaps on stand-in and pointer words (a point-back `darth` after a speech verb, a named stand-in on `-rn` / `-rl`, a pointer's new one after a literal span, and an *everything* join with a hooked source), then move the grammar examples kept inline because of them back to `>` example blocks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`grammar-newcomer-rewrite.md` P21): "realizer gap `lexReading:ordinary`: `zual ul banaham vowurol.` is kept inline; once the gap closes, move it back to a block."
- 2026-12-02 (`newcomer-rewrite-leftovers.md` P5): "realizer gap `anaphor:pointer`, a new one after a literal term: `zazozon d<kimchi> vayebel. zalazun dwudel vayebel.` on spans-as-words.md is kept inline; once the gap closes, move it back to a block."
- 2026-12-03 (`newcomer-rewrite-leftovers.md` P1): "realizer gap `lexReading:standInBack`: the realizer writes no speech verb without a content clause (`zazozon vaorn darth.` on stand-in-roles.md `#speech-act-verbs`, and `varn darth` too); with an antecedent sentence the gap is *a join on -rn*, `src/realize/lists.ts:134`. The example is kept inline; once the gap closes, move it back to a block."
- 2026-12-03 (`newcomer-rewrite-leftovers.md` P2, RN2): "`zazozon vayebel dorn.` realizes verb-last as `zazozon dorn vayebel`, which no longer parses since `-rn` on `/d/` takes the following sentence (`gap:noParse`, `lexReading:standInNamed`; bare `dorl` has the same gap), and `zazozon vayebel duern.` realizes as `zazozon doduhom vayebel.` (`different`, path `0.claim.roles.d.kind`); no doc example."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `zual ul banaham vowurol.` (`docs/grammar/intermediate/of-relations.md` line 174, inline) is now `gap:noRule joinSeries:ua` *frame slot:newMember*, raised at `writeFrame` (`src/realize/frames.ts` line 80) from `clauseFrames` (`src/realize/claim.ts` line 172): no frame realizer takes the `slot:newMember` frame the hooked `ul banaham` source brings.
- `zazozon d<kimchi> vayebel. zalazun dwudel vayebel.` (`docs/grammar/intermediate/spans-as-words.md` line 155, inline as `<code>`) is `gap:noRule slot:newMember` *a new one after a literal term*, raised at `pronounLeaf` (`src/realize/terms-pronoun.ts` line 107): a `-l` pointer copies its antecedent's thing leaf, and an opaque span antecedent is not a thing.
- `zazozon vaorn darth.` and `varn darth.` (`docs/grammar/advanced/stand-in-roles.md` line 101, inline) are `gap:noRule lexReading:standInBack` *a standInBack link*, raised at `linkWords` (`src/realize/claim.ts` line 163): no link realizer takes a `standInBack` link, though `docs/meta/realizer.md` *Code* lists the canonical choice (a point-back on **-rth** as its role's word in the role's default slot).
- `zazozon vayebel dorn.` is `gap:noParse lexReading:standInNamed` (written `zazozon dorn vayebel`, which reads as a short reply), `zazozon vayebel dorl.` is `gap:noParse lexReading:standIn` the same way, and `zazozon vayebel duern.` is `different lexReading:standInNamed` (written `zazozon doduhom vayebel.`, path `0.claim.roles.d.kind`). No doc example carries them; their variants count in the variant ratchet.

**The change.**
1. Add a link realizer for `standInBack` (registered in the link table, `linkRealizers()`, per `docs/meta/realizer.md` *Code*) that writes the point-back word on its role's letter (`darth`) in the role's default slot, after a speech verb as stand-in-roles.md writes it; run `npm run realizer-tables -- --write` after adding the entry. Check the `-rn` join path the item names (`src/realize/lists.ts`, *a join on -rn*) with an antecedent sentence (`zalazun vehohel. zazozon vaorn darth.`).
2. Write a named stand-in with no following sentence (`dorn`, `dorl` with nothing after them) where it parses: after the verb, as the source writes it, since before the verb `-rn` / `-rl` on `/d/` takes the following sentence; make `duern` write its own stand-in word, not `doduhom`, so the role keeps its kind.
3. In `pronounLeaf`, let a `-l` pointer whose antecedent is an opaque or cite span write the pointer itself (`dwudel`), as a new one of what the span holds (the `dwudel` paragraph of spans-as-words.md), instead of throwing.
4. Give the hooked source on an *everything* join (`zual ul banaham`) a writer for its `slot:newMember` frame, placing `ul banaham` right after `zual` as of-relations.md writes it.
5. Move each example back to a `>` block in the page's usual shape (Ageben line, morph gloss, English), keeping the sentence that introduces it, for each one whose `realize -- view` trip is `ok`; leave a still-failing one inline and say so in the plan's report.
6. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`).

**Files:** `src/realize/claim.ts` or a link family file under `src/realize/`, `src/realize/lists.ts`, `src/realize/terms-pronoun.ts`, the frame family that takes `slot:newMember`, the generated realizer tables, tests under `src/realize/`, `docs/grammar/intermediate/of-relations.md`, `docs/grammar/intermediate/spans-as-words.md`, `docs/grammar/advanced/stand-in-roles.md`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'zual ul banaham vowurol.' 'zazozon d<kimchi> vayebel. zalazun dwudel vayebel.' 'zazozon vaorn darth.' 'varn darth.' 'zazozon vayebel dorn.' 'zazozon vayebel dorl.' 'zazozon vayebel duern.'` prints `trip: ok` for each; `npm test -- src/realize` passes with a case per new rule; `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass after `--lower`; `npm run build` passes (the `docs/grammar/` edits); `npm run verify -- --changed` passes.
