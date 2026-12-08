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
