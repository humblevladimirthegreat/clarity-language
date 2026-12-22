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

**Research (2026-12-22),** by probes with `node scripts/parse.mjs` and `node scripts/reading.mjs`:

- *No hosted `-r` join can bind.* The binder series are `ua` and `uo` alone (`src/grammar/forms/binder-series.ts`), and `bluar` / `bluor` do not parse (joins.md#unspecified-member-r-phrase). `blur` is the `u` series, which binds in no role either: `zezahol zur vowurol.` gets `slot:newMember`, not a `joinSeries` frame. The `-r` case leaves the story. (Under a relation or a hinge no hosted noun gets `slot:newMember`, `blur` or plain `blohahal`; under a hook both do. That is a wider question than this story's.)
- *An amount gets a binder that hosts nothing.* `zohahal gaen blual gragel.` gets `joinSeries:everythingBut` on `blual` with no hosted term: `hostedJoin` does not test the amount, but `src/interpret/read-terms.ts:480` does, and reads `blual` as a plain head with an amount detail, the adjectives after it plain details too (`zohahal gaen blual gragel gazurom.`). In a role phrase the count is a shared word: `zual gragel vowurol.` reads `list zual() shared kind … gragel`. On a time hinge a count is a signed offset and is refused (`zazozon herom blual gragel vowurol.`), so only relations and the other hinges host this case.
- *An item list binds under a hook, not under a relation or a hinge.* `zazozon vowurol el blohahal blual.` binds `list blual(blohahal)`, since a hook's landmark is read as a role phrase; `zohahal gaen blazozon blual.`, `zazozon gewem blezahol blual.` and `zazozon herom blohahal blual vowurol.` bind nothing. No adjective can follow a hosted item list (`closedTail`, `src/parse/grammar/modifier-rules.ts:321`): `zohahal gaen blazozon blual gazurom.` reads `gazurom` on the subject. So the shared-words test is not at issue for item lists.
- *Writing the gloss as `g-#e-2,3` would clash again:* `g#e-2,3l` already glosses `g-#e-2,3`. The same fallback also breaks `g#-3el`: it glosses `g-#--e-3.short`, which the realizer reads back as `g#-e-3`, a word the parser refuses as a special value. Spoken and written forms both put the digitless exponent after the body (`grobawal`, `g#2,3e`).

## Open decisions

1. **A hosted item list binds.** A join with items that a relation or a hinge hosts gets no binder frame, where the same list binds as a role phrase and as a hook's landmark.
   - (a) Bind it: a hosted `boundJoin` whose join is in a binder series gets its `joinSeries` frame, hosting the list term.
   - (b) Leave it unbound, and say on the joins pages why a join a relation or a hinge hosts binds only with no items.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). The comment on `hostedJoin` reads a hosted join as the list it is in a role, and the hook landmark already binds; no page gives a reason for a relation or a hinge to differ.

   **User decision (2026-12-22):** (a). The comment on `hostedJoin` reads a hosted join as the list it is in a role, and the hook landmark already binds; no page gives a reason for a relation or a hinge to differ.

2. **A count after a hosted join with no items.** In `gaen blual gragel` the count is the hosted amount, and the binder frame hosts nothing; after `zual` in a role the same count is a shared word.
   - (a) A shared word, as after `zual`: the list term holds the count and any adjectives after it as its shared words, and the binder hosts the list.
   - (b) An amount, as today, with the empty binder dropped so the scope stage and the interpreter agree.

   **Class:** review later, Meanings.
   **Recommendation (low):** (a), since the same words should read alike in a role and hosted, which is the rule the comment on `hostedJoin` states. No page teaches a count after a join with no items, in either place.
   **Settled by:** `npm run engine-diff -- --diff` under (a), read against `docs/grammar/intermediate/list-structure.md` and `joins.md#everything-ua`: a reading of `zual gragel` that the pages contradict would rule it out.

   **User decision (2026-12-22):** (a), since the same words should read alike in a role and hosted, which is the rule the comment on `hostedJoin` states. No page teaches a count after a join with no items, in either place.

