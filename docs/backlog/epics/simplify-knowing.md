# Simplify the stance frames: knowing, residue, intention

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` and the audit `grammar-simplification/knowing-residue-intention.md`. Decided 2026-12-07 (user, recommendations applied, D3 (b) chosen after discussion): D1 (a) the intention stack is taught as earlier-covers-later, reverse stacks read in text order; D2 (a) LIVE takes a zero offset under the one time rule; D3 (b) D-35 stays, mood-on-one-adjective.md names MIRATIVE as the mood that does not narrow and `wemem` as the degree word for *surprisingly*; D4 (a) narrowed to hope: `uom theguyom` is taught with a solver row, other speaker attitudes after `uom` are rejected and marked open; D5 (a) mood-on-one-adjective.md becomes `mood-on-one-adjective.md` with a redirect. *Decided by agent:* 2026-12-14 (simplify-knowing-grammar-changes) D4: contrary-to.md teaches `uom theguyom` alone, and the contrast with `uom thalom` sits on want-and-decide.md's WANT **Compare with:**, since contrary-to.md comes before want-and-decide.md on the reading path and may not use `thalom` (high, not flagged, 94c8e1e4d); 2026-12-14 (simplify-knowing-grammar-changes) D3: mirative.md's `wemem` paragraph matches the mood page's degree reading and the mood page's row (`src/grammar/knowing/moods.ts`) cites mirative.md#mirative, with no link from mirative.md, since a link from an Intermediate page to an Advanced one is a forward link (high, not flagged, 94c8e1e4d); 2026-12-14 (simplify-knowing-grammar-changes) D4: the attitudes after `uom` other than hope are a reservation row of their own, `reserved.zoneKindAttitude` (open), and the hope zone is translation-table row 63 on `sentence.hookUnit.zone`, which also names the plan, want, decision, channel and say zones it already wrote (high, not flagged, 94c8e1e4d).


**Related:** grammar [knowing](../../grammar/beginner/knowing.md) (all but [when unsure](../../grammar/beginner/knowing.md#when-unsure)), [already-still-yet](../../grammar/beginner/already-still-yet.md), [intention](../../grammar/beginner/intention.md), [can-and-cant](../../grammar/beginner/can-and-cant.md), [evidentiality](../../grammar/intermediate/evidentiality.md), [holder](../../grammar/intermediate/holder.md), [dated-channel](../../grammar/intermediate/dated-channel.md), [residue-and-former](../../grammar/intermediate/residue-and-former.md), [contrary-to](../../grammar/intermediate/contrary-to.md), [mirative](../../grammar/intermediate/mirative.md), [notional](../../grammar/intermediate/notional.md), [try](../../grammar/intermediate/try.md), [want-and-decide](../../grammar/intermediate/want-and-decide.md), [universality](../../grammar/advanced/mood-on-one-adjective.md), [usually-vs-must](../../grammar/advanced/usually-vs-must.md); the principle pages this epic cites, [word endings](../../grammar/beginner/word-endings.md) and [word reach](../../grammar/intermediate/word-reach.md); [design-decisions.md](../../meta/design-decisions.md) (D-35, D-46, D-76, D-77), [unassigned-reserved.md](../../meta/unassigned-reserved.md); rows [knowing](../../../src/grammar/knowing/core.ts), [residue](../../../src/grammar/residue/core.ts), [intention](../../../src/grammar/intention/core.ts) and their sibling files in those folders.

**Depends on:** `ending-grades.md`, `scope-traits.md`.

**Areas:** `language`

**Design authority:** Stories 1 and 2 restate, with no reading change: each family's ending table on these pages becomes a gloss row of the ending-grade principle; the ability vowels `xu` / `xe` / `xo` are taught as that scale on the vowel; the two expectation-word holder exceptions become one rule; the offset sign table becomes one rule over a time value per word; `/w/` narrowing of a mood word is taught once; frame carry and the three *against expectation* forms each get one statement. Story 3 changes forms or readings only as the user settled the [open decisions](#open-decisions): reverse intention stacks are taught with their text-order readings (D1); LIVE with a zero offset is taught (D2); MIRATIVE is named as not narrowing, D-35 unchanged (D3); `uom theguyom` is taught and gets a solver reading, and every other speaker attitude after `uom` is rejected (D4); mood-on-one-adjective.md is renamed (D5). Nothing here changes `thogem`, the scale's statement, or any reach, layer or carry value: those are `ending-grades.md`'s and `scope-traits.md`'s.

## Problem

The fifteen stance-frame pages share one template: a `/th/` or `/h/` closed root, an ending graded on the settled-to-passing scale, clause reach, text order, and a `/w/` copy that narrows the word to one adjective. About 20 of the 25 sets fit it. The pages never say so. Ten of them gloss the scale afresh with three new meanings each, four teach `/w/` narrowing with their own list of who may narrow, and the ability page grades on the vowel with no tie to the scale at all. The true departures (frame carry, fixed order, the `/b/` partner rules, the holder fences) are each stated as a local exception, so a learner cannot tell a general rule from a real exception.

Some stated rules also disagree with the parser: the intention stack order is taught as a rule, but the reverse parses; dated-channel says LIVE takes no offset, but LIVE with a zero offset parses; the `uom` rejection message lists a speaker attitude, `uom theguyom` parses, and no page teaches it.

## Goals

1. Every family ending table on these pages is a one-line gloss of the ending-grade principle, and a learner can guess an unseen family's `-l` from the principle.
2. Ability is no longer a separate grading system: *when unsure* covers it as stated.
3. Each of these restated once, with the pages that met it citing the statement: the holder fence on expectation words, the offset sign, `/w/` narrowing, frame carry, *against expectation*.
4. Every stated rule on these pages matches the parser, or the user has decided which side moves.

## Non-goals

- The scale's own statement, its exception list and the `thogem` ruling: `ending-grades.md`. This epic's DECISION gloss follows whatever that epic settles.
- The reach, order, layer, owner and carry values, the tier ladder (layer rows on word-reach), `uom` + stance as one operand frame, and FORMER's second text-order form: `scope-traits.md`. This epic cites that glossary and adds no trait value.
- The page errors `simplify-page-fixes` takes: the DEDUCED, MAY and WANT rows of the offset table and DEDUCED in contrary-to's channel list.
- Time or carry as row data and derived tables: `trait-tables.md`.
- `claritish/can-and-cant.md` and the other Claritish pages that mention the scale.
- A holder on NOTIONAL (`reserved.holderHostNotional`) and moving the ability grade to the ending: no change proposed.

## Design

### Story 1: grade tables as glosses {#grade-glosses}

- **Family glosses (S1, restated for these pages).** Each ending table becomes one gloss row under a link to the principle's home in `word-endings.md`, keeping its contrast set: MAY follow-up endings ([knowing#follow-up-endings-may](../../grammar/beginner/knowing.md#follow-up-endings-may)), channel strength ([evidentiality#evidence-strength](../../grammar/intermediate/evidentiality.md#evidence-strength)), MIRATIVE ([mirative#mirative](../../grammar/intermediate/mirative.md#mirative)), NOTIONAL ([notional#follow-up-endings-notional](../../grammar/intermediate/notional.md#follow-up-endings-notional)), NOT YET and the phase set ([already-still-yet#stage-of-change](../../grammar/beginner/already-still-yet.md#stage-of-change)), PLAN ([intention#intention](../../grammar/beginner/intention.md#intention)), WANT and DECISION ([want-and-decide#want-endings](../../grammar/intermediate/want-and-decide.md#want-endings), [#endings-changeability](../../grammar/intermediate/want-and-decide.md#endings-changeability)), ATTEMPT ([try#trying](../../grammar/intermediate/try.md#trying)). Each page's *when unsure* sentence becomes a link to [knowing#when-unsure](../../grammar/beginner/knowing.md#when-unsure). RESIDUE and FORMER keep their fixed `-m` as a named exception, cited from the principle's list if it names them. No reading change.
- **Ability vowels on the scale (S3).** [can-and-cant#can-and-cant](../../grammar/beginner/can-and-cant.md#can-and-cant) teaches `xu` / `xe` / `xo` as the scale on the vowel, in the order of `huvul` / `huvum` / `huvur`: `xu` lasting (`-l`), `xe` middle and the pick when unsure (`-m`), `xo` passing (`-r`); the word's ending stays its concrete / abstract slot. `xa` stays plain *can*. No reading change.
- The `settled-to-passing` anchor on knowing.md stays where `ending-grades.md` leaves it; other pages link to it.

### Story 2: one statement each {#scope-restatements}

- **Expectation words fence the holder (S5).** [holder#what-the-holder-covers](../../grammar/intermediate/holder.md#what-the-holder-covers) merges its `thezem` exception and contrary-to's `uom` pair rule into one: *a holder on a word that names a counter-expectation (`uom` + stance, `thezem`) owns only that expectation; the event stays your claim.* [contrary-to#contrary-to-holder](../../grammar/intermediate/contrary-to.md#contrary-to-holder) cites it. Grounds after `blarl` on the seam word stay a separate exception. No reading change.
- **Offset sign as one rule (S6).** [dated-channel#counting-from-now](../../grammar/intermediate/dated-channel.md#counting-from-now) gives each word a time (MEMORY past, LIVE now, PLAN later, the other channels, MAY and WANT free; DECISION takes no `/b/`) and one rule: *an offset may not go against the word's own time, and zero has no sign.* The table stays as the rule's gloss; [#now](../../grammar/intermediate/dated-channel.md#now) drops its separate zero exceptions for MEMORY and PLAN. LIVE keeps today's wording until D2 settles. No reading change.
- **`/w/` narrowing taught once (S7).** The rule *a mood word (how you know, how things stand) goes on `/w/` to cover one adjective; an intention word does not (D-35)* is stated at the earliest page whose word narrows ([already-still-yet#stage-of-change](../../grammar/beginner/already-still-yet.md#stage-of-change), unless the forward-link lint finds an earlier one), with its full member list on [universality#mood-on-adjective](../../grammar/advanced/mood-on-one-adjective.md#mood-on-adjective). [residue-and-former](../../grammar/intermediate/residue-and-former.md#residue), [can-and-cant#ability-fallback](../../grammar/beginner/can-and-cant.md#ability-fallback) and [mirative](../../grammar/intermediate/mirative.md#mirative) cut their restatements to one sentence and a link. No reading change.
- **Frame carry in two named behaviors (S9).** Citing the carry section of `scope-traits.md`'s glossary: ground frames (channel, holder seam) carry and a question skips them; NOTIONAL carries as a world frame that a question enters by repeating `theyum`. MAY is a claim word, so it does not carry, while a holder seam on it does. One sentence each on [evidentiality#carry-forward](../../grammar/intermediate/evidentiality.md#carry-forward), [holder#naming-a-holder](../../grammar/intermediate/holder.md#naming-a-holder), [notional#notional-as-if-framing](../../grammar/intermediate/notional.md#notional-as-if-framing). No reading change.
- **One *against expectation* table (S10).** One contrast table: MIRATIVE `themem` (you are surprised by the news), `uom` + stance (the event goes against that source, plan or rule), `thezem` (against the expectation the hinge names). It goes on [contrary-to#contrary-to-stance](../../grammar/intermediate/contrary-to.md#contrary-to-stance) if mirative.md comes before it in the sidebar, else on mirative.md; the other page's cross-note becomes a link. No reading change.

### Story 3: settled grammar changes {#grammar-changes}

Carries out the user's rulings on D1 to D5 (each decision's **Decided** line), each with its grammar-page edit, its rows in `src/grammar/knowing/`, `residue/`, `intention/`, and any parser change, then batches the `design-decisions.md` and `unassigned-reserved.md` edits at its end.

## Open decisions

**D1. Intention stack order (S8).** want-and-decide.md#decision-revisability says WANT, PLAN and DECISION stack in that order, but `zuwen thogel thagom vowurol.` and `zuwen thagom thalol vowurol.` both parse, read in text order.
- (a) Teach the order as earlier-covers-later, like the rest of the page, and say what the reverse means: DECISION over PLAN is *I've firmly decided to plan*, PLAN over WANT *I plan to want*.
- (b) Make the stated order a rule: the parser rejects a reversed stack, with an `unassigned-reserved.md` entry.
- (c) Leave the page as it is.

**Recommendation:** (a) (medium). One ordering rule for every stance word is easier to learn than a fixed slot for three, and *decided to plan* is a real thought; PLAN over WANT is odd but not wrong, so it needs no ban. (b) is defensible if the user finds the reverse readings unhelpful.
**Decided: (a).** No parser change: the parser already reads the stack in text order.

**D2. LIVE with a zero offset (S6).** dated-channel.md#now and the `channelOffsetSign` message say LIVE takes no offset, yet `zazozon thugem blugorum gramol vowurol.` parses (a non-zero offset on LIVE is rejected).
- (a) Teach the single rule as it stands in the parser: zero has no sign, so it fits LIVE too, a redundant *right now, in view*.
- (b) Keep *LIVE takes no offset* as a named exception and make the parser reject zero on LIVE.

**Recommendation:** (a) (medium). It makes the time rule exceptionless, and a second way to say *now* costs the learner nothing; (b) keeps one exception for no gain in meaning.
**Decided: (a).** The parser's acceptance stays; the `channelOffsetSign` message drops *LIVE takes no offset* and states the one rule.

**D3. MIRATIVE on `/w/` (S7).** D-35 rejects a mirative overlay on `/w/`; `wemem` is the ordinary word *surprisingly*. The audit proposes teaching `wemem` as MIRATIVE's narrowed form, so every mood narrows.
- (a) Amend D-35: `wemem` is MIRATIVE narrowed to one adjective; `wemel` / `wemer` keep their ordinary readings (a named exception).
- (b) Keep D-35, and teach `wemem` on mirative.md as the word to use for *surprisingly* on one adjective, with MIRATIVE named as the mood that does not narrow and why.
- (c) No change.

**Recommendation:** (b) (medium). The learner gets the same practical answer as in (a) without a narrowed form whose `-l` and `-r` break the grade pattern; (a) would trade one exception for another.
**Decided: (b).** mirative.md already teaches `wemem` before an adjective (*surprisingly tired*) and before `al` (*even*); what is missing is on mood-on-one-adjective.md, whose lists of words that narrow and words that stay name neither MIRATIVE nor why. Story 3 adds MIRATIVE to the words that stay, with D-35's reason, and says what `wemem` covers: the reader takes it as a degree word (`{degree slot:w wemem}`), not a stance like a narrowed channel, so `wemem gadamul` is *tired to an unexpected degree*. *Tired, which I didn't expect* (the fact, not the degree) has no one-adjective form: the learner marks the clause with `themem` or says it in a sentence of its own. D-35 is unchanged.

**D4. `uom` + a speaker attitude.** `zazozon vowurol uom theguyom.` parses (*against my hopes*), and the `zoneKind` message lists *a speaker attitude*, but contrary-to.md#contrary-to-stance and the *Contrary to a stance* design note list only plans, say words and channels.
- (a) Teach it on contrary-to.md#contrary-to-stance, with its solver reading.
- (b) Reject it: drop the attitude from the parser's accepted list and its message, with an `unassigned-reserved.md` entry.

**Recommendation:** (a) (low). *Against my hopes* is a clear thought, and an attitude is already the speaker's, as `uom` + stance is. What would settle it: whether the solver has a reading for the pair, and whether it overlaps `themem`.
**Decided: (a), narrowed to hope.** Probes (2026-12-07) found: the parser takes `uom` before any feeling root on `/th/`, not just hope (`uom tholezem`, `uom thonumum`, `uom thewemum`, `uom thodebem` all parse, with no reading); the solver has no row for the pair (`left noRow hookJob:zone`, so after `zazozon vowurol uom theguyom.` even *does Azozon walk?* is `unknown`, where `uom thagom` writes the claim and `against(…, plan(sp("speaker")))`); and the near form is `uom thalom` *against my wishes* (want-and-decide.md), not `themem`, which says surprise and no wish. The *Contrary to a stance* design note already names *a wish* among what `uom` may follow. So: contrary-to.md#contrary-to-stance teaches `uom theguyom` *against my hopes* beside `uom thalom`, hope adding that the outcome was still open; a solver row writes it as the plan row does, with the hope as what the event goes against; the parser keeps `theguyom` after `uom` and rejects every other speaker attitude, the `zoneKind` message naming hope in place of *a speaker attitude*; `unassigned-reserved.md` marks the other attitudes after `uom` **open** (no natural reading yet), so a later decision can admit one, such as worry (*against my fears*); the design note names hope.

**D5. The universality page name.** `advanced/mood-on-one-adjective.md`'s H1 is *Mood on one adjective*, and nothing on it is about universality (general claims live on usually-vs-must.md). A page name is public surface.
- (a) Rename the file to `mood-on-one-adjective.md` with a redirect from the old URL, and fix every inbound link.
- (b) Keep the file name and accept the mismatch.

**Recommendation:** (a) (high). The URL and sidebar then say what the page teaches, and it becomes the obvious home of the `/w/` member list; the redirect keeps old links working.
**Decided: (a).**
