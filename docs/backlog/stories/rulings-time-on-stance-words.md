---
{
  "epic": "agent-ideas.md",
  "after": [
    "engine-follow-ups-2026-12-17",
    "simplify-joins-adjective-swap",
    "simplify-joins-front-joins"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user what a time in the `/b/` of a stance word means (a signed offset on a word that is no channel, a date after MAY and its kin, a digit exponent on a date), then makes each ruling a row change with its page.

All three ideas meet one gap: no general rule says what a time measure or a date hosted on a `/th/` or `/h/` stance word means, so `offsetHost` grows a slot per case. Decision 1 is that rule; the others follow from it.

**Ideas:**

- `signed-offset-on-other-words.md`, *A signed offset on a word that is no channel*:

  > `dated-channel.md#counting-from-now` says a dated claim always says how you know it, and D-10 puts every offset from now on an evidential, a forecast or a PLAN. The parser still takes a signed time measure in the `/b/` of other `/h/` and `/th/` words that are no channel, and gives it no reading a page teaches:
  >
  > | Sentence | Word | Parse |
  > |----------|------|-------|
  > | `zazozon themem blugorum grugel vowurol.` | MIRATIVE | `z-Azozon \| [th-MIRATIVE \| [bl-hour \| g-minus-three]] \| v-walk` |
  > | `zazozon havem blugorum grugel vowurol.` | a phase word | `z-Azozon \| [h-already \| [bl-hour \| g-minus-three]] \| v-walk` |
  > | `zazozon theguyom blugorum grugel vowurol.` | a speaker attitude | `z-Azozon \| [th-hope \| [bl-hour \| g-minus-three]] \| v-walk` |
  > | `zazozon vowurol thudathum blugorum grugel.` | a sake word | `z-Azozon \| v-walk \| [th-sake-unmet-modifiable \| [bl-hour \| g-minus-three]]` |
  > | `zazozon hwuvam blugorum grugel vowurol.` | a say word | `z-Azozon \| [h-episode-event-ALLOW-said \| [bl-hour \| g-minus-three]] \| v-walk` |
  > | `zazozon thahum blugorum grugel vowurol.` | *because* | `z-Azozon \| [th-because \| [bl-hour \| g-minus-three]] \| v-walk` |
  > | `zazozon th+70 blugorum grugel vowurol.` | a numeric-prefix `/th/` word (keyed `slot:th`, outside `offsetHost`'s speaker-attitude slot) | `z-Azozon \| [th-70-percent-likely \| [bl-hour \| g-minus-three]] \| v-walk` |
  >
  > A learner who writes one of these gets no error and no dated claim.

- `page-rulings-2026-12-18.md`, *Six rulings the pages leave open*, its case 1 (cases 3 and 4 went to `rulings-knowing-channels.md`, 5 and 6 to `rulings-placement-and-cites.md`, and case 2 was stale):

  > 1. **A date after MAY, NOTIONAL, RESIDUE or FORMER.** `zazozon thomam bl_#22,7 vowurol.` (an accept witness of the row `offsetHost`) parses as `[th-MAY | bl-_#22,7]`, and the reading holds the date only as the frame's hosted number: it dates nothing. `dated-channel.md:237` says a date goes after any channel word and after PLAN (`zuwen thagom bl_#22,7 vudurul.`), but says nothing of these four. The signed offset on the same words is the subject of `signed-offset-on-other-words.md`.

- `engine-readings-awaiting-rulings.md`, *Engine readings that wait on a ruling*, its item 3 (item 4 went to `rulings-zone-stance-words.md`, items 1, 2 and 6 to `rulings-replies-ability-restrictors.md`, item 5 to `rulings-bare-acts-and-questions.md`):

  > 3. **An exponent of digits on a date.** `zazozon g_#5e3 vayebel.`, `zazozon vayebel h_#22,7e3.` and `g_#0e3` parse and gloss (`g-_#5e3`), and the realizer cannot spell the gloss (`gap:noSpell`). No page says what an exponent scales in a date's fields; only the digitless exponent on a date is reserved (`number.reserved.dateSpecial`).

**State at the refill (2026-12-19):** the speaker-attitude row of the table is fixed: `zazozon theguyom blugorum grugel vowurol.` is refused under `offsetHost` (`92cca7b2e`, the slot at `src/grammar/knowing/core.ts:219`). The other six words still parse as the table shows, and so do the digitless forms (`zazozon themem blral vowurol.` → `[th-MIRATIVE | bl-later]`). `zazozon thomam blugorum grugel vowurol.` is refused (`offsetHost`), while `zazozon thomam bl_#22,7 vowurol.` parses as `[th-MAY | bl-_#22,7]` with no dating detail, which `zuwen thagom bl_#22,7 vudurul.` gets. `zazozon g_#5e3 vayebel.` parses as `[z-Azozon | g-_#5e3] | v-see` and the realizer gives `gap:noSpell`. Page text: `dated-channel.md#counting-from-now` (line 152) says "There is no bare *ago* word, so a dated claim always says how you know it"; no page says, word by word, what a signed `/b/` means on the six words; `special-values.md#special-values` reserves only the digitless exponent on a date.

**Open decisions:**

1. **Which words keep a signed time measure in `/b/`.** A sake word's `/b/` names whose stake it is (`thudathum blalazun`), and a say word's or a phase word's `/b/` may have a job on its own page. (a) Refuse it on every word but a channel word, a forecast and PLAN: one rule a learner can state, but it may break a `/b/` a page already uses. (b) Refuse it only where no page gives the word's `/b/` a time reading, word by word, after a survey (`npm run -s outline -- --summaries` on each owning section, then one `node scripts/find.mjs` count per word). **Recommended:** (b), medium: the page's sentence is about a claim's date, and a word whose `/b/` already has a job is a different case; the survey tells which words (a) would break.

   **User decision (2026-12-20):** (a), as an allowlist rather than a list of refused words: a signed time measure in `/b/`, zero and the digitless `blral` / `blrul` included, is kept only on a channel word, a forecast, PLAN, stance as-of `thenam` / `thunom` (D-10) and a time hinge under `hingeOffsetWarrant`, and is refused on every other `/th/` and `/h/` word. That closes the words named here and the ones the table missed: the condition hinges (`thohem`, `thebem`, `thewum`, `thohel` take `blugorum grugel` today), *so that* (`thovam`, `thoval blral`), and any word not probed. A `/b/` with a non-time job (a sake word's whose-stake noun) is untouched, since only a signed time measure is refused. The survey still runs, as a check: it names each word the allowlist newly refuses and confirms that no page gives that word's `/b/` a time reading; a page that does puts the word on the allowlist.

2. **Zero and the digitless forms.** Whether `blral`, `blrul` and an offset of zero count as offsets on these words, as they do on the four words `offsetHost` names now. **Recommended:** yes, high: the page gives *now* as an offset of zero.

   **User decision (2026-12-20):** Yes, as recommended: `blral`, `blrul` and an offset of zero count as offsets on these words, as on the four `offsetHost` names now, since the page gives *now* as an offset of zero.

3. **A date after MAY, NOTIONAL, RESIDUE or FORMER.** (a) It dates the event, as after a channel; (b) it is refused, as a signed offset on these words is (`offsetHost`); (c) each word gets its own reading. **Recommended:** (a) for MAY and NOTIONAL, whose act is still placed in time, and (b) for RESIDUE and FORMER, by decision 1's rule; low.

   **User decision (2026-12-20):** (a) for MAY and NOTIONAL: the date dates the event, as after a channel, since an absolute date needs no channel (D-10). (b) for RESIDUE and FORMER, which do not locate time. A date in the `/b/` of any other `/th/` or `/h/` word outside decision 1's allowlist and the hosts that keep dates now (time hinges, the as-of words) is refused too, unless the survey finds a page whose reading of that word's `/b/` a date fills (a candidate: *because* `thahum`, whose page reads a name there as a named event): today MIRATIVE, `havem`, `thahum`, `thudathum` and `thohem` all take `bl_#22,7` and date nothing.

4. **A digit exponent on a date.** (a) Reserve it beside `number.reserved.dateSpecial`; (b) rule what it scales (the year, the last field, the whole date). (a) gives a learner an error that names the rule; (b) gives a reading no example needs yet. **Recommended:** (a), medium.

   **User decision (2026-12-20):** (a), widened: one reserved row refuses any exponent with digits on the date marker `roe`, whatever the date's fields (`g_#5e3`, `g_#0e3`, `h_#22e3`, `h_#22,7e3`, `bl_#22,7e3` all parse today), beside `number.reserved.dateSpecial`, with an open entry in `unassigned-reserved.md`.

**The change.** Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The survey** (decision 1). For each of MIRATIVE `themem`, the phase word `havem`, the sake word `thudathum`, the say word `hwuvam`, *because* `thahum` and the numeric-prefix `/th/` word `th+70`, read its owning section's agent summary and count its `/b/` uses with `node scripts/find.mjs`; list each word whose page gives its `/b/` a time job. Under (a), skip the survey.
3. **The rows** (decisions 1 to 3). Widen `offsetHost` in `src/grammar/knowing/core.ts` (comment and slots at lines 204-220, the message at 225, which names only "MAY, NOTIONAL, RESIDUE and FORMER") to every word the survey left with no time job, with the zero and digitless forms (decision 2), and add a slot that refuses a date after RESIDUE and FORMER (decision 3). Its sites are `src/parse/enforce-structure.ts:226-230`. Give MAY and NOTIONAL the date as a dating detail, as PLAN's date is read. Add a reject witness per word and an accept witness for `zazozon thomam bl_#22,7 vowurol.`.
4. **The page** (decisions 1 to 3). In `docs/grammar/intermediate/dated-channel.md`, widen the "take no offset" list (line 227) and the date sentence (line 237, summary line 35) to say what a date after MAY and NOTIONAL dates and that RESIDUE and FORMER take none. Name the offset's place on each refused word's own section where it has one: `docs/grammar/intermediate/mirative.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/permission-consent.md` (the say word), `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/advanced/numeric-derivation.md`. Extend D-10 in `docs/meta/design-decisions.md` with the reason.
5. **The date exponent** (decision 4). Add a reserved row beside `number.reserved.dateSpecial` (`src/grammar/numbers/special-values.ts:171`) with reject witnesses `zazozon g_#5e3 vayebel.` and `g_#0e3`, and one clause on `docs/grammar/advanced/special-values.md#special-values` beside the digitless case. Under (b), a reading row and its realizer spelling instead.
6. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/knowing/core.ts`, `src/parse/enforce-structure.ts`, `src/grammar/numbers/special-values.ts`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/meta/design-decisions.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
