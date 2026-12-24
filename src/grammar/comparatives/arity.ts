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
      slots: [{ roles: ["nextDescriber"] }],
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
      ],
      agentText: [
        { anchor: "comparative-arity.md#place-on-a-scale", says: "*the Nth ADJ-est* = the superlative shape (one name + `zol`) + an ordinal in the degree role, `/w/` right before the adjective: `wrodol` (`w#2`) second, `wrogel` (`w#3`) third; `zazozon zol wrodol gelazem.` = the second biggest.", name: "nth-adj-est" },
        { anchor: "comparative-arity.md#place-on-a-scale", says: "Under `zuol` the place counts from the bottom (`zazozon zuol wrodol gelazem.` = the second smallest).", name: "under-place-counts" },
        { anchor: "comparative-arity.md#place-on-a-scale", says: "One name only: with two names the ordinal has no group to rank within; outside a rank fence an ordinal on `/w/` has no reading.", name: "one-name-only" },
        { anchor: "number-roles.md#number-as-degree", says: "`w#N` only in this shape, one name before `zol` or `zuol`." },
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
      slots: [{ roles: ["adverb"] }],
      sharedAfter: { series: "parser.RANK_SERIES" },
      predicate: "enforceShared",
      status: "allowed",
      message: "the /h/ after a rank join is a manner word; the only number there is digitless h+ (how often)",
      messageAt: "comparative-arity.md#manner-scale",
      cite: [{ anchor: "comparative-arity.md#frequency-scale", quote: "Only digitless `hral` sets this scale; other number words do not rank how often." }, { anchor: "comparative-arity.md#manner-scale", quote: "Keep the same rank join, and write a manner adverb (`/h/`) immediately after it, then the verb." }, { anchor: "comparative-arity.md#factor", quote: "After `zol`, a number on `/h/` is not a factor; it is an ordinary *N times* on the clause." }],
      agentText: [
        { anchor: "comparative-arity.md#manner-scale", says: "rank how they act = names, rank join, a manner adverb (`/h/`) immediately after the join, then the verb; the first name is higher on that manner: `zalazun zazozon zol hahunom vowurol.` = Alazun walks more intensely than Azozon.", name: "rank-how-they" },
        { anchor: "comparative-arity.md#manner-scale", says: "One name = *the most* (`zalazun zol hahunom vowurol.`); tie `zoel` = *as … as* (`zalazun zazozon zoel hahunom vowurol.`).", name: "one-name-most" },
        { anchor: "comparative-arity.md#frequency-scale", says: "Only digitless `hral` sets this scale; other number words do not rank how often." },
        { anchor: "comparative-arity.md#factor", says: "*Three times bigger* usually = the same ratio → `zoel` + `hragel`, not rank `zol`; after `zol` a number `/h/` = an ordinary *N times* on the clause." },
      ],
      noTeaching: {
        "comparative-arity.md#factor": "The section states the `zol` case in prose only, as the contrast to the factor; its examples are the factor row's, under a tie.",
      },
      accept: [
        { text: "zazozon zalazun zol hral vowurol.", teach: true },
        "zazozon zalazun zol hahunom vowurol.",
        "zazozon zalazun zol vowurol hradol.",
        "zazozon zalazun zol gelazem hradol.",
        { text: "zalazun zazozon zol hahunom vowurol.", teach: true },
        { text: "zalazun zol hahunom vowurol.", teach: true },
        { text: "zalazun zazozon zoel hahunom vowurol.", teach: true },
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
      slots: [{ roles: ["adjective"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }],
      sharedAfter: { series: "parser.RANK_SERIES" },
      reads: { class: "detail:degree", classKey: "reading:amountScale", classAnchor: "vague-amounts.md", classNote: "frame-or-detail unclear; see report" },
      prefer: { preferSlot: "afterHost", realize: "sharedNumberLeaf" },
      status: "allowed",
      cite: [
        { anchor: "vague-amounts.md#vague-amounts", quote: "After the join comes the scale you already know" },
        { anchor: "comparative-arity.md#amount-scale", quote: "After a rank join it means *by amount*." },
        { anchor: "comparative-arity.md#amount-scale", quote: "A count needs no unit noun: the unit is the thing counted." },
        { anchor: "comparative-arity.md#amount-scale", quote: "`gral` names the scale only after a rank join." },
      ],
      agentText: [
        { anchor: "comparative-arity.md#amount-scale", says: "rank how many or how much = names, rank join, digitless `gral` as the shared word (after a rank join = *by amount*), then the verb: `zogozelx zodozelx zol gral vuzuvem.` = there are more cats than dogs; `zuol` = fewer (`zogozelx zodozelx zuol gral vuzuvem.`); `zoel` = as many as (`zogozelx zodozelx zoel gral vuzuvem.`).", name: "rank-how-many" },
        { anchor: "comparative-arity.md#amount-scale", says: "The same `gral` for counted and measured nouns (`zedudal zogudal zol gral vuzuvem.` = there is more tea than coffee).", name: "same-for-counted" },
        { anchor: "comparative-arity.md#amount-scale", says: "`gral` = you counted or measured; open `gram` = a rough impression, *it looks like more* (`zogozelx zodozelx zol gram vuzuvem.`).", name: "you-counted-or" },
        { anchor: "comparative-arity.md#amount-scale", says: "How many more = the difference in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `gral`, no unit noun for a count (`zogozelx zodozelx zol gral blragel vuzuvem.` = three more cats than dogs).", name: "how-many-more" },
        { anchor: "comparative-arity.md#amount-scale", says: "Near misses: after set join `a`{data-form=parser.JOIN_SERIES.and} the shared `gral` describes each item (`zogozelx zodozelx zal gral vuzuvem.` = several cats and several dogs); a named quantity (weight, time) takes its own word (`garolem`, `godurom`).", name: "near-misses-after" },
        { anchor: "vague-amounts.md#vague-amounts", says: "*many* / *few* / *often* / *late* = a comparison against a named bar: a `/th/` stance word right before the rank join, then the scale (`gral` amount, `hral` how often, `bral` when)." },
      ],
      accept: [
        { text: "zogozelx zodozelx zol gral vuzuvem.", teach: true },
        { text: "zogozelx zodozelx zol gral blragel vuzuvem.", teach: true },
        { text: "zogozelx thubom zol gral vuzuvem.", teach: true },
        { text: "zedudal zogudal zol gral vuzuvem.", teach: true },
        { text: "zogozelx zodozelx zol gram vuzuvem.", teach: true },
      ],
      reject: [],
      differ: [["zogozelx zodozelx zal gral vuzuvem.", "zogozelx zodozelx zol gral vuzuvem."]],
    },
    {
      id: "reading.frequencyScale",
      shape: "partner",
      summary: "digitless hral after a rank join: how often",
      slots: [{ roles: ["adverb"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }],
      sharedAfter: { series: "parser.RANK_SERIES" },
      reads: {
        class: "detail:degree",
        classKey: "reading:frequencyScale",
        classNote: "The scale a rank join ranks by, *how often*: a shared detail on the list term, never a restrictor on the clause",
      },
      status: "allowed",
      cite: [{ anchor: "comparative-arity.md#frequency-scale", quote: "Only digitless `hral` sets this scale; other number words do not rank how often." }],
      agentText: [
        { anchor: "comparative-arity.md#frequency-scale", says: "rank how often = digitless `hral` (*multiple times*) in the manner role, right after the rank join, then the verb: `zazozon zalazun zol hral vowurol.` = Azozon walks more often than Alazun; `zuol` = less often (`zazozon zalazun zuol hral vowurol.`)." },
        { anchor: "comparative-arity.md#frequency-scale", saidBy: "rankJoinNumberManner" },
      ],
      accept: [{ text: "zazozon zalazun zol hral vowurol.", teach: true }, { text: "zazozon zalazun zuol hral vowurol.", teach: true }],
      reject: [{ text: "zazozon zalazun zol hradol vowurol.", rejection: "rankJoinNumberManner" }],
    },
    {
      id: "sentence.sharedAfterJoin.scale",
      shape: "placement",
      summary: "digitless bral after a rank join: how late",
      taughtAt: "comparative-arity.md#time-scale",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { roles: ["extraNoun"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 } } }, min: 1, max: 1 }] },
      reads: { class: "link", classKey: "shared:scale" },
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." },
        { anchor: "comparative-arity.md#time-scale", quote: "Write digitless **`bral`** (*later*) in the same place, right after the rank join." },
      ],
      agentText: [
        { anchor: "comparative-arity.md#time-scale", says: "rank when = digitless `bral` (*later*) right after the rank join, then the verb.", name: "rank-when-digitless" },
        { anchor: "comparative-arity.md#time-scale", says: "`zol` = *later than* (`zazozon zalazun zol bral vavurol.`); `zuol` = *earlier than* (`zazozon zalazun zuol bral vavurol.`).", name: "later-than-earlier" },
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
      cite: [{ anchor: "comparative-arity.md#covarying", quote: "Only a digitless number is a scale here; a number with digits is an ordinary amount." }],
      agentText: [
        { anchor: "comparative-arity.md#covarying", says: "*the more …, the more …* = a digitless number word in each clause (`hral` how often, `gral` how many or how much, `bral` how late), the clauses joined with `xoel`: under the equal-rank join each amount is a scale, and the two move in step (`zazozon hral vowurol xoel zalazun hral vezuvel.` = the more Azozon walks, the more Alazun sleeps).", name: "more-more-digitless" },
        { anchor: "comparative-arity.md#covarying", says: "*The more …, the less …* = `xuol`: when the first scale rises, the second falls (`zazozon hral vowurol xuol zalazun hral vezuvel.`).", name: "more-less-when" },
        { anchor: "comparative-arity.md#covarying", says: "The two clauses need not use the same word; each word keeps its usual place (`gral` after its noun, `bral` in `/b/`); a number with digits = an ordinary amount, not a scale (`zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.` = the more cats there are, the more dogs there are).", name: "two-clauses-need" },
      ],
      accept: [
        { text: "zazozon hral vowurol xoel zalazun hral vezuvel.", teach: true },
        { text: "zazozon hral vowurol xuol zalazun hral vezuvel.", teach: true },
        { text: "zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.", teach: true },
      ],
      reject: [],
      differ: [["zazozon hral vowurol xoel zalazun hral vezuvel.", "zazozon hragel vowurol xoel zalazun hragel vezuvel."]],
      reader: { says: [
        { anchor: "comparative-arity.md#covarying", says: "States only that the two go together, not which one causes the other; cause → a causation hinge." },
      ] },
    },

    // ---- the factor (*twice as … as*): a signed `/h/` number with digits right after an equative's shared scale ----
    {
      id: "sentence.npJoinClose.factor",
      shape: "partner",
      summary: "ratio number after an equative scale",
      taughtAt: "comparative-arity.md#factor",
      slots: [{ roles: ["adverb"], family: ["number"], body: { markers: ["ra", "ru"], digits: { min: 1 } } }],
      partner: { side: "before", need: "required", adjacent: true, slot: { roles: ["adjective"] } },
      at: ["afterListJoin"],
      reads: { class: "link", classKey: "shared:scale" },
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." },
        { anchor: "comparative-arity.md#factor", quote: "then a factor number right after the adjective" },
        { anchor: "comparative-arity.md#factor", quote: "The factor hosts nothing, so no `bl-` word comes after it." },
      ],
      agentText: [
        { anchor: "comparative-arity.md#factor", says: "*N times as ADJ as* = equative `zoel` + the shared adjective + a factor number right after the adjective (`/h/` + marker `ra`{data-form=form.numberMarker.plus}): the first name is at N times the second's height on the scale (`zazozon zalazun zoel gelazem hradol.` = twice as big; `zazozon zalazun zoel gelazem hragel.` = three times as big).", name: "n-times-as" },
        { anchor: "comparative-arity.md#factor", says: "Inverse marker `ru`{data-form=form.numberMarker.minus} divides: `hrudol` = *half as* (`zalazun zazozon zoel gelazem hrudol.`).", name: "inverse-marker-divides" },
        { anchor: "comparative-arity.md#factor", says: "The factor hosts nothing: no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it.", name: "factor-hosts-nothing" },
      ],
      noTeaching: {
        "list-structure.md#a-word-for-the-whole-list": "The quote states what a SHARED word after a tie says; the factor number is taught later, at comparative-arity.md#factor, where its teaching witnesses stand.",
      },
      accept: [{ text: "zazozon zalazun zoel gelazem hradol.", teach: true }, { text: "zalazun zazozon zoel gelazem hrudol.", teach: true }],
      reject: [{ text: "zazozon zalazun zoel gelazem hradol blragel.", rejection: "slotlessHost" }],
      choose: [
        { anchor: "comparative-arity.md#factor", picks: [{ form: "a measure noun on the scale, not a factor", when: "a gap in units (*two meters taller*)" }] },
        { anchor: "comparative-arity.md#sizing", picks: [{ form: "a measure noun on the scale", when: "a gap in units" }] },
      ],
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
  summaries: {
    texts: [
      { anchor: "comparative-arity.md#full-comparative-arity", says: "A rank join with no names says only that nothing is at that end, not why (a tie, no end to the scale, items that do not compare); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = a fact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = none comes to mind (`zom gamahum`), unsure → `zom`; tie → `zoel`; someone on top, not saying who → `zor` (`zor gamahum`; `zazozon zalazun zor gamahum` = whichever of the two ranks higher).", name: "rank-join-with", kind: "noise", about: "reading", why: "It glosses the readings of an empty rank join and its endings and points to the tie and `zor`; every form it names is accepted, so no form is ruled out.", home: "reader joinSeries.rankMore#rank-join-with (src/grammar/joins/clauses.ts)" },
      { anchor: "comparative-arity.md#full-comparative-arity", says: "`zom` after 2+ names = others may fit in the ranking too (`zazozon zalazun zahelan zom gamahum`).", name: "after-names-others", kind: "noise", about: "reading", why: "It glosses the open ending's reading after a ranked list; no form is ruled out.", home: "reader joinSeries.rankMore#after-names-others (src/grammar/joins/clauses.ts)" },
      { anchor: "comparative-arity.md#full-comparative-arity", says: "*Not as ADJ as* = `zuol` (`zalazun zazozon zuol gamahum.`); *no more ADJ than* (below or tied) = the `zol` comparison + `zul` (`zalazun zazozon zol gamahum zul.`); firm tie → `zoel`.", name: "not-as-adj", kind: "noise", about: "advice", why: "It maps two English phrasings onto the `zuol` comparison and a whole-list denial with `zul`, forms the rank-join and denial rows state, and points to the tie; no form is ruled out.", home: "choose joinSeries.rankLess#not-as-adj (src/grammar/joins/structure.ts)" },
      { anchor: "comparative-arity.md#place-on-a-scale", says: "A name holds one place only (the second biggest → not the biggest, not the third biggest).", name: "name-holds-one", kind: "noise", about: "reading", why: "It states what the solver concludes from a place on a scale (one place per name and scale); no written form is ruled out.", home: "reader joinSeries.rankMore#name-holds-one (src/grammar/joins/clauses.ts)" },
      { anchor: "comparative-arity.md#place-on-a-scale", says: "Cue: `o`{data-form=form.vowelSeries.back} ≈ rank.", name: "cue-rank", kind: "noise", about: "cue", why: "It is a mnemonic for the vowel; it states no rule on forms.", home: "cue form.vowelSeries.back" },
      { anchor: "comparative-arity.md#manner-scale", says: "Every name in the rank does the act; the rank or the tie compares only how.", name: "every-name-in", kind: "noise", about: "reading", why: "It glosses the reading of a rank on a verb (every name does the act); no form is ruled out.", home: "reader joinSeries.rankMore#every-name-in (src/grammar/joins/clauses.ts)" },
      { anchor: "comparative-arity.md#covarying", says: "States only that the two go together, not which one causes the other; cause → a causation hinge.", kind: "noise", about: "reading", why: "It glosses what the covarying reading leaves unsaid (no cause) and points to the causation hinge; no form is ruled out.", home: "reader reading.covarying" },
      { anchor: "comparative-arity.md#factor", says: "A gap in units (*two meters taller*) → a measure noun on the scale, not a factor.", kind: "noise", about: "advice", why: "It points to a measure noun for a gap in units and names no form of its own; no form is ruled out.", home: "choose sentence.npJoinClose.factor" },
      { anchor: "comparative-arity.md#sizing", says: "A gap in units → a measure noun on the scale.", kind: "noise", about: "advice", why: "It points to a measure noun for a gap in units and names no form of its own; no form is ruled out.", home: "choose sentence.npJoinClose.factor" },
    ],
    order: [
      { anchor: "comparative-arity.md#full-comparative-arity", order: ["shared.scale#pattern-names-rank (src/grammar/joins/structure.ts)", "joinSeries.rankLess (src/grammar/joins/structure.ts)", "shared.scale#count-names-before (src/grammar/joins/structure.ts)", "noise#rank-join-with", "noise#after-names-others", "shared.scale#no-shared-adjective (src/grammar/joins/structure.ts)", "noise#not-as-adj"] },
      { anchor: "comparative-arity.md#place-on-a-scale", order: ["reserved.degreePlaceShape#nth-adj-est", "reserved.degreePlaceShape#under-place-counts", "number.reserved.degreeRank (src/grammar/numbers/roles.ts)", "reserved.degreePlaceShape#one-name-only", "noise#name-holds-one", "number.reserved.degreeCount (src/grammar/numbers/roles.ts)", "noise#cue-rank"] },
      { anchor: "comparative-arity.md#manner-scale", order: ["rankJoinNumberManner#rank-how-they", "rankJoinNumberManner#one-name-most", "noise#every-name-in", "shared.scale#near-misses-after (src/grammar/joins/structure.ts)"] },
      { anchor: "comparative-arity.md#amount-scale", order: ["reading.amountScale#rank-how-many", "reading.amountScale#same-for-counted", "reading.amountScale#you-counted-or", "reading.amountScale#how-many-more", "shared.scale (src/grammar/joins/structure.ts)", "reading.amountScale#near-misses-after"] },
      { anchor: "comparative-arity.md#frequency-scale", order: ["reading.frequencyScale", "rankJoinNumberManner"] },
      { anchor: "comparative-arity.md#time-scale", order: ["sentence.sharedAfterJoin.scale#rank-when-digitless", "sentence.sharedAfterJoin.scale#later-than-earlier"] },
      { anchor: "comparative-arity.md#covarying", order: ["reading.covarying#more-more-digitless", "reading.covarying#more-less-when", "reading.covarying#two-clauses-need", "noise"] },
      { anchor: "comparative-arity.md#factor", order: ["sentence.npJoinClose.factor#n-times-as", "sentence.npJoinClose.factor#inverse-marker-divides", "sentence.npJoinClose.factor#factor-hosts-nothing", "rankJoinNumberManner", "noise"] },
      { anchor: "comparative-arity.md#sizing", order: ["reserved.tieDegree#where-comparison-s (src/grammar/comparatives/core.ts)", "reserved.tieDegree#why-tie-takes (src/grammar/comparatives/core.ts)", "noise"] },
    ],
  },
} satisfies GrammarFile;
