// The rows of measures-and-percent.md, initials.md, open-ranges.md and generations.md (the numbers family):
// measures, percent, initials, rays and generations; what the engines do today (filled in P3 of grammar-tables-numbers).
// open-ranges.md#rays's rule that both ends of a range are one kind of number is `rangeEndpointKind` (hooks/in-clause.ts).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/measures.ts",
  constructions: [
    // The amount after a closed hosted `/b/` (modifier-rules.ts `closedTail`); the token `Amount` is a `/ɡ/` number with
    // no ordinal or label marker right after a `HostedB` (mark-context.ts `isAmountAt`). `classKeyOf` reads
    // `hUnitRule.G` as `slot:hosted`. The body lists the plain count markers only; *any marker but ordinal and label*,
    // a hosted (not plain) `/b/` and the skip over a slot-filling join are in no field (run-state R6, Fields).
    {
      id: "sentence.hUnitRule.G",
      shape: "placement",
      summary: "amount on a hosted /b/ (signed offset)",
      taughtAt: "measures-and-percent.md#measure-phrases",
      placement: {
        scope: "word",
        positions: [
          { name: "host", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
          { name: "hosted", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "amount", slot: { roles: ["adjective"], family: ["number"], body: { markers: ["ra", "ru"] } }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "slot:hosted" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "The relation word is then the `bl-` word's **host**, and the `bl-` word completes the relation." },
        {
          anchor: "measures-and-percent.md#measure-phrases",
          quote: "For a price (*for five grams*), put the same measure phrase in a `bl-` word after the [exchange](/relations#exchange) word `heham`, whose `bl-` word names what is given in return.",
        },
      ],
      agentText: [
        { anchor: "measures-and-percent.md#measure-phrases", says: "Price (*for five grams*) = the measure phrase in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `heham` (`zazozon danal heham bluberem grazal veham.` = Azozon trades a book for five grams)." },
      ],
      noTeaching: {
        "clause.md#extra-nouns": "clause.md cites only what a host is; a signed amount on a hosted bl- word needs measure phrases, taught at measures-and-percent.md#measure-phrases.",
      },
      accept: [{ text: "zazozon danal heham bluberem grazal veham.", teach: true }, "zazozon thevum blugorum grugel vowurol bahelan."],
      reject: [],
    },
    // A trace mark of `numberFeatures` (construction-trace.ts) on a digit group with percent; the parser runs nothing.
    {
      id: "number.percent",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "percent / percentage points",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "percent" }],
      status: "allowed",
      cite: [{
        anchor: "measures-and-percent.md#percent-and-percentage-points",
        quote: "To give a percent of a whole (*25% of the cats*), end the digits of a count number (`ra` / `ru`) with **`yo`**.",
      }, { anchor: "digitless-exponents.md#exponents", quote: "`yo` and `yu`: each closes its figure, `yo` a percent such as *25%* and `yu` a count of percentage points such as *+2 pp*." }],
      agentText: [
        { anchor: "digitless-exponents.md#exponents", says: "`yo`{data-form=form.numberWord.percent} = percent closer (*25%*); `yu`{data-form=form.numberWord.percentagePoints} = percentage-point closer (*+2 pp*)." },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "percent of a whole = count number (`ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus}) with `yo`{data-form=form.numberWord.percent} after its digits, on the noun for the whole in the `/ɡ/` role of a count: `zogozelx g+25%` (spoken `zogozelx gradozayol`) = 25% of the cats.", name: "percent-of-whole" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "`yo`{data-form=form.numberWord.percent} = a portion of the whole; no `yo`{data-form=form.numberWord.percent} = a count (`zogozelx g+25 vehohel.` 25 cats sit / `zogozelx g+25% vehohel.` 25% of the cats sit).", name: "portion-of-whole" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "`yu`{data-form=form.numberWord.percentagePoints} = percentage points, point-scale amount or delta (`gradoyul` two percentage points / `gradoyol` two percent); both = digits ÷ 100.", name: "percentage-points-point" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Order in the word: integer digits, optional `ye`{data-form=form.numberWord.decimalPoint} + fractional digits, `yo`{data-form=form.numberWord.percent} or `yu`{data-form=form.numberWord.percentagePoints}, ending (`g+2.5%` = `gradoyezayol`); say the digits you mean (`g+100%` = `grabamomoyol`).", name: "order-in-word" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "`ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus} only; at most one `yo`{data-form=form.numberWord.percent} / `yu`{data-form=form.numberWord.percentagePoints} group; no `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} in that word; endings `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`gradozayom`), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named label, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume.", name: "only-at-most" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Writing: `%` = `yo`{data-form=form.numberWord.percent}, `%*` = `yu`{data-form=form.numberWord.percentagePoints}, sign `+` / `-`.", name: "writing-sign" },
      ],
      noTeaching: {
        "digitless-exponents.md#exponents": "The section lists `yo` and `yu` in its table of markers only; percent figures and their examples are taught at measures-and-percent.md#percent-and-percentage-points.",
      },
      accept: [
        { text: "zogozelx g+25% vehohel.", teach: true }, "zogozelx g-25%* vehohel.", "zogozelx gradoyul vehohel.", "zogozelx gradoyezayol vehohel.",
        "zogozelx gradozayom vehohel.", "zogozelx gradozayon vehohel.", "zogozelx g+25% vehohel. zogozelx gradozayor vehohel.",
      ],
      // `yo` before the decimal point's `ye`: the word grammar gives no word.
      reject: ["zogozelx gradoyoyezal vehohel."],
      differ: [["zogozelx g+25 vehohel.", "zogozelx g+25% vehohel."], ["zogozelx gradoyol vehohel.", "zogozelx gradoyul vehohel."]],
      // The written number and its spoken form: `%` is `yo`, `%*` is `yu`, and the sign is the marker.
      same: [
        ["zogozelx g+25% vehohel.", "zogozelx gradozayol vehohel."], ["zogozelx g+2.5% vehohel.", "zogozelx gradoyezayol vehohel."],
        ["zogozelx g+2%* vehohel.", "zogozelx gradoyul vehohel."], ["zogozelx g-2% vehohel.", "zogozelx grudoyol vehohel."],
      ],
      reader: { says: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Plain noun: `zogozelx grudol vehohel.` half of the cats sit / `zogozelx gradol vehohel.` two cats sit; `zedudal grugel vehohel.` a third of the tea.", name: "plain-noun-half" },
      ] },
      choose: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", name: "points-changed-in", picks: [{ form: "a measure phrase on `oduru`: `zuderem bodurum gradol vabuhom.` = the cost rose two percentage points", when: "points changed, in a clause" }, { form: "`zuderem gradoyol` = two percent of the cost", when: "a share of the thing" }] },
      ],
    },
    // Percent on any marker but `ra` and `ru`: a rank from either end, a label below zero, a plus-or-minus number off
    // `/w/` and a calendar date (`_#`, whose marker reads `re`; a plain `_` code with `%` is no word). The bound on `/w/`
    // is the exception (stacked-markers.md#stacked-markers), so the `rua` slots name every letter but `w`; `rua` on `/ɡ/`
    // fails first under `number.reserved.boundOnG`. The other slots name no letter, so they read a numeric prefix's body
    // too, where the word grammar already gives no word (`zrogeyoxezuyol`).
    {
      id: "number.percentMarker",
      shape: "word",
      rejection: "percentMarker",
      slotsList: "rejected",
      slots: [
        { family: ["number", "x"], body: { markers: ["ro", "ruo", "rue", "re"], percent: true } },
        { family: ["number", "x"], body: { markers: ["ro", "ruo", "rue", "re"], percentPoints: true } },
        { roles: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "act", "joiner"], family: ["number", "x"], body: { markers: ["rua"], percent: true } },
        { roles: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "act", "joiner"], family: ["number", "x"], body: { markers: ["rua"], percentPoints: true } },
      ],
      status: "allowed",
      message: "only a `ra` or `ru` number takes `yo` or `yu` (`g+25%`, `gradozayol`), and a plus-or-minus bound on /w/ (`w+-2%`); a rank or a label takes neither",
      cite: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "Only a `ra` or `ru` number takes `yo` or `yu`." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "The bound also takes `yo` and `yu`, which no other stacked marker does." },
      ],
      agentText: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", saidBy: "number.percent#only-at-most" },
      ],
      accept: [
        { text: "zogozelx g+25% vehohel.", teach: true }, "zogozelx g-25%* vehohel.", "zogozelx g#25 vehohel.",
        { text: "zogozelx wruadoyul g+40% vehohel.", teach: true }, "zazozon dogozelx w+-5% g+100 vayebel.",
      ],
      reject: [
        "zogozelx g#25% vehohel.",
        "zogozelx grodozayol vehohel.",
        "zogozelx g#25%* vehohel.",
        "zogozelx g#-25% vehohel.",
        "zazozon h+-25% vowurol.",
        "zazozon hruadozayul vowurol.",
        "zogozelx g_-25% vehohel.",
        "zogozelx g_#25% vehohel.",
      ],
    },
    // `yo` or `yu` on two or more digit groups (`g+2%,300%`); one percent group after several digit groups (`g+2,300%`)
    // is a word. The slot names no letter, so it reads a numeric prefix's body too.
    {
      id: "number.percentGroups",
      shape: "word",
      rejection: "percentGroups",
      slotsList: "rejected",
      slots: [{ family: ["number", "x"], body: { percentGroups: { min: 2 } } }],
      status: "allowed",
      message: "a number word has at most one `yo` or `yu` group (`g+2,300%`)",
      cite: [{ anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "The word has at most one `yo` or `yu` group" }],
      agentText: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", saidBy: "number.percent#only-at-most" },
      ],
      accept: ["zogozelx g+2,300% vehohel.", { text: "zogozelx g+25% vehohel.", teach: true }],
      reject: ["zogozelx g+2%,300% vehohel.", "zogozelx g+2%*,300% vehohel.", "zogozelx g+2%,003% vehohel."],
    },
    // `yo` or `yu` on a digit group before the last (`g+2%,300`): the percent comes after every digit group. A second
    // percent group fails first under `number.percentGroups`. The slot names no letter, so it reads a numeric prefix's body too.
    {
      id: "number.percentNotLast",
      shape: "word",
      rejection: "percentNotLast",
      slotsList: "rejected",
      slots: [{ family: ["number", "x"], body: { percentNotLast: true } }],
      status: "allowed",
      message: "`yo` or `yu` goes on the last digit group (`g+2,300%`)",
      cite: [{ anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "then `yo` or `yu`, then the ending" }],
      accept: ["zogozelx g+2,300% vehohel.", { text: "zogozelx g+25% vehohel.", teach: true }],
      reject: ["zogozelx g+2%,300 vehohel."],
    },
    // An exponent with digits in a word that has `yo` or `yu`, on its own group or on another (`g+2e3,5%`). The slots
    // name no letter, so they read a numeric prefix's body too.
    {
      id: "number.percentExponent",
      shape: "word",
      rejection: "percentExponent",
      slotsList: "rejected",
      slots: [{ family: ["number", "x"], body: { percent: true, exponent: {} } }, { family: ["number", "x"], body: { percentPoints: true, exponent: {} } }],
      status: "allowed",
      message: "a number with `yo` or `yu` takes no exponent (`wa`, `wu`); say the digits you mean (`g+2000%`)",
      cite: [{ anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "you leave the exponent syllables `wa` and `wu` off it" }],
      agentText: [
        { anchor: "measures-and-percent.md#percent-and-percentage-points", saidBy: "number.percent#order-in-word" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", saidBy: "number.percent#only-at-most" },
      ],
      accept: ["zogozelx g+2000% vehohel.", "zogozelx g+2e3 vehohel.", { text: "g+100%", teach: true }],
      reject: [
        "zogozelx g+2e3% vehohel.",
        "zogozelx grawageyadoyol vehohel.",
        "zogozelx g+2e3%* vehohel.",
        "zogozelx g-2e-3% vehohel.",
        "zogozelx g+e3% vehohel.",
        "zogozelx g+2e3,5% vehohel.",
        "zrawageyabayoxezuyol vayebel.",
      ],
    },
    // A `bl-` word after a hosted measure amount. Raised after the parse fails (`diagnoseParseError`, enforce.ts): the
    // parse stopped on a `HostedB` or `HostedOdo`, which mark-context.ts gives a `bl-` word after `Amount`, `Factor`,
    // `HScale` or `HZone`. That site still runs its code; `onFailure` states it on the failed stream. The equative's
    // factor half is the comparatives batch's.
    {
      id: "slotlessHost",
      shape: "predicate",
      rejection: "slotlessHost",
      onFailure: { at: ["HostedB", "HostedOdo"], before: [{}] },
      slots: [{ roles: ["extraNoun"] }],
      status: "closed",
      decision: "D-45",
      advice: "A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`).",
      message: "a measure amount or an equative's factor takes no bl- word after it; a plain /b/ there is the recipient",
      cite: [{ anchor: "measures-and-percent.md#measure-phrases", quote: "The amount itself hosts nothing, so no `bl-` word comes after it." }],
      agentText: [
        { anchor: "measures-and-percent.md#measure-phrases", says: "The amount hosts nothing → no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it; a plain `/b/` there = the recipient (`zazozon duberem grazal balazun varal.` = pays Alazun five grams)." },
      ],
      accept: ["zazozon thevum blugorum grugel vowurol bahelan.", { text: "zazozon duberem grazal balazun varal.", teach: true }],
      reject: ["zazozon thevum blugorum grugel blahelan vowurol."],
    },
    // The same rule on a unit that is not hosted (`/z/`, `/d/`, a plain `/b/`): any other `/ɡ/` number hosts a `bl-`
    // word, so the parse would not fail, and `enforceLocks` (`enforceUnitAmountHost`, enforce-word.ts) raises it before
    // the parse. The amount is the `ra` or `ru` number right after a stock unit's `-m` word (stock-units.ts), and the
    // fraction after that count; no field or set names a stock unit.
    {
      id: "slotlessHost.unit",
      shape: "predicate",
      rejection: "slotlessHost",
      slots: [{ roles: ["extraNoun"], bl: true }],
      predicate: "enforceLocks",
      status: "closed",
      decision: "D-45",
      advice: "A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`).",
      cite: [{ anchor: "measures-and-percent.md#measure-phrases", quote: "The amount itself hosts nothing, so no `bl-` word comes after it." }],
      agentText: [
        { anchor: "measures-and-percent.md#measure-phrases", saidBy: "slotlessHost" },
      ],
      accept: [{ text: "zazozon duberem grazal balazun varal.", teach: true }, "zazozon danal gragel blalazun vayebel."],
      reject: [
        "zazozon duberem grazal blalazun varal.",
        "zazozon bozerom gradol blalazun vowurol.",
        "zazerom gragel blalazun vuzuvem.",
        "zazozon vowurol bugorum grabal grugel blalazun.",
      ],
    },
  ],
  prose: {
    judged: ["measures-and-percent.md", "initials.md", "open-ranges.md", "generations.md"],
    noise: [
      {
        anchor: "measures-and-percent.md#stock-units",
        quote: "In every row the unit is the `-m` word and the everyday meaning is the `-l` word on the same root",
        why: "describes the table's rows",
      },
      {
        anchor: "initials.md#initials",
        quote: "You take the first consonant and not the first letter because every root starts with a vowel, so first letters would leave only four choices.",
        why: "why initials are built so; the engine never sees the title they abbreviate",
      },
      {
        anchor: "initials.md#initials",
        quote: "Initials are the office's official designation, so they take the `@`; without it, `z_nl` is only a code.",
        why: "a reading contrast: `z_nl` and `z@_nl` both parse",
      },
      { anchor: "initials.md#advanced-pick-one", quote: "Every root starts with a vowel, so first letters (`eo`) would tell almost nothing.", why: "a practice answer" },
      {
        anchor: "initials.md#advanced-fix-it",
        quote: "Initials are the office's official designation, so they take **-n** (`@`); without it, `_vz` is only a code.",
        why: "a practice answer: `_vz` and `@_vz` both parse",
      },
      { anchor: "open-ranges.md#open-and-named-ranges", quote: "A ray gives a range only one end, for *5 or more* and *less than 5*.", why: "the page overview: defines a ray" },
      { anchor: "open-ranges.md#rays", quote: "each describe a **ray**: a band with only one end.", why: "a definition; no form is ruled out" },
      { anchor: "open-ranges.md#rays", quote: "*5 or more* starts at 5 and has no upper end, so it runs from 5 to +∞, and `oel` keeps the 5 in:", why: "a reading claim; no form is ruled out" },
      { anchor: "open-ranges.md#rays", quote: "*Less than 5* has no lower end and stops before 5.", why: "a reading claim; no form is ruled out" },
      { anchor: "open-ranges.md#rays", quote: "For counts, −∞ reads as *no lower limit*", why: "a reading claim; no form is ruled out" },
      {
        anchor: "open-ranges.md#rays",
        quote: "That is not a ray: `zruwal oel zrazal` has no lower end, and `zral oel zrazal` has one you leave unsaid.",
        why: "a reading contrast: both parse",
      },
      { anchor: "open-ranges.md#rays", quote: "a rank join on one number is not a ray", why: "a comparison with rank joins (`zrazal zol`, `zrazal zaol`, both parse)" },
      { anchor: "open-ranges.md#named-ranges", quote: '<a id="half-open-exclude-the-high-end-only"></a>', why: "an anchor tag read as a sentence" },
      {
        anchor: "open-ranges.md#named-ranges",
        quote: "`uol` leaves out both ends, and `ual` keeps only what lies outside the range",
        why: "a reading claim: what the range hooks pick; no form is ruled out",
      },
      {
        anchor: "generations.md#generations",
        quote: "The same forms name close kin (parents, siblings, children) but never side branches such as aunts or cousins, which you reach in steps through close kin.",
        why: "the page overview: a reading claim",
      },
      {
        anchor: "generations.md#generation-counting",
        quote: "but only among the members of that generation (its **cohort**).",
        why: "a reading claim: what a rank counts among",
      },
      { anchor: "generations.md#generation-counting", quote: "The table shows every form in shorthand, which is easy to scan.", why: "describes the table" },
      {
        anchor: "generations.md#generation-counting",
        quote: "With no mantissa, the exponent is the only thing the number states",
        why: "a reading claim: `growamol` and `grol` both parse",
      },
      { anchor: "generations.md#generation-counting", quote: "Leave the mantissa off to name a whole cohort, with no member picked.", why: "a reading claim; no form is ruled out" },
      {
        anchor: "generations.md#kin-generations",
        quote: "In a family, the generation forms name close relatives, and never side branches such as aunts, cousins, or nieces.",
        why: "a reading claim; no form is ruled out",
      },
      {
        anchor: "generations.md#kin-generations",
        quote: "a cohort holds only the members attached at the same point of the tree",
        why: "a reading claim: what a cohort holds",
      },
      { anchor: "generations.md#kin-generations", quote: "As a relative of someone it never names that person, since nobody is their own sibling.", why: "a reading claim; no form is ruled out" },
      {
        anchor: "generations.md#kin-generations",
        quote: "With no `bl-` word after a joined subject, each member is a sibling of the others.",
        why: "a reading claim: `zazozon zalazun zal growamol.` parses",
      },
    ],
    pending: [
      {
        anchor: "measures-and-percent.md#fractions",
        quote: "`g-N` right after a noun divides, unless the noun is a [measure](#measure-phrases) unit, which can take a negative amount",
        why: "the gloss and reader give the fraction reading, and no construction id names a fraction for a row to state it (run-state R6, Fields)",
      },
      {
        anchor: "measures-and-percent.md#fractions",
        quote: "A count then a minus is always a fraction, since a unit takes one amount",
        why: "the gloss and reader give the fraction reading, and no construction id names a fraction for a row to state it (run-state R6, Fields)",
      },
    ],
  },
  summaries: {
    texts: [
      { anchor: "measures-and-percent.md#measure-phrases", says: "Unit = abstract sense of an ordinary root (`ozerol` set-square → `ozerom` meter); say that word, never a Latin abbreviation (`m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `kg`, `s`).", name: "unit-abstract-sense", kind: "noise", about: "lexicon", why: "a lexical recipe and translation advice: which Ageben word names a unit; `m`, `kg` and `s` are no Ageben words at all, a fact of word shape and not of units" },
      { anchor: "measures-and-percent.md#measure-phrases", says: "Stock units: 20 roots, unit = `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, everyday meaning = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on the same root (`ugorul` hourglass / `ugorum` hour); groups: rows 1–9 the metric units + the minute (meter … candela), five clock and calendar lengths (hour … year), four customary (inch, foot, mile, pound), heat grade, percentage point.", name: "stock-units-roots", kind: "noise", about: "lexicon", why: "a lexical list of the stock unit roots and how to learn them; each unit and its everyday sense are ordinary `-m` and `-l` words" },
      { anchor: "measures-and-percent.md#measure-phrases", says: "Quantity words (`arolem` heavy, `godurom` duration) = ordinary roots, not units.", name: "quantity-words-heavy", kind: "noise", about: "lexicon", why: "a lexical fact: which roots name a quantity rather than a unit; no form is ruled out" },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Points changed in a clause → measure phrase on `oduru`: `zuderem bodurum gradol vabuhom.` = the cost rose two percentage points; `zuderem gradoyol` = two percent of the cost.", name: "points-changed-in", kind: "noise", about: "advice", why: "a lexical recipe: the unit `oduru` in a measure phrase says points changed; both forms parse and none is ruled out", home: "choose number.percent#points-changed-in" },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Plain noun: `zogozelx grudol vehohel.` half of the cats sit / `zogozelx gradol vehohel.` two cats sit; `zedudal grugel vehohel.` a third of the tea.", name: "plain-noun-half", kind: "noise", about: "reading", why: "example pairs glossing a fraction against a count; the sentence before states the rule", home: "reader number.percent#plain-noun-half" },
      { anchor: "initials.md#initials", says: "First consonant, not first letter: every root starts with a vowel.", name: "first-consonant-not", kind: "noise", about: "remark", why: "a reason for the initials recipe, whose long title the engine never sees; no form of the code is ruled out" },
      { anchor: "initials.md#initials", says: "Initials can be shared, context sorts it out; a name nobody else has = one published root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}.", name: "initials-can-be", kind: "noise", about: "advice", why: "usage advice: when to give an office a proper name instead; both are ordinary words and no form is ruled out", home: "choose number.code#initials-can-be (src/grammar/numbers/markers.ts)" },
      { anchor: "generations.md#generation-counting", says: "`eK` = K steps deeper (descendants, nested deeper); `e-K` = K steps up (ancestors, enclosing layer).", name: "k-steps-deeper", kind: "noise", about: "reading", why: "a gloss of what each sign of the exponent means; both signs parse, and the reading keeps the signed exponent as written", home: "reader number.exponent#k-steps-deeper (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#generation-counting", says: "Mantissa = which member of that generation's cohort, counted from the start or the end among that cohort only; no mantissa = the cohort as a whole (before a digitless exponent the mantissa picks the kind of value instead: special-values.md#infinity-zero-and-hyperbole).", name: "mantissa-which-member", kind: "noise", about: "reading", why: "a gloss of what the mantissa picks within a generation; with or without one the form parses and no form is ruled out", home: "reader number.exponent#mantissa-which-member (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#kin-generations", says: "generation numbers name close kin only, never a side branch (aunts, cousins, nieces): a cohort holds only the members attached at the same point of the family tree.", name: "generation-numbers-name", kind: "noise", about: "reading", why: "a reading claim: which relatives a generation number names; no word class tells a parent from an aunt, and no form is ruled out", home: "reader number.exponent#generation-numbers-name (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#kin-generations", says: "`growubal` (`e-1`) the layer directly above the focus = parents, not aunts / uncles; `growamol` (`e0`) the others under the same parent = siblings, not cousins; as a relative of someone it never names that person; `growabal` (`e1`) / `growadol` (`e2`) the focus's own children / grandchildren, not nieces / nephews.", name: "layer-directly-above", kind: "noise", about: "reading", why: "a reading claim: which relatives each generation names; the forms parse and no form is ruled out", home: "reader number.exponent#layer-directly-above (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#kin-generations", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject → each member is a sibling of the others: `zazozon zalazun zal growamol.` Mantissa = birth order over everyone in that generation, the focus counted too: `g#1e0` the eldest of that generation (`zalazun g#1e0 blazozon vowurol.` = Alazun, the eldest in Azozon's generation), `g#-1e0` the youngest, `g#2e1` second child; Azozon the firstborn → Azozon's siblings start at `g#2e0`.", name: "no-word-after", kind: "noise", about: "reading", why: "a reading claim: what a generation number on a joined subject means and what the mantissa counts in a kin term (birth order, the focus included); the forms parse and no form is ruled out", home: "reader number.exponent#no-word-after (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#kin-generations", says: "Side branch → steps through close kin, from the person to a close relative, then on from that relative to the one meant: aunt or uncle = two steps, a sibling of a parent, `zalazun growamol bleyel g#1e-1 blazozon vowurol.` Friends, bosses, other non-kin relations are not generations → these forms do not name them.", name: "side-branch-steps", kind: "noise", about: "advice", why: "a recipe for naming a side branch in steps through close kin, and which relations the forms name; each step is a number hosting its own `bl-` word, the rule the sentence before states, and no form is ruled out", home: "choose number.exponent#side-branch-steps (src/grammar/numbers/exponents.ts)" },
      { anchor: "generations.md#kin-generations", says: "Cue: the number says how far up or down the tree; `/b/` says from whom.", name: "cue-number-says", kind: "noise", about: "reading", why: "a mnemonic for the sentence before it: what the number and the `bl-` word each give", home: "reader number.exponent#cue-number-says (src/grammar/numbers/exponents.ts)" },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Fractions, one reason: `g-N` right after a noun divides (one part in N, N ≥ 2; `ru`{data-form=form.numberMarker.minus} divides, as in `hrugel`), unless the noun is a unit, which can take a negative amount.", name: "fractions-one-reason", kind: "pending", why: "the gloss and reader give the fraction reading, and no construction id names a fraction for a row to state it (run-state R6, Fields)" },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "N parts of M = `g+N` then `g-M` (`zogozelx gradol grugel vehohel.` two thirds of the cats).", name: "n-parts-of", kind: "pending", why: "the gloss and reader give the N-of-M reading, and no construction id names a fraction for a row to state it (run-state R6, Fields)" },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Unit: `bozerom grudol` = minus 2 meters → for a fraction of a unit put a count first, even a count of one (`zazozon vowurol bugorum grabal grugel.` a third of an hour); a count then a minus is always a fraction.", name: "unit-minus-meters", kind: "pending", why: "the gloss and reader give the fraction reading, and no construction id names a fraction for a row to state it (run-state R6, Fields)" },
    ],
    order: [
      { anchor: "measures-and-percent.md#measure-phrases", order: ["number.marker.scalarPos (src/grammar/numbers/core.ts)", "noise#unit-abstract-sense", "word.family.number#amount-takes-number (src/grammar/numbers/core.ts)", "sentence.gPackage.G (src/grammar/clause/modifiers.ts)", "sentence.hUnitRule.G", "slotlessHost", "noise#stock-units-roots", "noise#quantity-words-heavy", "word.family.number#shorthand-spelled (src/grammar/numbers/core.ts)"] },
      { anchor: "measures-and-percent.md#percent-and-percentage-points", order: ["number.percent#percent-of-whole", "number.percent#portion-of-whole", "number.percent#percentage-points-point", "number.percent#order-in-word", "number.percent#only-at-most", "number.percent#writing-sign", "noise#points-changed-in", "pending#fractions-one-reason", "noise#plain-noun-half", "pending#n-parts-of", "pending#unit-minus-meters", "number.decimal (src/grammar/numbers/exponents.ts)"] },
      { anchor: "generations.md#generation-counting", order: ["number.exponent#exponent-with-digits (src/grammar/numbers/exponents.ts)", "noise#k-steps-deeper", "noise#mantissa-which-member", "number.exponent#spoken-like-any (src/grammar/numbers/exponents.ts)", "number.exponent#exponent-omitted-focus (src/grammar/numbers/exponents.ts)", "number.exponent#levels-of-outline (src/grammar/numbers/exponents.ts)", "number.exponent#same-when-series (src/grammar/numbers/exponents.ts)", "number.exponent#comma-vs-exponent (src/grammar/numbers/exponents.ts)"] },
      { anchor: "generations.md#kin-generations", order: ["noise#generation-numbers-name", "noise#layer-directly-above", "word.bl (src/grammar/clause/core.ts)", "noise#no-word-after", "noise#side-branch-steps", "noise#cue-number-says"] },
      { anchor: "initials.md#initials", order: ["number.code#initials-of-long (src/grammar/numbers/markers.ts)", "noise#first-consonant-not", "number.code#resumes-without-is (src/grammar/numbers/markers.ts)", "number.code#one-syllable-per (src/grammar/numbers/markers.ts)", "noise#initials-can-be", "number.code#rule-usable-mid (src/grammar/numbers/markers.ts)"] },
      { anchor: "open-ranges.md#rays", order: ["hookJob.span#ray-band-with (src/grammar/hooks/in-clause.ts)", "hookJob.span#as-on-any (src/grammar/hooks/in-clause.ts)", "hookJob.span#or-more-under (src/grammar/hooks/in-clause.ts)", "hookJob.span#on-count-no (src/grammar/hooks/in-clause.ts)", "rangeEndpointKind#ranks-ends-last (src/grammar/hooks/in-clause.ts)", "rangeEndpointKind#both-ends-same (src/grammar/hooks/in-clause.ts)", "hookJob.span#near-miss (src/grammar/hooks/in-clause.ts)"] },
      { anchor: "open-ranges.md#named-ranges", order: ["hookJob.span#range-hook-takes (src/grammar/hooks/in-clause.ts)", "hookJob.span#names-band-as (src/grammar/hooks/in-clause.ts)", "rangeMember#stands-for-one (src/grammar/hooks/in-clause.ts)", "rangeMember#under-question-asks (src/grammar/hooks/in-clause.ts)", "rangeMember#other-range-hooks (src/grammar/hooks/in-clause.ts)"] },
    ],
  },
} satisfies GrammarFile;
