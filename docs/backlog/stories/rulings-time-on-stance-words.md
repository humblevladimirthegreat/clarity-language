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
  "size": 3,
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

**The change.** Written for the user's picks (2026-12-20).

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The survey** (decisions 1 and 3, a check). List every `/th/` and `/h/` word outside the allowlist that the parser now takes with a signed time measure, a digitless offset, an offset of zero or a date in its `/b/`: the six of the table (MIRATIVE `themem`, the phase word `havem`, the sake word `thudathum`, the say word `hwuvam`, *because* `thahum`, the numeric-prefix `/th/` word `th+70`), the condition hinges (`thohem`, `thebem`, `thewum`, `thohel`, `thebel`), *so that* (`thovam`, `thoval`), *although* `thezem`, and any other host the row's slots reach (read them off the parser, not from this list). For each, read its owning section's agent summary and count its `/b/` uses with one batched `node scripts/find.mjs` run. Name in the phase report each word whose page gives its `/b/` a time reading, which joins the allowlist, and each whose page reads a date there (*because* `thahum`'s named event is the one to check), which keeps its date.
3. **The offset row** (decisions 1 and 2). Turn `offsetHost` (`src/grammar/knowing/core.ts:204-245`: comment, slots, advice and message, which names only "MAY, NOTIONAL, RESIDUE and FORMER") from a list of refused words into an allowlist: a signed time measure, `blral`, `blrul` or an offset of zero in the `/b/` of a `/th/` or `/h/` word is refused unless the word is a channel, PLAN, stance as-of `thenam` / `thunom` (`asOfOffset`, `src/grammar/relations/as-of.ts:472`) or a time hinge (left to `hingeOffsetWarrant`, `core.ts:321`), plus any word the survey adds. If the row shape cannot say *every word but these*, add the shape rather than a slot per word. Its sites are `src/parse/enforce-structure.ts:226-230` and `enforceBars`. Reword the message to the rule: an offset from now goes only on a channel word, PLAN, a stance as-of or a warranted time hinge. Reject witnesses: one per word of the table but the speaker attitude, which is refused already, plus `zazozon vowurol thohem blugorum grugel.`, `zazozon vowurol thoval blral.` and `zazozon havem blral vowurol.`; the channel, PLAN, as-of and hinge accept witnesses keep passing.
4. **The date** (decision 3). Give MAY and NOTIONAL the date as a dating detail, as PLAN's date is read (accept witnesses `zazozon thomam bl_#22,7 vowurol.` and `zazozon theyum bl_#22,7 vowurol.`, with the dating detail in the reading). Add a row beside `offsetHost` that refuses a date in the `/b/` of RESIDUE, FORMER and every other `/th/` or `/h/` word outside the hosts that keep dates: the channels, PLAN, MAY, NOTIONAL, the time hinges, the as-of words, and any word the survey found a date reading for. Reject witnesses `zazozon haram bl_#22,7 vowurol.`, `zazozon helam bl_#22,7 vowurol.`, `zazozon themem bl_#22,7 vowurol.`, `zazozon havem bl_#22,7 vowurol.`, `zazozon vowurol thudathum bl_#22,7.` and `zazozon vowurol thohem bl_#22,7.`; accept witnesses `zuwen thagom bl_#22,7 vudurul.`, `zazozon vowurol harum bl_#22,7.` and `zazozon thenam bl_#22,7 vowurol.`.
5. **The date exponent** (decision 4). A reserved row beside `number.reserved.dateSpecial` (`src/grammar/numbers/special-values.ts:171`) refusing any exponent with digits on the date marker `roe`, whatever the date's fields. Reject witnesses `zazozon g_#5e3 vayebel.`, `zazozon g_#0e3 vayebel.`, `zazozon vayebel h_#22e3.`, `zazozon vayebel h_#22,7e3.` and `zazozon thebam bl_#22,7e3 vowurol.`; accept witness `h_#22,7 zazozon vowurol.`. One clause on `docs/grammar/advanced/special-values.md#special-values` beside the digitless case: a date takes no exponent, with digits or without.
6. **The pages** (decisions 1 to 3). In `docs/grammar/intermediate/dated-channel.md#counting-from-now`, state the rule once as the allowlist, in D-10's terms (an offset from now goes only on a channel word, PLAN, a stance as-of, or a time hinge with its warrant; on any other stance word it is not a sentence), in place of the word-by-word "take no offset" list (line 227). Widen the date sentence (line 237, and the section's agent summary) to say that a date after MAY or NOTIONAL dates the event, and that RESIDUE, FORMER and the other stance words take none. On each refused word's own section, one clause where its `/b/` is taught, where it has one: `docs/grammar/intermediate/mirative.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/permission-consent.md` (the say word), `docs/grammar/intermediate/because-and-iff.md` (the condition hinges and *because*), `docs/grammar/beginner/dependents.md#so-that` (and `#hinges` if the survey finds *although* `thezem` takes one), `docs/grammar/advanced/numeric-derivation.md`. Check the links with `npm run -s lint:forward-links`.
7. **The records.** Extend D-10 in `docs/meta/design-decisions.md` with the allowlist and the date refusal, each with its reason: an offset dates a claim and needs a channel to say how you know; RESIDUE and FORMER do not locate time; the other words name no time for a date to fill. In `docs/meta/unassigned-reserved.md`, a closed entry for the offset and date refusals (citing D-10), and an open entry for the date exponent beside the `number.reserved.dateSpecial` entry.
8. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/knowing/core.ts`, `src/parse/enforce-structure.ts`, `src/grammar/numbers/special-values.ts`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/beginner/dependents.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`; the row-shape code under `src/grammar/` if step 3 adds a shape.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
