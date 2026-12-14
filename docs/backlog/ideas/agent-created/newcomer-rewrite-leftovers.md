# Newcomer rewrite leftovers: what is left

**Status:** IDEA, 2026-12-03. What shipped: the plan `newcomer-rewrite-leftovers.md` (P1 to P6, 2026-12-03) carried out what `grammar-newcomer-rewrite.md` logged in its P22 to P35, with the user's decisions of 2026-12-03 (Q1 to Q19, all as recommended); each reading now lives on its grammar page, `design-decisions.md` and `unassigned-reserved.md`, and the git log holds the plan. **For the user to look over:** the sentence P3 added to joins.md `#right-close` (*The same goes for nouns: …*); terminology.md's *Cross-role recast* retitled *Resuming in a different role* (P4); in P6, root-tails.md's Practice item 3 is *Azozon finds the shop hastily.* (`zazozon vumewel dawahal hadurom.`), keeping *shop* as an object so its word-bank row stays used (autonomous, writing), and stance-bars.md's held-bar example `zanal theyomalazun thalom zuol garolem.` stands inline until the realizer remakes it (logged in `TODO.md`).

**Related:** [ranges.md](../../../grammar/intermediate/ranges.md), [open-ranges.md](../../../grammar/advanced/open-ranges.md), [say-reasons.md](../../../grammar/say-reasons.md), [stance-bars.md](../../../grammar/advanced/stance-bars.md), [`src/parse/`](../../../../src/parse/), [`src/realize/`](../../../../src/realize/).

## Problem

The plan left one reading open and logged side findings it did not plan. Each is a place where a learner meets a form no page reads, or a tool says something a page does not.

## Sketch

Settle the open question below on its owner page, then plan the side findings that still matter, a small unit each. The research files that found them (`r14.md`, `r17.md`, `u3.md`) are in the git history under `docs/proposals/run-state/newcomer-rewrite-leftovers/`.

## Open questions

- **F32 (2): `oem` as the when-unsure default for an end**. The recommendation held only if the owner reads `oem` as leaving open where the range stops. ranges.md `#ranges` says only *`-m` makes the ends soft, so the range is roughly A through B*, and `#number-ranges` sets `oem` (soft ends) against `uem` (*not quite 5*), which reads more like `oem` still taking its blurred ends in. open-ranges.md already has `zrazal oem zrawal` *about 5 or more*; only the when-unsure sentence is missing. Options: (a) `oem` leaves open whether the end is in, and ranges.md `#ranges` gains *when you aren't sure whether an end is in, use `oem`: soft ends leave open exactly where the range stops*, and open-ranges.md uses it; (b) `oem` takes its ends in, so there is no neutral form and no default; (c) default to `oel`, which claims the end is in. **Recommendation:** (medium) settle one clause on ranges.md, *does `oem` leave open whether the end itself is in?*; if yes, (a), else (b).

## Side findings (not planned)

- **Four doc examples leave a tone mark unread** (the reader's `edge:tone`, *unplaced*; `r17.md`, the reader cross-check). Not looked into.
- **`om` + `/b/` as a short reply** (`r14.md`, item 2). `zodozel veruvol. om bazozon.` parses, and the reader adds the reply to the sentence before as a place detail, though the one-sentence form is refused and the gloss is *used by*. fill-ask-jobs.md's short replies were not read for it.
- **A feeling that is itself hypothetical** (*I'd be sad if Alazun left*) has an owner form, `thunom` (as-of.md), that say-reasons.md does not show (`r14.md`, *Needs the user*, 3). `thawethumam thunom blarl zalazun vudurul.` parses.
- **A feeling word and NOTIONAL in one clause.** No page says what the pair means, in either order, and the reader goes by text order (`r14.md`, routes 1 to 3). Neither Q14 nor Q18 depends on it.
- **Whether a phrase hosted by a hook may stand far from the phrase it goes with** (`r17.md`, *Limits*). The 243 such repeats in the docs all read cleanly.
- **PS1's side findings (P3).** Two-vowel `-rn` on `/x/` still leaks: `zazozon vayebel xaorn zalazun vehohel.` parses as a clause join, `x-in-order` (on `/ɡ/`, `/h/`, `/th/` and `doern` the one-per-role check now rejects it). `fenceJoinLabel` (`src/parse/morph-gloss-labels.ts`) glosses every `-rl` / `-rm` of a series outside a, e, o, u (`blaerl`, `blaorl`, …) as `bl-that-clause`, though none opens a clause, so a mis-shaped gloss can round-trip through one; rejecting them would be the user's (restricting the language). A stray closer with no close-all before it (`d[ azozon ] ]`) keeps a raw grammar error.
- **NM1's side findings (P3).** `u4.md` § 46.2 asks whether the `manyDigits` row's slot (`digits: { min: 2 }`, `src/grammar/numeric-prefixes.ts`) leaves label bodies out; unchecked. special-values.md `#zero-exponent` tables use *OoM −1* before the gloss that explains it. The F46 (2) sentence on numeric-derivation.md carries no link: the recommended one to `#label-code-sense` points forward on the same page.
- **RN1's side findings (P1).** `src/parse/gloss-inverse.ts` still indexes `vaon` under `v-confirm` through its `{ dependentVerb: true }` context (nothing writes it, since the realizer filters on `rn$`); the `stacked` branch of `verbalDependentIn` in `sentence-build.ts` looks unreachable; `voern` parses as `v-equal-rank` (`oe` is not a named series); `zazozon vurn vehohel.` is rejected despite `IMPLIED_SUBJECT_SERIES` (older than this plan).
- **HB1's held bar has no construction id (P6).** A holder word folded into a PLAN or WANT bar reuses `slot:bar` and `xFamily:holder`, so `find.mjs` cannot search for it by id. Add a `reading.*` id as CV2 did for covarying, when a search needs it. `src/interpret/read.test.ts` is 1533 lines, past the 1500-line ceiling.