3. **The gloss of a digitless exponent on a rank.** The fallback writes marker, exponent and body with hyphens, so `g#2,3el` and `g#-e-2,3l` both gloss `g-#-e-2,3`, and `g#-3el` glosses `g-#--e-3.short`, which the realizer misreads.
   - (a) The exponent after the body, after a hyphen: `g-#2,3-e`, `g-#-2,3-e`, `g-#-3-e.short`.
   - (b) The written shorthand, as a rank with no exponent already glosses (`g-#2,3`): `g-#2,3e`, `g-#-2,3e`, `g-#-3e.short`.
   - (c) The rank-from-end marker as a word, as the ordinals spell it (`g-2nd-from-end`): `g-2,3e-from-end`, the ranks from the end with no exponent changing with it.

   **Class:** review later, Meanings.
   **Recommendation (low):** (b). It follows the written and spoken order, adds no hyphen the word lacks, and extends the rule a rank with no exponent already keeps; no other word was found to gloss `#2,3e` or `#2,3-e`.
   **Settled by:** the user's call on the gloss shape, stated in `docs/meta/glosses.md`.

   **User decision (2026-12-22):** (b). It follows the written and spoken order, adds no hyphen the word lacks, and extends the rule a rank with no exponent already keeps; no other word was found to gloss `#2,3e` or `#2,3-e`.

## The change

Written for the recommended picks.

1. **The binders** (decisions 1 and 2). Make the scope stage (`hostedJoin`, `src/parse/scope.ts:478-487`, and the binder loop at 616-621) and the interpreter (`src/interpret/read-terms.ts:478-495`) read a hosted join as a role phrase reads it:
   - an item list: a hosted `boundJoin` whose join is in a binder series (`binderSeries`) gets its `joinSeries:<series>` frame on the join word, hosting the list term `read-terms.ts` builds for it, as the hook landmark's path does (lines 624-632);
   - a count after a join with no items: drop the `hosted.amount` exclusion at `read-terms.ts:480` and read the amount, with the adjectives after it, as the list's shared words (`sharedDetails`), so the binder `scope.ts` already makes hosts the list. Bring the shared words in `src/parse/resolve.ts:1004-1008` in line.

   Update the comment on `hostedJoin`. Bring the binder rows (`joinSeries:everythingBut` in `src/grammar/joins/clauses.ts`, `joinSeries:rankLess` in `src/grammar/joins/structure.ts`) and the join rows in `src/grammar/joins/lists.ts` in line, with accept witnesses `zohahal gaen blazozon blual.` and `zohahal gaen blual gragel.`. Read each case in `npm run engine-diff -- --diff` against `docs/grammar/intermediate/list-structure.md`, and say there, where a page says less, that a join a relation or a hinge hosts binds as it does in a role.
2. **The rank gloss** (decision 3). In `markedBodyLabel` (`src/parse/morph-gloss-labels.ts:519-543`), let the rank and rank-from-end lines take a digitless exponent after the body, as it is written: `g#2,3el` → `g-#2,3e`, `g#-2,3el` → `g-#-2,3e`, `g#2,3e-l` → `g-#2,3e-`, `g#-3el` → `g-#-3e.short`. Make the realizer's gloss reader (`spellGloss`, `src/realize/realize.ts:101`, through `spelledGloss` and `glossToAgeben` in `src/parse/gloss-inverse.ts`) take the new shape back, so `npm run realize -- spell` spells a sentence's gloss with each of these words back to its word. State the shape in `docs/meta/glosses.md`, in the bullets on number words.
3. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/parse/scope.ts`, `src/interpret/read-terms.ts`, `src/parse/resolve.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/joins/structure.ts`, `docs/grammar/intermediate/list-structure.md`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-inverse.ts`, `src/realize/realize.ts`, `docs/meta/glosses.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
