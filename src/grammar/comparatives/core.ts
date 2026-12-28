// The rows of comparatives.md, vague-amounts.md and stance-bars.md (the comparatives family): comparatives, vague amounts and stance bars;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
//
// The rank joins themselves, their shared scale word and the bars are other families' rows (`joins/`, `sakes/bars.ts`);
// this file holds the `/w/` marker before a tie and the reservation of a `/w/` degree after one.
// vague-amounts.md's class `reading:amountScale` is `reading.amountScale` in `comparatives/arity.ts`; stance-bars.md
// has no id of its own, so it is judged here and backed by the bar rows.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/comparatives/core.ts",
  constructions: [
    // ---- the `/w/` before the noun join word ----
    // `p.MANY(CONSUME(WBefore…, {LABEL: "W"}))` in `npJoinCloseRule` (np-rules.ts). Which `/w/` may stand there and
    // before which join is `joinDetail` and `unpickedJoin` (joins/structure.ts) and `unpickedEnding` (knowing/core.ts).
    {
      id: "sentence.npJoinClose.W",
      shape: "partner",
      summary: "a /w/ word before a noun join word: the unpicked marker `wohevem` on the tie `zoem`, later respectively `wubam`",
      taughtAt: "comparatives.md#equatives-oe-shared-scale",
      slots: [{ roles: ["nextDescriber"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES" } },
      at: ["listLast"],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "Two nouns in the same role, or two verbs, can't stand side by side without one, because the join is the only word that says how the items combine: *Azozon and Alazun walk* is `zazozon zalazun zal vowurol.`, never the two names alone." },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Of the joins on this page, the marker goes only before `zoem`." },
      ],
      noTeaching: {
        "joins.md#right-close": "joins.md#right-close states only why a join is needed; the /w/ word before a join is taught at comparatives.md#equatives-oe-shared-scale, where its teaching witness stands.",
      },
      accept: [{ text: "zazozon zalazun wohevem zoem gamahum.", teach: true }],
      reject: [
        { text: "zazozon zalazun wohevem zoel gamahum.", rejection: "unpickedEnding" },
        { text: "zazozon zalazun wohevem zol gamahum.", rejection: "unpickedJoin" },
      ],
    },

    // ---- no degree after a tie (`enforceShared`, enforce-structure.ts) ----
    // A modifier of the shared `/ɡ/` after a join whose root is `oe`: the `afterListJoin` site hands over the shared
    // `/ɡ/`'s first modifier with the list's join word `before` it.
    {
      id: "reserved.tieDegree",
      shape: "partner",
      rejection: "tieDegree",
      slots: [{ roles: ["nextDescriber"] }],
      at: ["afterListJoin"],
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "equalRank" } },
      status: "closed",
      decision: "D-83",
      advice: "Say how close the match is with the tie's ending (`zoem`, *about as*), or give a ratio with a factor on `/h/` after the adjective (`zoel gelazem hradol`).",
      message: "no /w/ word between a tie (zoel / zoem) and its adjective: a tie has no gap to size; a factor goes on /h/ after the adjective",
      cite: [
        {
          anchor: "comparatives.md#equatives-oe-shared-scale",
          quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`.",
        },
        {
          anchor: "comparative-arity.md#sizing",
          quote: "Inside a rank fence the `/w/` slot is about the comparison, and a tie (`zoel`, `zoem`) has no gap to size, so it takes no `/w/` word.",
        },
      ],
      agentText: [
        { anchor: "comparatives.md#equatives-oe-shared-scale", says: "A tie has no gap to size, so no `/w/` word goes between it and the adjective.", name: "tie-has-no" },
        { anchor: "comparatives.md#equatives-oe-shared-scale", says: "Near misses: `zol` ranks the first name higher; *is ADJ* = name + adjective (`zazozon gamahum`); *both are ADJ* = *and*-list + adjective (`zazozon zalazun zal gamahum`): each has the quality, no ranking and no match; *both are very ADJ* = the `/w/` word on that list's adjective (`zazozon zalazun zal welazem gamahum`), never after a tie; *walks like* = resemblance, `hewem` (`zazozon vowurol hewem blalazun.`).", name: "near-misses-ranks" },
        { anchor: "comparative-arity.md#sizing", says: "where a comparison's size goes, one slot per kind of size: a vague gap = a degree word on `/w/` right before the shared adjective, after `zol` or `zuol` (`zazozon zalazun zol wohalal gamahum.` = far more challenging than); a place = an ordinal on `/w/` right before the adjective, one name only (`zazozon zol wrodol gelazem.` = the second biggest); a count difference = a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `gral` (`zogozelx zodozelx zol gral blragel vuzuvem.` = three more cats than dogs); a factor = a number on `/h/` right after the adjective, under a tie (`zazozon zalazun zoel gelazem hradol.` = twice as big as).", name: "where-comparison-s" },
        { anchor: "comparative-arity.md#sizing", says: "Why a tie takes no `/w/` word (D-83): the `/w/` slot in a rank fence is about the comparison, and a tie has no gap to size; its size is a factor, and its ending says how close the match is; a `/w/` word there would grade the quality, so the tie would claim the quality, which a bare tie does not.", name: "why-tie-takes" },
      ],
      accept: [
        { text: "zazozon zalazun zoel gamahum.", teach: true },
        { text: "zazozon zalazun zol wohalal gamahum.", teach: true },
        "zazozon zalazun zal welazem gamahum.",
      ],
      reject: [
        { text: "zazozon zalazun zoel wohalal gamahum.", rejection: "tieDegree" },
        { text: "zazozon zalazun zoem wamezem gamahum.", rejection: "tieDegree" },
        { text: "zazozon zoel wrodol gelazem.", rejection: "tieDegree" },
      ],
    },
  ],
  prose: {
    judged: ["comparatives.md", "vague-amounts.md", "stance-bars.md"],
    noise: [
      {
        anchor: "comparatives.md#comparatives",
        quote: "The sentence only says who ranks higher: both people may be very challenging.",
        why: "It says what a ranking claims; it states no rule on forms.",
      },
      {
        anchor: "comparatives.md#superlatives-zol-one-name",
        quote: "*The most challenging* is still a ranking, but you name only the one at the top.",
        why: "It gives the meaning of a superlative; it states no rule on forms.",
      },
      {
        anchor: "comparatives.md#superlatives-zol-one-name",
        quote: "On the Joins page, one name and `zol` with nothing after them, `zazozon zol`, means *only Azozon matters*.",
        why: "It restates the rank-join page's reading of a one-item `zol`; it states no rule on forms.",
      },
      {
        anchor: "comparatives.md#equatives-oe-shared-scale",
        quote: "A tie says only that the two match.",
        why: "It gives the meaning of a tie; it states no rule on forms.",
      },
      {
        anchor: "vague-amounts.md#vague-amounts",
        quote: "Ageben always names what you measure against.",
        why: "It describes usage: a sentence with no bar is accepted and read as a superlative (`zogozelx zol gral vuzuvem.`), so nothing is rejected.",
      },
      {
        anchor: "vague-amounts.md#vague-amounts",
        quote: "In the *than usual* row, `thubom` has no `/b/` word on it, and the usual is then the same person's or thing's own, or the usual case in the situation: in the *often* example, Azozon walks more often than Azozon usually does.",
        why: "It describes the example and gives the meaning of the bar; it states no rule on forms.",
      },
      {
        anchor: "vague-amounts.md#vague-amounts",
        quote: "The bar is never dropped: a single-item `zogozelx zol gral` already means *the most cats* (a [superlative](/comparatives#superlatives)), so a sentence without the bar says something else.",
        why: "It says a sentence with no bar means the superlative instead, which describes usage; nothing is rejected.",
      },
      {
        anchor: "stance-bars.md#which-bar",
        quote: "With one name ranked and no bar, the comparison is a superlative:",
        why: "It restates comparatives.md on a one-name `zol`; the paragraph's point is the stance word's place.",
      },
      {
        anchor: "stance-bars.md#which-bar",
        quote: "On a sentence, `helam` says a usual pattern held, with no claim that it holds now, and `theyum` says the sentence describes an imagined scene.",
        why: "It gives the meaning of FORMER on a sentence; it states no rule on forms.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "The book above was *less clear than advertised*, with no source named.",
        why: "It describes the example; it states no rule on forms.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "With a holder on the clause, the whole comparison is that person's view, not only the bar ([what belongs to the holder](/holder#what-the-holder-covers)):",
        why: "It gives the holder's scope, a reading the holder page teaches; `zanal thalom zuol garolem theyomalazun.` is accepted.",
      },
      {
        anchor: "stance-bars.md#limits-and-hopes",
        quote: "The ability word [`oda`](/can-and-cant#ability-fallback) is the *can* for when there is no single verb to put it in.",
        why: "It says when to use `oda`; it states no rule on forms.",
      },
      {
        anchor: "stance-bars.md#limits-and-hopes",
        quote: "`xu` is *can never*, and against `hodaxul` the same rank is *more than could ever be done*.",
        why: "It gives the meaning of the vowel; it states no rule on forms.",
      },
    ],
    pending: [
      {
        anchor: "comparatives.md#equatives-oe-shared-scale",
        quote: "A tie ranks no one, so the order of the names doesn't matter: `zalazun zazozon zoel gamahum.` says the same.",
        why: "The engines read the two orders alike (`sameReadings` gives `same`), but the row a `same` pair belongs on is `shared.equative` (joins/structure.ts), another family's row.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "With no `/b/`, PATTERN is the ranked item's own usual level, or the usual case in the situation.",
        why: "Whose expectation a bar with no `/b/` ranks against is a reading that no row field states.",
      },
    ],
  },
  claimedPages: ["comparatives.md"],
  claims: [
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Of the joins on this page, the marker goes only before `zoem`." }, works: "zazozon zalazun wohevem … gamahum.", fill: [{ set: "parser.JOIN_SERIES", root: "equalRank", roles: ["subject"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Of the joins on this page, the marker goes only before `zoem`." }, refused: "zazozon zalazun wohevem … gamahum.", by: "unpickedEnding", fill: [{ group: "joinWord", as: "subject", only: [{ said: "only before `zoem`", set: "parser.JOIN_SERIES", root: "equalRank", endings: ["concrete", "named", "resume"] }] }] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Of the joins on this page, the marker goes only before `zoem`." }, refused: "zazozon zalazun wohevem … gamahum.", by: "unpickedJoin", fill: [{ group: "joinWord", as: "subject", only: [{ said: "Of the joins on this page", set: "parser.JOIN_SERIES", roots: ["and", "rankMore"] }] }] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`." }, refused: "zazozon zalazun zoel … gamahum.", by: "tieDegree", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "asOfIntroduceBound", "asOfResumeUnbound", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`." }, refused: "zazozon zalazun zoem … gamahum.", by: "tieDegree", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "asOfIntroduceBound", "asOfResumeUnbound", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`." }, refused: "zazozon zalazun zoen … gamahum.", by: "tieDegree", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "asOfIntroduceBound", "asOfResumeUnbound", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`." }, works: "zazozon zalazun zol … gamahum.", fill: [{ roles: ["nextDescriber"], root: "ohala", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie also has no gap to size, so no `/w/` word goes between the tie and the adjective, as `wohalal` does after `zol`." }, given: "zazozon zalazun … gamahum.", notFollows: "zazozon zalazun zol gamahum.", answer: "no", yesFrom: "zazozon zalazun zol gamahum.", fill: [{ set: "parser.JOIN_SERIES", root: "equalRank", roles: ["subject"], endings: ["concrete"], plural: false }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "comparatives.md#comparatives", order: ["joinSeries.rankMore (src/grammar/joins/clauses.ts)", "joinlessRun (src/grammar/joins/lists.ts)", "reader joinSeries.rankMore#says-only-who (src/grammar/joins/clauses.ts)"] },
      { anchor: "comparatives.md#superlatives-zol-one-name", order: ["shared.scale#most-adj-adj (src/grammar/joins/structure.ts)", "shared.scale#count-names-before (src/grammar/joins/structure.ts)", "joinSeries.rankMore (src/grammar/joins/clauses.ts)"] },
      { anchor: "comparatives.md#degree-much-slightly", order: ["sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)", "reader sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)"] },
      { anchor: "comparatives.md#equatives-oe-shared-scale", order: ["joinSeries.equalRank#is-as-adj (src/grammar/joins/structure.ts)", "joinSeries.equalRank#ending-how-close (src/grammar/joins/structure.ts)", "choose joinSeries.equalRank#unsure-whether-exact (src/grammar/joins/structure.ts)", "reader joinSeries.equalRank#tie-says-only (src/grammar/joins/structure.ts)", "reserved.tieDegree#tie-has-no", "reserved.tieDegree#near-misses-ranks"] },
      { anchor: "vague-amounts.md#vague-amounts", order: ["reading.amountScale (src/grammar/comparatives/arity.ts)", "barKind#than-usual-pattern (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar#with-no-than (src/grammar/sakes/bars.ts)", "barKind#against-need-or (src/grammar/sakes/bars.ts)", "reader sentence.subjectCoordPart.bar#bar-is-never (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar#after-comparison-channel (src/grammar/sakes/bars.ts)"] },
      { anchor: "stance-bars.md#which-bar", order: ["sentence.subjectCoordPart.bar#bar-stance-word (src/grammar/sakes/bars.ts)", "barKind#bars-met-sake (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar#bigger-than-i (src/grammar/sakes/bars.ts)", "barKind#ending-keeps-its (src/grammar/sakes/bars.ts)"] },
      { anchor: "stance-bars.md#who-sets-the-bar", order: ["sentence.subjectCoordPart.bar#bar-s-works (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar#reported-source-than (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar#say-word-over (src/grammar/sakes/bars.ts)", "barCount (src/grammar/sakes/bars.ts)", "hostedJob (src/grammar/knowing/core.ts)", "sentence.subjectCoordPart.bar#pattern-whose-cases (src/grammar/sakes/bars.ts)", "reader sentence.subjectCoordPart.bar (src/grammar/sakes/bars.ts)", "sentence.hUnitRule.adjectivePackage (src/grammar/clause/modifiers.ts)"] },
      { anchor: "stance-bars.md#ranking-a-kind", order: ["barCount (src/grammar/sakes/bars.ts)", "reader sentence.subjectCoordPart.bar#open-people-of (src/grammar/sakes/bars.ts)", "reader sentence.subjectCoordPart.bar#azozon-makes-mistakes (src/grammar/sakes/bars.ts)", "sentence.subjectCoordPart.bar (src/grammar/sakes/bars.ts)", "groundsChannel (src/grammar/knowing/channels.ts)"] },
      { anchor: "stance-bars.md#limits-and-hopes", order: ["barKind#abil-as-bar (src/grammar/sakes/bars.ts)", "barKind#requirement-as-bar (src/grammar/sakes/bars.ts)", "barKind#say-word-s (src/grammar/sakes/bars.ts)", "barKind#consent-agreed-terms (src/grammar/sakes/bars.ts)", "barKind#speaker-attitude-as (src/grammar/sakes/bars.ts)", "reserved.barKind (src/grammar/sakes/bars.ts)"] },
    ],
  },
} satisfies GrammarFile;
