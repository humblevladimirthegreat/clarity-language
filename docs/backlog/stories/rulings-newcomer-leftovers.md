---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle what the newcomer rewrite left: the `oem` range reading (open decision 1, the user's), and the side findings it logged without planning. From the idea `newcomer-rewrite-leftovers.md` (2026-12-03). The plan `newcomer-rewrite-leftovers.md` (P1 to P6, 2026-12-03) carried out what `grammar-newcomer-rewrite.md` logged in its P22 to P35, with the user's decisions of 2026-12-03 (Q1 to Q19, all as recommended); each reading now lives on its grammar page, `design-decisions.md` and `unassigned-reserved.md`, and the git log holds the plan. The research files that found the side findings (`r14.md`, `r17.md`, `u3.md`, `u4.md`) are in the git history under `docs/proposals/run-state/newcomer-rewrite-leftovers/`. Not ready until the user settles open decision 1.

**Design authority:** `ranges.md#ranges` and `ranges.md#number-ranges`, `open-ranges.md` (the `oem` reading); and the forms each item below names, on its owner page: `fill-ask-jobs.md` (short replies), `say-reasons.md`, `as-of.md`, `notional.md`, `joins.md`, `special-values.md`, `numeric-derivation.md`, `verb-and-stance-joins.md`; code `src/parse/`, `src/realize/`, `src/parse/morph-gloss-labels.ts` (`fenceJoinLabel`), `src/parse/gloss-inverse.ts`, `src/parse/sentence-build.ts` (`verbalDependentIn`), `src/grammar/numeric-prefixes.ts`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

**Carried from the idea, for the user to look over** (already shipped by the plan, no work here): the sentence P3 added to `joins.md#right-close` (*The same goes for nouns: …*); `terminology.md`'s *Cross-role recast* retitled *Resuming in a different role* (P4); in P6, `root-tails.md`'s Practice item 3 is *Azozon finds the shop hastily.* (`zazozon vumewel dawahal hadurom.`), keeping *shop* as an object so its word-bank row stays used (autonomous, writing), and `stance-bars.md`'s held-bar example `zanal theyomalazun thalom zuol garolem.` stands inline until the realizer remakes it (logged in `TODO.md`).

## Items

1. **`oem` as the when-unsure default for an end** (F32 (2)): open decision 1, below. Once it is settled, the ruling lands on the range rows and pages.
2. **Four doc examples leave a tone mark unread** (the reader's `edge:tone`, *unplaced*; `r17.md`, the reader cross-check). Not looked into. Ruling by what the owner finds: settling rule 6 where a page teaches the mark's reading, `no-reading` where none does.
3. **`om` + `/b/` as a short reply** (`r14.md` item 2). `zodozel veruvol. om bazozon.` parses, and the reader adds the reply to the sentence before as a place detail, though the one-sentence form is refused and the gloss is *used by*. `fill-ask-jobs.md#short-replies` was not read for it. Ruling: `page-wins` if the short-replies rule rules it out, `rule-covers` with its reading if a taught rule gives it one, else `no-reading`.
4. **A feeling that is itself hypothetical** (*I'd be sad if Alazun left*) has an owner form, `thunom` (`as-of.md`), that `say-reasons.md` does not show (`r14.md`, *Needs the user*, 3). `thawethumam thunom blarl zalazun vudurul.` parses. Ruling: `rule-covers`: `say-reasons.md` shows the owner form, adding no form (the recipe track's rule).
5. **A feeling word and NOTIONAL in one clause.** No page says what the pair means, in either order, and the reader goes by text order (`r14.md`, routes 1 to 3). Ruling: `meaning` (settling rule 2), *flagged*: the owner page says what the pair means, and the reader follows it.
6. **A phrase hosted by a hook far from the phrase it goes with** (`r17.md`, *Limits*). The 243 such repeats in the docs all read cleanly. Ruling: settling rule 6 if a page states a limit the engine leaves out; if no page does and the reader reads them all, the owner records *no difference* in the handoff and changes nothing.
7. **Two-vowel `-rn` on `/x/` still leaks** (PS1, P3): `zazozon vayebel xaorn zalazun vehohel.` parses as a clause join, `x-in-order` (on `/ɡ/`, `/h/`, `/th/` and `doern` the one-per-role check now rejects it). Ruling: `page-wins` (settling rules 1 and 4): the one-per-role check rejects it on `/x/` too, under that check's id. Breakage: `node scripts/find.mjs --word 'role=x,ending=rn,series=..' --count`: 0.
8. **`fenceJoinLabel` mis-glosses** (PS1): `src/parse/morph-gloss-labels.ts` glosses every `-rl` / `-rm` of a series outside a, e, o, u (`blaerl`, `blaorl`, …) as `bl-that-clause`, though none opens a clause, so a mis-shaped gloss can round-trip through one. The idea marked rejecting them as the user's (restricting the language); under this audited epic it is not on the blocking list. Ruling: `no-reading` (settling rule 3): the forms are reserved `open` with reject witnesses, and the gloss names no clause.
9. **A stray closer with no close-all before it** (`d[ azozon ] ]`) keeps a raw grammar error. Ruling: settling rule 4: the rejection takes the id and message of the fence row that owns it.
10. **The `manyDigits` slot** (NM1, P3): `u4.md` § 46.2 asks whether the row's slot (`digits: { min: 2 }`, `src/grammar/numeric-prefixes.ts`) leaves label bodies out; unchecked. The owner probes it and rules by settling rule 1 or 6 as the probe shows.
11. **`special-values.md#zero-exponent`** tables use *OoM −1* before the gloss that explains it. A wording fix on the page: the gloss comes first.
12. **The F46 (2) sentence on `numeric-derivation.md`** carries no link: the recommended one to `#label-code-sense` points forward on the same page. The owner checks it with `npm run -s lint:forward-links` and adds it only if the lint allows it.
13. **RN1's side findings (P1).** `src/parse/gloss-inverse.ts` still indexes `vaon` under `v-confirm` through its `{ dependentVerb: true }` context (nothing writes it, since the realizer filters on `rn$`): the entry goes. The `stacked` branch of `verbalDependentIn` in `sentence-build.ts` looks unreachable: the owner proves it unreachable and removes it, or gives it a test. `voern` parses as `v-equal-rank` (`oe` is not a named series): `no-reading`, reserved `open`. `zazozon vurn vehohel.` is rejected despite `IMPLIED_SUBJECT_SERIES` (older than the plan): the owner rules by the page that teaches implied subjects (`page-wins` or `rule-covers`).

Not this story's work, by the idea: HB1's held bar (P6) has no construction id, since a holder word folded into a PLAN or WANT bar reuses `slot:bar` and `xFamily:holder`, so `find.mjs` cannot search for it by id; the idea's advice is to add a `reading.*` id, as CV2 did for covarying, only when a search needs it. Its note that `src/interpret/read.test.ts` was past the 1500-line ceiling no longer holds (1386 lines on 2026-12-15).

## Definition of Done

- The `oem` reading the user settles is stated on the range rows, `ranges.md#ranges` says it, and `open-ranges.md` follows it.
- Each of items 2 to 13 is settled as its ruling says, on its row with the page and the engine changed to match, or recorded in the handoff as *no difference* where item 6 or 10 finds none.
- Each ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Does `oem` leave open whether an end is in?** The recommendation that `oem` is the when-unsure default for an end held only if `oem` reads as leaving open where the range stops. `ranges.md#ranges` says only *`-m` makes the ends soft, so the range is roughly A through B*, and `#number-ranges` sets `oem` (soft ends) against `uem` (*not quite 5*), which reads more like `oem` still taking its blurred ends in. `open-ranges.md` already has `zrazal oem zrawal` *about 5 or more*; only the when-unsure sentence is missing. Options: (a) `oem` leaves open whether the end is in, and `ranges.md#ranges` gains *when you aren't sure whether an end is in, use `oem`: soft ends leave open exactly where the range stops*, and `open-ranges.md` uses it; (b) `oem` takes its ends in, so there is no neutral form and no default; (c) default to `oel`, which claims the end is in. **Recommendation:** (medium) settle one clause on `ranges.md`, *does `oem` leave open whether the end itself is in?*; if yes, (a), else (b). Left to the user at the user's word of 2026-12-15.
