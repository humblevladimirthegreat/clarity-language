---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-job-role-letters-close",
    "realizer-follow-ups-2026-12-22"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user three rulings, on which hosted joins get a binder frame and on the gloss shape of a rank with a digitless exponent, then makes each ruling a change with its page.

`simplify-joins-front-joins` and `simplify-joins-adjective-swap` also name `src/parse/scope.ts` or `list-structure.md`; this story does not wait on them, since by the user's word of `4954d2b26` nothing outside that epic waits on its stories.

**Ideas:**

- `hosted-join-binders.md`, *Binder frames for every hosted join*:

  > A join word that a hinge or a relation hosts gets a `joinSeries` binder frame only when it is on `-l` with no items. `hostedJoin` (`src/parse/scope.ts:469`) returns undefined for a word with `hosted.boundJoin`, a hook, or any ending but `-l`, and the clause's loop over its units' hosts (line 602) makes a binder only from what it returns. A role phrase's join gets a binder whatever its ending (the loop over `unit.coord.parts` at line 609). Three hosted cases therefore bind nothing:
  >
  > - a hosted `-r` join in a binder series (`blur`);
  > - a hosted join with an amount;
  > - a `boundJoin` list with items.
  >
  > The comment on `hostedJoin` (lines 464-468) ties the `-l`, no-items case to the plain adjectives after it being the join's shared words, so widening the test changes more than the binder: it may change which words count as shared.

- `rank-exponent-gloss-clash.md`, *Two ranks that share one gloss*:

  > Two different numbers gloss the same. A rank with the digitless exponent `e` over `2,3` (`g#2,3e`) and a rank from the end over `e-2,3` (`g#-e-2,3`) both gloss `g-#-e-2,3`, as `node scripts/parse.mjs 'zodozelx g#2,3el vehohel.' 'zodozelx g#-e-2,3l vehohel.'` shows (both `[z-dog-x | g-#-e-2,3] | v-sit`). The glosser cannot be inverted for the pair: the realizer can write only one word back for that gloss, and `npm run realize -- spell 'g-#--e-2,3'` (the gloss of the rank from the end before the rank labels changed; the pair then glossed as `g#2,3e` and `g#e-2,3`) is now `gap:noSpell`.
  >
  > The cause is the fallback of `markedBodyLabel` (`src/parse/morph-gloss-labels.ts:476`): with a digitless exponent, it joins marker, exponent and body with hyphens (`[marker, exp, body].join("-")`), so the exponent goes before the body. The rank lines just above it (`#${body}` and `#-${body}`, with no hyphen after the marker, so a rank never reads as one from the end) apply only when there is no exponent.

**State at the refill (2026-12-22):**

- *The hosted joins* still hold. `hostedJoin` is now `src/parse/scope.ts:483` (lines 478-487, its comment at 478-482), and its test is unchanged; the binder loop is lines 616-621 (``frame(`joinSeries:${series}`, join)`` at `:620`), and the role phrase's loop over `unit.coord.parts` is lines 624-632. No page says why a hosted join binds only on `-l`. Loose `node scripts/find.mjs` sequences gave 18 candidates for a hosted `-r` join and 7 for one with an amount, but the hits read are the fill-ask `blar` after `hewem` and `/z/` joins with a count (`zubobal hodaxol zol gral.`), not hosted joins; no page example of the three cases was found.
- *The rank glosses* still hold. The fallback is now `src/parse/morph-gloss-labels.ts:540-541` (``if (job === "rankFromEnd" && !exp && body) return `#-${body}`;``, then `[String(stem.marker), exp, body].filter(Boolean).join("-")`). `node scripts/parse.mjs` glosses `zodozelx g#2,3el vehohel.` and `zodozelx g#-e-2,3l vehohel.` both as `[z-dog-x | g-#-e-2,3] | v-sit`, while the ranks with no exponent keep the marker whole: `g#2,3l` → `g-#2,3`, `g#-2,3l` → `g-#-2,3`. `npm run realize -- spell 'g-#-e-2,3'` spells only `g#-e-2,3`. No doc example uses a digitless exponent on a rank with a digit body (the 26 ranks with a digitless exponent are special values such as `#e`, `#0e`), so no doc gloss should move (inference, medium).

