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
      slots: [{ letters: ["w"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES" } },
      at: ["listLast"],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "because the join is the only word that says how the items combine" },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "The marker goes only before `zoem`." },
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
      slots: [{ letters: ["w"] }],
      at: ["afterListJoin"],
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "oe" } },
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
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie has no gap to size, so no `/w/` word goes between it and the adjective." },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "*both are very ADJ* = the `/w/` word on that list's adjective (`zazozon zalazun zal welazem gamahum`), never after a tie" },
        { anchor: "comparative-arity.md#sizing", quote: "a vague gap = a degree word on `/w/` right before the shared adjective, after `zol` or `zuol`" },
        { anchor: "comparative-arity.md#sizing", quote: "Why a tie takes no `/w/` word (D-83): the `/w/` slot in a rank fence is about the comparison, and a tie has no gap to size" },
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
        quote: "In the *than usual* row, `thubom` has no `/b/` word on it, and the usual is then the same person's or thing's own, or the usual case in the situation",
        why: "It describes the example and gives the meaning of the bar; it states no rule on forms.",
      },
      {
        anchor: "vague-amounts.md#vague-amounts",
        quote: "The bar is never dropped:",
        why: "It says a sentence with no bar means the superlative instead, which describes usage; nothing is rejected.",
      },
      {
        anchor: "stance-bars.md#which-bar",
        quote: "With one name ranked and no bar, the comparison is a superlative:",
        why: "It restates comparatives.md on a one-name `zol`; the paragraph's point is the stance word's place.",
      },
      {
        anchor: "stance-bars.md#which-bar",
        quote: "On a sentence, `helam` says a usual pattern held, with no claim that it holds now",
        why: "It gives the meaning of FORMER on a sentence; it states no rule on forms.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "The book above was *less clear than advertised*, with no source named.",
        why: "It describes the example; it states no rule on forms.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "With a holder on the clause, the whole comparison is that person's view, not only the bar",
        why: "It gives the holder's scope, a reading the holder page teaches; `zanal thalom zuol garolem theyomalazun.` is accepted.",
      },
      {
        anchor: "stance-bars.md#limits-and-hopes",
        quote: "is the *can* for when there is no single verb to put it in.",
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
        quote: "It covers only that pair, so the want is Alazun's and the ranking is still your claim.",
        why: "The parser runs it (`barCount`), but that row is the sakes family's (`sakes/bars.ts`) and does not cite this page.",
      },
      {
        anchor: "stance-bars.md#who-sets-the-bar",
        quote: "With no `/b/`, PATTERN is the ranked item's own usual level, or the usual case in the situation.",
        why: "Whose expectation a bar with no `/b/` ranks against is a reading that no row field states.",
      },
      {
        anchor: "stance-bars.md#limits-and-hopes",
        quote: "Only these stances set a value.",
        why: "The parser runs it (`barKind`), but `reserved.barKind` is the sakes family's (`sakes/bars.ts`) and does not cite this page.",
      },
      {
        anchor: "stance-bars.md#limits-and-hopes",
        quote: "A want sets the level wanted, but a decision or an attempt commits to an act and sets no level",
        why: "The parser runs it (`barKind`), but `reserved.barKind` is the sakes family's (`sakes/bars.ts`) and does not cite this page.",
      },
    ],
  },
  summaries: {
    judged: ["comparatives.md", "vague-amounts.md", "stance-bars.md"],
    noise: [
      { anchor: "comparatives.md#comparatives", quote: "Says only who ranks higher: both may have the quality.", why: "It glosses what a ranking claims; it states no rule on forms." },
      { anchor: "comparatives.md#comparatives", quote: "Cue: `o` ≈ rank; the shared `/ɡ/` is the ladder.", why: "It is a mnemonic for the vowel and the scale word; it states no rule on forms." },
      { anchor: "comparatives.md#degree-much-slightly", quote: "Without the degree word, the sentence says who ranks higher and not by how much.", why: "It glosses what a comparative with no degree word claims; it states no rule on forms." },
      { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Unsure whether exact → `zoem` (#when-unsure).", why: "It advises which ending to pick when unsure, and both endings are accepted, so it rules out no form." },
      { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "A tie says only that the two match, not that either has the quality.", why: "It glosses what a tie claims; it states no rule on forms." },
      { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Cue: `oe` ≈ rank then choice (one shared rank).", why: "It is a mnemonic for the two vowels; it states no rule on forms." },
      { anchor: "vague-amounts.md#vague-amounts", quote: "Bar rule and owner rule: bars.md#bars.", why: "It points to the bar and owner rules on bars.md; it states no rule on forms." },
      { anchor: "vague-amounts.md#vague-amounts", quote: "The bar is never dropped: single-item `zogozelx zol gral` = the most cats (a superlative).", why: "It advises keeping the bar: a sentence with no bar is accepted and read as the superlative the comparatives rows state (`zogozelx zol gral vuzuvem.`), so no form is ruled out." },
      { anchor: "stance-bars.md#which-bar", quote: "Bar rule and owner rule: bars.md#bars.", why: "It points to the bar and owner rules on bars.md; it states no rule on forms." },
      { anchor: "stance-bars.md#who-sets-the-bar", quote: "On a rank join an event root on `/ɡ/` = the scale, how well the act goes.", why: "a reading claim (what an event root means as a rank join's scale, which the comparison reads as any /ɡ/ root); no form is ruled out" },
      { anchor: "stance-bars.md#ranking-a-kind", quote: "Open `zuam` = people of that kind, as a rule.", why: "a gloss of the open universal's reading, which universals-domains.md teaches; no form is ruled out" },
      { anchor: "stance-bars.md#ranking-a-kind", quote: "`zazozon thubom zol hral vabezum.` = Azozon makes mistakes more often than usual vs `zuam gwuzadamul thubom zol hral vabezum.` = tired people make mistakes more often than usual.", why: "glosses two examples of the previous sentence's rule; no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
