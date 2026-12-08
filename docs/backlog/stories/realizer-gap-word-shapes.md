---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "simplify-numbers-prefix-rule"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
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