## Open decisions

1. **Which hosted joins bind.** A hosted join word gets a `joinSeries` binder frame only on `-l` with no items, where a role phrase's join gets one whatever its ending; a hosted `blur` points back, so a binder on it may bind twice.
   - (a) Bind all three cases as a role phrase does: a hosted `-r` join, one with an amount, and a `boundJoin` list with items.
   - (b) Bind the amount and item-list cases, and leave `-r` to its point-back.
   - (c) Bind none, and say on the joins pages why a hosted join binds only on `-l`.

   **Class:** review later, Meanings.
   **Recommendation (low):** (b), since a point-back already names its referent. No example on the pages settles any of the three.
   **Settled by:** `npm run engine-diff -- --diff` under (a), read against `list-structure.md`: a hosted `-r` join that binds twice there, or a reading no page teaches, rules out its case.
2. **The shared words stay on `-l` with no items.** The comment on `hostedJoin` ties that case to the plain adjectives after the join being its shared words, which an item list or an amount would take.
   - (a) Yes: split `hostedJoin` into a binder test and a shared-words test, the second kept as today.
   - (b) No: widen both together.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a), since the binder and the shared words are two questions, and widening the shared words would change which words a join shares on pages that teach the `-l` case.
3. **The gloss of a digitless exponent on a rank.** The fallback joins marker, exponent and body with hyphens, so a rank with the exponent `e` and a rank from the end gloss alike, and the realizer can spell only one of them back.
   - (a) The exponent after the body, as written: `g#2,3e` glosses `g-#2,3-e`, and the rank from the end keeps `g-#-e-2,3`.
   - (b) The order kept and the hyphen after a rank marker dropped: `g-#e-2,3` against `g-#--e-2,3`.
   - (c) The rank-from-end marker spelled as a word: `g-from-end-e-2,3`.

   **Class:** review later, Meanings.
   **Recommendation (low):** (a). It follows the written order of the word, and the ranks with no exponent already keep the marker whole with the body (`g-#2,3`, `g-#-2,3`), so (a) only adds `-e` after them; the pages have no rule for this shape, and the user owns the gloss shapes the pages show.
   **Settled by:** the user's call on the gloss shape, stated in `docs/meta/glosses.md`.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The binders** (decisions 1 and 2). Split `hostedJoin` (`src/parse/scope.ts:478-487`) into a binder test and a shared-words test. The binder test gives a hosted join word in a binder series (`binderSeries`, near line 616) its `joinSeries:<series>` frame for an amount and for an item list, as the role phrase's loop does (lines 624-632); the shared-words test keeps the `-l`, no-items case of the comment at 478-482. Bring the join rows in `src/grammar/joins/lists.ts` (the `joinSeries` and `binderSeries` rows) in line, with an accept witness for each case that binds. Read each case's reading in `npm run engine-diff -- --diff` against `docs/grammar/intermediate/list-structure.md`, and say there, in the section on what a list word reaches, that a hosted `-r` join binds by its point-back. Under (a), the `-r` case binds too; under (c), no code change, only the sentence on why a hosted join binds only on `-l`.
3. **The rank gloss** (decision 3). In `markedBodyLabel`'s fallback (`src/parse/morph-gloss-labels.ts:540-541`), keep a rank's marker whole and put a digitless exponent after the body, so `g#2,3e` glosses `g-#2,3-e`. Make the realizer's gloss reader (`spellGloss`, `src/realize/realize.ts:101`, through `spelledGloss` and `glossToAgeben` in `src/parse/gloss-inverse.ts`) take the new shape back, so `npm run realize -- spell` spells both glosses. State the shape in `docs/meta/glosses.md`, where morph glosses of number words are given. Under (b) or (c), the shape that option names.
4. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/parse/scope.ts`, `src/grammar/joins/lists.ts`, `docs/grammar/intermediate/list-structure.md`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-inverse.ts`, `src/realize/realize.ts`, `docs/meta/glosses.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
