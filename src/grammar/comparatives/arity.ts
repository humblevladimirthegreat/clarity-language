// The rows of comparative-arity.md (the comparatives family): ranking on any scale;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/comparatives/arity.ts",
  constructions: [
    // ---- a place on a scale (`w#N`): the rank-marker `/w/` number and the one-name `zol` / `zuol` frame it needs are
    // in no slot or count field (the run-state file's Fields), so the rule stays `structureVisitor` ----
    {
      id: "reserved.degreePlaceShape",
      shape: "word",
      rejection: "degreePlaceShape",
      slots: [{ letters: ["w"] }],
      predicate: "structureVisitor",
      status: "open",
      note: "`w#N` needs one name before the fence to rank within.",
      advice: "Write a place on a scale with one name before `zol` or `zuol` (`zazozon zol wrodol gelazem.`).",
      message: "a place on a scale (w#N) needs one name before zol or zuol, then the shared adjective",
      cite: [
        { anchor: "comparative-arity.md#place-on-a-scale", quote: "Write it only with one name before `zol` or `zuol`." },
        {
          anchor: "comparative-arity.md#place-on-a-scale",
          quote: "With two names, the ordinal has no group to rank within, and outside a rank fence (the names and the rank join that closes them) an ordinal on `/w/` has no reading.",
        },
        { anchor: "number-roles.md#number-as-degree", quote: "`w#N` is used only in this shape, with one name before `zol` or `zuol`." },
        { anchor: "number-roles.md#number-as-degree", quote: "`w#N` only in this shape, one name before `zol` or `zuol`." },
      ],
      accept: [{ text: "zazozon zol wrodol gelazem.", teach: true }, { text: "zazozon zuol wrodol gelazem.", teach: true }, "zazozon zol w#3 gelazem."],
      reject: [
        "zazozon zalazun zol wrodol gelazem.",
        "zazozon zalazun zol wrogel gelazem.",
        "zol wrodol gelazem.",
        "zazozon wrodol gelazem.",
        "zazozon w#3 gelazem.",
        "zazozon zalazun zol w#3 gelazem.",
        "zazozon zalazun zal wrodol gelazem.",
        { text: "zazozon zoel wrodol gelazem.", rejection: "tieDegree" },
      ],
    },

    // ---- the manner scale: after a rank join, an `/h/` number word that is not digitless `hral` is rejected; "not a
    // scale number" is in no slot field, so the rule stays `enforceShared` ----
    {
      id: "rankJoinNumberManner",
      shape: "partner",
      rejection: "rankJoinNumberManner",
      slots: [{ letters: ["h"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.RANK_SERIES" } },
      at: ["afterListJoin"],
      predicate: "enforceShared",
      status: "allowed",
      message: "the /h/ after a rank join is a manner word; the only number there is digitless h+ (how often)",
      messageAt: "comparative-arity.md#manner-scale",
      cite: { anchor: "comparative-arity.md#frequency-scale", quote: "Only digitless `hral` sets this scale; other number words do not rank how often." },
      accept: [
        { text: "zazozon zalazun zol hral vowurol.", teach: true },
        "zazozon zalazun zol hahunom vowurol.",
        "zazozon zalazun zol vowurol hradol.",
        "zazozon zalazun zol gelazem hradol.",
      ],
      reject: [
        "zazozon zalazun zol hradol vowurol.",
        "zazozon zalazun zol hragel vowurol.",
        "zazozon zalazun zuol hradol vowurol.",
        "zazozon zalazun zoel hradol vowurol.",
      ],
    },

    // ---- the scales a digitless number names right after a rank join: amount `gral`, frequency `hral`, time `bral`
    // (`sentence.sharedAfterJoin.scale` is the parser's own label for the `/b/` one) ----
    {
      id: "reading.amountScale",
      shape: "partner",
      summary: "digitless gral after a rank join: how many",
      taughtAt: "comparative-arity.md#amount-scale",
      slots: [{ letters: ["g"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.RANK_SERIES" } },
      at: ["afterListJoin"],
      reads: { class: "detail:degree", classKey: "reading:amountScale", classAnchor: "vague-amounts.md", classNote: "frame-or-detail unclear; see report" },
      prefer: { preferSlot: "afterHost", realize: "sharedNumberLeaf" },
      status: "allowed",
      cite: [
        { anchor: "vague-amounts.md#vague-amounts", quote: "After the join comes the scale you already know" },
        { anchor: "comparative-arity.md#amount-scale", quote: "After a rank join it means *by amount*." },
        { anchor: "comparative-arity.md#amount-scale", quote: "A count needs no unit noun: the unit is the thing counted." },
        { anchor: "comparative-arity.md#amount-scale", quote: "`gral` names the scale only after a rank join." },
      ],
      accept: [{ text: "zogozelx zodozelx zol gral vuzuvem.", teach: true }, { text: "zogozelx zodozelx zol gral blragel vuzuvem.", teach: true }, { text: "zogozelx thubom zol gral vuzuvem.", teach: true }],
      reject: [],
      differ: [["zogozelx zodozelx zal gral vuzuvem.", "zogozelx zodozelx zol gral vuzuvem."]],
    },
    {
      id: "reading.frequencyScale",
      shape: "partner",
      summary: "digitless hral after a rank join: how often",
      slots: [{ letters: ["h"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.RANK_SERIES" } },
      at: ["afterListJoin"],
      reads: {
        class: "detail:degree",
        classKey: "reading:frequencyScale",
        classNote: "The scale a rank join ranks by, *how often*: a shared detail on the list term, never a restrictor on the clause",
      },
      status: "allowed",
      cite: { anchor: "comparative-arity.md#frequency-scale", quote: "Only digitless `hral` sets this scale; other number words do not rank how often." },
      accept: [{ text: "zazozon zalazun zol hral vowurol.", teach: true }, { text: "zazozon zalazun zuol hral vowurol.", teach: true }],
      reject: [{ text: "zazozon zalazun zol hradol vowurol.", rejection: "rankJoinNumberManner" }],
    },
    {
      id: "sentence.sharedAfterJoin.scale",
      shape: "placement",
      summary: "digitless bral after a rank join: how late",
      taughtAt: "comparative-arity.md#time-scale",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["b"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }, min: 1, max: 1 }] },
      reads: { class: "link", classKey: "shared:scale" },
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." },
        { anchor: "comparative-arity.md#time-scale", quote: "Write digitless **`bral`** (*later*) in the same place, right after the rank join." },
      ],
      noTeaching: {
        "list-structure.md#a-word-for-the-whole-list": "The quote states what a SHARED word after a rank join says; digitless bral there is taught later, at comparative-arity.md#time-scale, where its teaching witnesses stand.",
      },
      accept: [{ text: "zazozon zalazun zol bral vavurol.", teach: true }, { text: "zazozon zalazun zuol bral vavurol.", teach: true }],
      reject: [],
    },

    // ---- two amounts that rise together: "two clauses on `xoel` / `xuol`, each with exactly one digitless number" is in
    // no field, so the row names `covaryingScales` ----
    {
      id: "reading.covarying",
      shape: "predicate",
      summary: "digitless gral, hral or bral in each of two clauses joined with xoel or xuol: the two scales move together or apart",
      predicate: "covaryingScales",
      reads: {
        class: "link",
        classKey: "reading:covarying",
        classNote: "Two clauses joined on `xoel` or `xuol`, each with exactly one digitless `gral`, `hral` or `bral` of its own: each number is its clause's scale (its `values.scale`: `amount`, `frequency`, `time`), and the `covarying` link on the reading around the join says the two scales move together (`direction` `same`, on `oe`) or apart (`opposite`, on `uo`), with `scales` in clause order. No claim of cause. A number with digits is an ordinary amount; a clause with two digitless numbers, or a third clause, gets no covarying reading",
      },
      status: "allowed",
      cite: { anchor: "comparative-arity.md#covarying", quote: "Only a digitless number is a scale here; a number with digits is an ordinary amount." },
      accept: [
        { text: "zazozon hral vowurol xoel zalazun hral vezuvel.", teach: true },
        { text: "zazozon hral vowurol xuol zalazun hral vezuvel.", teach: true },
        { text: "zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.", teach: true },
      ],
      reject: [],
      differ: [["zazozon hral vowurol xoel zalazun hral vezuvel.", "zazozon hragel vowurol xoel zalazun hragel vezuvel."]],
    },

    // ---- the factor (*twice as … as*): a signed `/h/` number with digits right after an equative's shared scale ----
    {
      id: "sentence.npJoinClose.factor",
      shape: "partner",
      summary: "ratio number after an equative scale",
      taughtAt: "comparative-arity.md#factor",
      slots: [{ letters: ["h"], family: ["number"], body: { markers: ["ra", "ru"], digits: { min: 1 } } }],
      partner: { side: "before", need: "required", adjacent: true, slot: { letters: ["g"] } },
      at: ["afterListJoin"],
      reads: { class: "link", classKey: "shared:scale" },
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." },
        { anchor: "comparative-arity.md#factor", quote: "then a factor number right after the adjective" },
        { anchor: "comparative-arity.md#factor", quote: "The factor hosts nothing, so no `bl-` word comes after it." },
      ],
      noTeaching: {
        "list-structure.md#a-word-for-the-whole-list": "The quote states what a SHARED word after a tie says; the factor number is taught later, at comparative-arity.md#factor, where its teaching witnesses stand.",
      },
      accept: [{ text: "zazozon zalazun zoel gelazem hradol.", teach: true }, { text: "zalazun zazozon zoel gelazem hrudol.", teach: true }],
      reject: [{ text: "zazozon zalazun zoel gelazem hradol blragel.", rejection: "slotlessHost" }],
    },
  ],
  prose: {
    judged: ["comparative-arity.md"],
    noise: [
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "With no name, the join stands alone before the adjective, and the sentence says that nobody is at that end.",
        why: "the meaning of the empty superlative (`zol gamahum.` is accepted); no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "The sentence doesn't say why nothing is on top (a tie, no end to the scale, or items that do not compare).",
        why: "what the empty superlative leaves unsaid; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "The ending on a join with no names says how much you claim.",
        why: "the meaning of the join's ending; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "Closed `zol` states it as a fact, and open `zom` says only that no top one comes to mind.",
        why: "the meaning of closed and open `zol` / `zom`; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "**Compare with:** a rank join with no shared adjective is an ordinary [rank join](rank-joins.md#rank-joins), which says which item matters more (*A matters more than B*).",
        why: "a cross-reference to rank joins",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "*No more challenging than* says less: the first name is below the second or tied with them.",
        why: "the meaning of an English phrasing",
      },
      {
        anchor: "comparative-arity.md#full-comparative-arity",
        quote: "English *no more … than* often hints that neither is very challenging, and the Ageben sentence doesn't say that.",
        why: "what the Ageben sentence leaves unsaid; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#place-on-a-scale",
        quote: "A name holds only one place on a scale: if Azozon is the second biggest, Azozon is neither the biggest nor the third biggest.",
        why: "a consequence of the solver's place on a scale; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#manner-scale",
        quote: "With a verb, every name in the rank does the act: in both `zalazun zazozon zol hahunom vowurol` and `zalazun zazozon zoel hahunom vowurol`, Alazun and Azozon both walk.",
        why: "the reading of a rank on a verb (every name does the act); no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#manner-scale",
        quote: "The rank or the tie compares only how they walk.",
        why: "the reading of the manner scale; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#manner-scale",
        quote: "With `g` after `zol` and no verb, the same root is a quality of the people:",
        why: "a lead-in to a contrasting example",
      },
      {
        anchor: "comparative-arity.md#amount-scale",
        quote: "The rank join stays the same, and the shared word is **`gral`**, a [digitless number](digitless-exponents.md#a-number-with-no-digits): a number word that gives no value.",
        why: "defines a digitless number; no form is ruled out",
      },
      {
        anchor: "comparative-arity.md#covarying",
        quote: "**Compare with:** `xoel` / `xuol` state only that the two go together, not which one causes the other.",
        why: "the meaning of `xoel` / `xuol` (no cause is claimed); no form is ruled out",
      },
      { anchor: "comparative-arity.md#intermediate-english-to-ageben", quote: "*There is no heaviest.*", why: "an exercise prompt" },
      { anchor: "comparative-arity.md#intermediate-ageben-to-english", quote: "*Alazun is no heavier than Azozon.*", why: "an exercise answer" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
