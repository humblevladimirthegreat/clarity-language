---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 10,
  "after": [
    "simplify-numbers-prefix-rule"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Close the realizer gaps on interjections, cites and hyphenated names, then move the grammar examples kept inline because of them back to `>` example blocks.

It runs in 2 parts, in this order (1. realizer-gap-interjections-cites; 2. realizer-gap-word-shapes). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: realizer-gap-interjections-cites

Close the realizer's two remaining gaps on interjections and cites (a number word as an interjection, a tone mark inside a cite), then move the grammar examples that were kept inline because of them, and of the gap that has since closed, back to `>` example blocks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`grammar-newcomer-rewrite.md` P5): "realizer gap `edge:interjection`: `y<Wow>.` on spans.md is kept inline; once the gap closes, move it back to a block."
- 2026-12-02 (`grammar-newcomer-rewrite.md` P10): "a tone mark inside a cite does not spell back: `zazozon d[?azozon] vezuyol.` is kept inline; once the gap closes, move it back to a block."
- 2026-12-02 (`newcomer-rewrite-leftovers.md` P5): "realizer gap `edge:interjection`: `yrobal zahelan vrobal.` on number-roles.md is kept inline; once the gap closes, move it back to a block."
- 2026-12-07 (`simplify-numbers-grid.md` P1): "a number interjection (`yrowal. zazozon vehohel.`) has no realizer rule (`gap:noRule edge:interjection`, `interjectionGloss` in `src/realize/acts.ts`), so special-values writes its two `/y/` examples inline rather than as `>` blocks; once the realizer gains the rule, they can become example blocks."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `y<Wow>.` now round-trips (`trip: ok edge:interjection`): the gap is closed, only the move to a block is left. The inline copy is `docs/grammar/beginner/spans.md` line 205 (<code>y&lt;Wow&gt;.</code> in prose).
- `zazozon d[?azozon] vezuyol.` is `gap:noSpell unit:writingSpan`: the realizer writes the parser's own gloss `z-Azozon | d-CITE[?Azozon] | v-tell`, and that gloss does not spell back (the `?` inside `CITE[…]`). Inline at `docs/grammar/intermediate/tone-marks.md` line 259.
- `yrobal zahelan vrobal.` and `yrowal. zazozon vehohel.` are both `gap:noRule edge:interjection` *a reaction with its own frame*, raised at `interjectionGloss` (`src/realize/acts.ts` line 141): a number on `/y/` reaches the frame as `values: {number, marker, ending}` with no `root`, and the function takes only `root` and `ending`. Inline at `docs/grammar/intermediate/number-roles.md` line 133 (with `yrobal yel zahelan vrobal.` beside it) and `docs/grammar/advanced/special-values.md` line 311 (`#special-number-as-interjection`).
- A related item, `zazozon d[thevemem zalazun vowurol] vezuyol.` (the stance word moved after the subject inside a cite), now round-trips `ok` and was dropped.

**The change.**
1. In `interjectionGloss` (`src/realize/acts.ts` line 135), write a number interjection: when `frame.values` holds `number` (and `marker`), write the `/y/` number leaf the way the realizer writes a free number on another role letter (the number leaf helpers the number terms use; `npm run -s outline -- src/realize --exports` lists them), with the ending, instead of throwing. Keep the throw for any other extra value. If the leaf needs a new realizer or leaf entry, run `npm run realizer-tables -- --write`.
2. Make the gloss of a tone mark inside a cite spell: find why `spellGloss` refuses `z-Azozon | d-CITE[?Azozon] | v-tell` (`npm run -s realize -- spell 'z-Azozon | d-CITE[?Azozon] | v-tell'`), and make the cite's inner gloss spell a leading tone mark as it does outside a cite (the mark before the word's spelling, inside the bracket).
3. Move each example back to a `>` block in the page's usual shape (Ageben line, morph gloss, English), keeping the prose sentence that introduces it: `y<Wow>.` (spans.md, this one now, whatever happens to steps 1 and 2), `zazozon d[?azozon] vezuyol.` (tone-marks.md), `yrobal zahelan vrobal.` (number-roles.md, and `yrobal yel zahelan vrobal.` if it round-trips too), and the `/y/` cheer examples of special-values.md `#special-number-as-interjection`. Move only the examples whose `realize -- view` trip is `ok` after steps 1 and 2; leave a still-failing one inline and say so in the plan's report.
4. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`).

**Files:** `src/realize/acts.ts` (and the number leaf helper it calls), the gloss-spelling code `spellGloss` reaches for cites, their tests (`src/realize/*.test.ts`), `docs/grammar/beginner/spans.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/advanced/special-values.md`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'y<Wow>.' 'zazozon d[?azozon] vezuyol.' 'yrobal zahelan vrobal.' 'yrowal. zazozon vehohel.'` prints `trip: ok` for each; `npm test -- src/realize` passes with a case for a number interjection and one for a tone mark inside a cite; `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass after `--lower`; `npm run build` passes (the `docs/grammar/` edits); `npm run verify -- --changed` passes.

## Part 2: realizer-gap-word-shapes

Give the realizer a rule for a hyphenated name (a mid-word `x`), and move the numeric-derivation examples whose gap has closed back to `>` example blocks.

This story waits on `simplify-numbers-prefix-rule`, which rewrites `numeric-derivation.md` and may drop or respell these examples: the planner checks which of the four sentences still stand on the page before it moves any.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-02 (`grammar-newcomer-rewrite.md` P25): "a name with a mid-word `x` has no realizer rule: `zanaxalazun vezuyol.` on initials.md is kept inline as the bare title, since a block raised `claim`; once the rule exists, move it back to a block."
- 2026-12-02 (`grammar-newcomer-rewrite.md` P26): "numeric-derivation.md's `druwudoxabewom`, `dramowaxaram`, `drumowaxaram` and `drabawaxazulam` sentences are kept inline: as blocks they raised `claim` 5 → 9. Once the realizer handles them, move them back to blocks."

**State at the refill (2026-12-08)**, from `npm run -s realize -- view`:
- `zanaxalazun vezuyol.` is still `gap:noRule claim` *a name of several parts*, raised at `thingLeaf` (`src/realize/terms.ts` line 150): a named term is written only when its stem has one part. The bare title `zanaxalazun` is inline at `docs/grammar/advanced/initials.md` line 20.
- All four numeric-derivation sentences now round-trip (`trip: ok slot:newMember`): `zazozon druwudoxabewom vayebel.` (`docs/grammar/advanced/numeric-derivation.md` line 239), `zazozon dramowaxaram vayebel.` (line 361), `zazozon drumowaxaram vayebel.` (line 363), `zazozon drabawaxazulam vayebel.` (line 579), all inline. Only their move to blocks is left.

**The change.**
1. In `thingLeaf` (`src/realize/terms.ts` line 150), write a named term whose stem has several parts as the hyphenated name: its roots joined by `x`, ending `-n`, glossed as the parser glosses `zanaxalazun` (check with `node scripts/parse.mjs --check-lexicon 'zanaxalazun vezuyol.'` and write that gloss), instead of throwing.
2. Move `zanaxalazun vezuyol.` into a `>` block on initials.md beside the prose that names the title, once its trip is `ok`.
3. Move each numeric-derivation sentence that still stands after `simplify-numbers-prefix-rule` back to a `>` block in the page's usual shape (Ageben line, morph gloss, English), keeping the sentence that introduces it, after checking its trip is still `ok`.
4. Lower the ratchets for the new `ok` trips (`npm run round-trip -- --lower`, `npm run round-trip -- --variants --lower`).

**Files:** `src/realize/terms.ts`, its test under `src/realize/`, `docs/grammar/advanced/initials.md`, `docs/grammar/advanced/numeric-derivation.md`, `src/round-trip/round-trip-ratchet*`, `src/round-trip/variant-ratchet*`.

**Definition of Done:** `npm run -s realize -- view 'zanaxalazun vezuyol.' 'zazozon druwudoxabewom vayebel.' 'zazozon dramowaxaram vayebel.' 'zazozon drumowaxaram vayebel.' 'zazozon drabawaxazulam vayebel.'` prints `trip: ok` for each (for the ones still on the page); `npm test -- src/realize` passes with a case for a hyphenated name; `npm run round-trip -- --check` passes after `--lower`; `npm run build` passes (the `docs/grammar/` edits); `npm run verify -- --changed` passes.
