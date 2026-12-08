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
          { name: "host", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
          { name: "hosted", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "amount", slot: { letters: ["g"], body: { markers: ["ra", "ru"] } }, min: 1, max: 1 },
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
      accept: ["zazozon danal heham bluberem grazal veham.", "zazozon thevum blugorum grugel vowurol bahelan."],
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
      cite: {
        anchor: "measures-and-percent.md#percent-and-percentage-points",
        quote: "To give a percent of a whole (*25% of the cats*), end the digits of a count number (`ra` / `ru`) with **`yo`**.",
      },
      accept: ["zogozelx g+25% vehohel."],
      reject: [],
      differ: [["zogozelx g+25 vehohel.", "zogozelx g+25% vehohel."]],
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
      slots: [{ letters: ["b"] }],
      status: "closed",
      decision: "D-45",
      advice: "A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`).",
      message: "a measure amount or an equative's factor takes no bl- word after it; a plain /b/ there is the recipient",
      cite: { anchor: "measures-and-percent.md#measure-phrases", quote: "The amount itself hosts nothing, so no `bl-` word comes after it." },
      accept: ["zazozon thevum blugorum grugel vowurol bahelan.", "zazozon duberem grazal balazun varal."],
      reject: ["zazozon thevum blugorum grugel blahelan vowurol."],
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
        anchor: "measures-and-percent.md#percent-and-percentage-points",
        quote: "Only a `ra` or `ru` number takes `yo` or `yu`.",
        why: "the parser accepts a rank with percent (`g#25%`, `grodozayol`); run-state R6, Differences",
      },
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
} satisfies GrammarFile;
