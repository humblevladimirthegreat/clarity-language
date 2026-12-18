// The rows of number-roles.md and stacked-markers.md (the numbers family): number roles and stacked markers;
// what the engines do today (filled in P2 of grammar-tables-numbers).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/roles.ts",
  constructions: [
    // ---- the reading of a number word (lexReading:number, src/interpret/read-context.ts) ----
    {
      // Any number word off `/th/` (on `/th/` it is `lexReading:number:th`, the stance family's). No field picks out
      // a number word (`WORD_KINDS` has no `number`), so the slot is bare: run-state R2, Fields.
      id: "word.reading.number",
      shape: "word",
      summary: "number",
      taughtAt: "numbers.md#counts",
      slots: [{}],
      reads: {
        class: "structure",
        classKey: "lexReading:number",
        classNote: "Read by PoS: on `/th/` frame:stance (`number-roles.md#number-as-stance-by-marker`, whole clause); on `/h/` detail:adverb; on `/w/` detail:degree; on a noun a `number` term (rule 7)",
      },
      // The realizer writes an `/h/` number with the plain adverbs, before the verb (`adverbDetail`, src/realize/details-adverb.ts).
      prefer: { preferSlot: "detailsBefore", realize: "prefersNumberShorthand" },
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "On `/v/`, the number is the verb, and the marker decides which action it names." },
        { anchor: "numbers.md#counts", quote: "To say how many of a thing there are, put a number word after the noun, in the same place as other adjectives (`/ɡ/`)." },
      ],
      accept: [{ text: "zalazun dodoram vradol.", teach: true }, "zalazun vowurol hragel.", "zalazun dodoram v+2.", "zalazun h+12 vowurol.", "zalazun hrabadol vowurol.", { text: "zogozelx gragel vuzuvem.", teach: true }],
      reject: [],
    },

    // ---- the roles (their registry entries, src/grammar/registry.ts) ----
    {
      id: "number.pos.v",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as verb",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.v" }],
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "On `/v/`, the number is the verb, and the marker decides which action it names." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "A rank verb with no object says where the subject places:" },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." },
      ],
      accept: [{ text: "zalazun dodoram vradol.", teach: true }, { text: "zahelan vrogel.", teach: true }, { text: "zazozon v_12.", teach: true }, "zalazun vrar."],
      reject: [],
      differ: [["zalazun dodoram vradol.", "zalazun dodoram vrudol."]],
    },
    {
      id: "number.pos.y",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as interjection",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.y" }],
      status: "allowed",
      cite: {
        anchor: "number-roles.md#number-as-interjection-by-marker",
        quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word.",
      },
      accept: [{ text: "yrobal zahelan vrobal.", teach: true }, { text: "yrobal yel zahelan vrobal.", teach: true }, "yruodol."],
      reject: [],
    },
    {
      id: "number.pos.x",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as discourse marker",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.x" }],
      status: "allowed",
      cite: {
        anchor: "number-roles.md#number-as-discourse-marker-by-marker",
        quote: "To number the points of a list (*point 2:*, *firstly*) or to cite a label (*item 12*), put the number on `/x/`, the role of words like *therefore* that open a sentence and link it to the one before.",
      },
      accept: [{ text: "xrobal zalazun vowurol. xrodol zazozon veruvol.", teach: true }, { text: "xradol zazozon veruvol.", teach: true }],
      reject: [],
      differ: [["xradol zazozon veruvol.", "xrudol zazozon veruvol."]],
    },
    {
      id: "number.pos.th",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as stance",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.th" }],
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "When you have no figure to give, leave the digits out." },
        {
          anchor: "number-roles.md#number-as-stance-by-marker",
          quote: "`th_N` names a numbered source, such as a footnote, and with no digits `th_` is *per a source* you do not name:",
        },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" },
      ],
      accept: [{ text: "zalazun vowurol th+70.", teach: true }, { text: "zalazun vowurol thral.", teach: true }, { text: "zalazun vowurol th_3.", teach: true }, { text: "zalazun vowurol throgel.", teach: true }, "zalazun vowurol thrar."],
      reject: [],
      differ: [["zalazun vowurol thral.", "zalazun vowurol thrul."]],
    },

    // ---- the stacked markers (stacked-markers.md) ----
    {
      id: "number.marker.ordinalEnd",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "#- ordinal from the end",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.ordinalEnd" }],
      status: "allowed",
      cite: [
        {
          anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo",
          quote: "In Ageben you give the rank number the marker **`uo`**, written `#-`.",
        },
        {
          anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo",
          quote: "With no digits, `g#-` (`gruol`) says the rank is counted from the end and gives no place, as a digitless number does for any marker.",
        },
        {
          anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo",
          quote: "`#-` counts back within the same generation, among peers at one level, so it takes no digitless exponent and has no landmark or special value of its own: the two ends are already `#e` and `#e-`.",
        },
        { anchor: "phonotactics.md#number-word-exception", quote: "Count from the end: `#-` before the digits, spelled and spoken `ruo`" },
      ],
      noTeaching: {
        "phonotactics.md#number-word-exception": "The section names the from-the-end marker by its spelling (`#-`, `ruo`) only; its one example is a count.",
      },
      accept: [{ text: "zanal gruodol vuzuvem.", teach: true }, { text: "zazozon hruodol vowurol.", teach: true }, { text: "yruodol.", teach: true }, "zanal gruol vuzuvem.", "zanal g#-2e3 vuzuvem."],
      reject: [],
      differ: [["zanal grodol vuzuvem.", "zanal gruodol vuzuvem."]],
    },
    {
      id: "number.marker.negativeLabel",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "_- negative label",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.negativeLabel" }],
      status: "allowed",
      cite: {
        anchor: "stacked-markers.md#stacked-markers",
        quote: "So you spell and say **`rue`** for a negative digit-string label (`_-`) and **`rua`** for a symmetric error bound (`+-`).",
      },
      accept: [{ text: "zazozon al blurahal gruebal vehohel.", teach: true }],
      reject: [],
      differ: [["zazozon al blurahal grebal vehohel.", "zazozon al blurahal gruebal vehohel."]],
    },
    {
      id: "number.marker.errorBound",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "+- error bound",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.errorBound" }],
      status: "allowed",
      cite: [
        { anchor: "stacked-markers.md#stacked-markers", quote: "An error bound is a `/w/` word." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "Without `wruabal`, the sentence says *Azozon sees five cats* and gives no bound." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A plain bound is in the units of its figure, so `wruabal grazal` is five, give or take one." },
      ],
      accept: [
        { text: "zazozon dogozelx wruabal grazal vayebel.", teach: true }, { text: "zazozon bozerom wruabal gradol vowurol.", teach: true },
        { text: "zogozelx wruadoyul g+40% vehohel.", teach: true }, "zazozon wruabal hragel vowurol.", "zazozon dogozelx w+-1 g+5 vayebel.",
        "zazozon dogozelx w+-0.5 g+5 vayebel.", "zazozon dogozelx wruabam grazal vayebel.", "zazozon dogozelx wruaban grazal vayebel.",
        "zazozon dogozelx wruabal grazal vayebel. zalazun dogozelx wruabar grazal vayebel.",
      ],
      reject: [],
      differ: [
        ["zazozon dogozelx grazal vayebel.", "zazozon dogozelx wruabal grazal vayebel."],
        ["zazozon dogozelx wruabal grazal vayebel.", "zazozon dogozelx wruadol grazal vayebel."],
      ],
    },
    // The bound's place: right before the number word it bounds, a `ra` or `ru` number with digits on `/ɡ/` or `/h/`.
    // Before any other word the bound keeps the open reservation of `number.reserved.degreeCount`, whose rejection this
    // row raises (`enforceErrorBound`, enforce-word.ts).
    {
      id: "number.errorBoundHost",
      shape: "partner",
      rejection: "degreeNumber",
      slots: [{ letters: ["w"], family: ["number"], body: { markers: ["rua"] } }],
      partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["g", "h"], family: ["number"], body: { markers: ["ra", "ru"], digits: { min: 1 } } } },
      status: "allowed",
      cite: [
        { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any `/w/` word grades the word after it." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "The number after the bound is a count or an amount with digits, on `/ɡ/` or on `/h/`." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun." },
      ],
      accept: [{ text: "zazozon dogozelx wruabal grazal vayebel.", teach: true }, "zazozon wruabal hragel vowurol.", "zazozon dogozelx wruabal g+3e vayebel."],
      reject: [
        "zazozon zol wruabal gelazem.", "zazozon wruabal hadurom vowurol.", "zazozon dogozelx wruabal grodol vayebel.",
        "zazozon dogozelx wruabal wruabal grazal vayebel.", "zazozon dogozelx wruabal grar vayebel.", "zazozon dogozelx wruabal grawal vayebel.",
        "zazozon dogozelx wruabal vayebel.", "zazozon dogozelx wruabal.",
      ],
    },
    // A bound in percentage points needs a figure in percent or points after it: the partner is a figure in percent, and
    // the pair the rule does not hold for is a bound before a figure in points.
    {
      id: "number.errorBoundPoints",
      shape: "partner",
      rejection: "boundPointsHost",
      slots: [{ letters: ["w"], family: ["number"], body: { markers: ["rua"], percentPoints: true } }],
      partner: {
        side: "after",
        need: "required",
        adjacent: true,
        slot: { family: ["number"], body: { percent: true } },
        except: [{ host: { letters: ["w"], family: ["number"], body: { markers: ["rua"], percentPoints: true } }, partner: { family: ["number"], body: { percentPoints: true } } }],
      },
      status: "allowed",
      message: "a bound in percentage points (`w+-2%*`) goes right before a figure in percent or points (`g+40%`); before any other figure, write the bound in the figure's units (`w+-2`) or in percent of it (`w+-2%`)",
      cite: { anchor: "stacked-markers.md#stacked-markers", quote: "With `yu` (`%*`) the bound is in percentage points, so the figure after it must itself be in percent or in points." },
      accept: [{ text: "zogozelx wruadoyul g+40% vehohel.", teach: true }, "zogozelx w+-2%* g+40%* vehohel.", "zazozon dogozelx w+-5% g+100 vayebel."],
      reject: ["zazozon dogozelx w+-2%* g+5 vayebel.", "zazozon dogozelx wruadoyul grazal vayebel.", "zazozon bozerom wruadoyul gradol vowurol."],
    },
    // D-99: among a noun's `/ɡ/` words nothing says which figure a bound reaches, so `rua` on `/ɡ/` is closed. Run
    // before the percent row (enforce-word.ts), so `g+-2%` fails here.
    {
      id: "number.reserved.boundOnG",
      shape: "word",
      rejection: "boundOnG",
      slotsList: "rejected",
      slots: [{ letters: ["g"], family: ["number"], body: { markers: ["rua"] } }],
      status: "closed",
      decision: "D-99",
      advice: "Put the bound on `/w/`, right before the figure it bounds (`wruabal grazal`).",
      message: "a plus-or-minus bound is a /w/ word right before the number it bounds (`wruabal grazal`, `w+-2% g+40`); `rua` (`+-`) on /ɡ/ is not used",
      cite: { anchor: "stacked-markers.md#stacked-markers", quote: "On `/ɡ/`, `rua` is not used: the bound is the `/w/` word before the figure, not a second `/ɡ/` word after it." },
      accept: [{ text: "zazozon dogozelx wruabal grazal vayebel.", teach: true }],
      reject: [
        "zazozon dogozelx grazal gruabal vayebel.", "zogozelx gruabal grazal vehohel.", "zogozelx grazal gruabal gruabal vehohel.", "zogozelx gruabal vehohel.",
        "zogozelx grazal gruabal.", "zogozelx g+40% gruadol vehohel.", "zogozelx g+-25% vehohel.", "zogozelx gruadozayul vehohel.", "zanal grual vuzuvem.",
      ],
    },

    // ---- the reservations of unassigned-reserved.md § Numbers — free forms: number markers on `/w/`, `/th/`, and stacks ----
    {
      // `degreeNumber` (enforceDegreeNumber, enforce-word.ts, its count half): a `/w/` number passes as a rank (its
      // checks are the row `number.reserved.degreeRank`, and its blank is `wror`), the how-much blank `wrar` (`ra`,
      // `-r`, no digit or code group, no tail), or *barely* / *almost* (`+` or `-`, no group, the tail `e-` alone).
      // Every other number on `/w/` fails here, a blank on another marker (`wrer`, `wrur`, `wruer`, `wruor`) and a
      // labelled one (`wrewar`) included. The fourth slot is the plus-or-minus bound (`rua` with digits and no digitless
      // tail; stacked-markers.md#stacked-markers), which `number.errorBoundHost` then holds to its place before a number.
      id: "number.reserved.degreeCount",
      shape: "word",
      rejection: "degreeNumber",
      slotsList: "allowed",
      slots: [
        { letters: ["w"], family: ["number"], body: { markers: ["ro"] } },
        { letters: ["w"], endings: ["r"], family: ["number"], body: { markers: ["ra"], groupCount: { max: 0 }, tails: [] } },
        { letters: ["w"], family: ["number"], body: { markers: ["ra", "ru"], groupCount: { max: 0 }, digits: { min: 0, max: 0 }, tails: ["wu"] } },
        { letters: ["w"], family: ["number"], body: { markers: ["rua"], digits: { min: 1 }, tails: [] } },
      ],
      status: "open",
      note: "Before an adjective a count could be a ratio (*twice as big*) or a difference (*bigger by two*), so no reading is guessable; a blank on another marker, or a labelled degree, asks for nothing a learner would reach for.",
      advice: "A factor is `hradol` / `hrudol` on `/h/`, after the adjective of an equative; *how much?* is `wrar`, and *which place?* is `wror` after `zol` or `zuol`.",
      message: "a number on /w/ is the how-much blank (wrar), barely / almost, an ordinal place on a scale (wrodol, or its blank wror), or a plus-or-minus bound right before the number it bounds (wruabal grazal); a factor goes on /h/",
      cite: [
        {
          anchor: "number-roles.md#number-as-degree",
          quote: "Only the ordinal marker gives a new reading: **`w#N`** (N from 2) is the place on that scale, in superlative shape.",
        },
        { anchor: "number-roles.md#number-as-degree", quote: "A count or a fraction on `/w/` (`w+3`) is not used." },
        { anchor: "number-roles.md#number-as-degree", quote: "With no digits, `/w/` has two blanks: `wrar` *how much?*, and `wror` *which place?* in the same shape as `w#N`." },
        { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun." },
      ],
      accept: [
        { text: "zazozon zol wrodol gelazem.", teach: true }, "zazozon zol wrar gelazem.", { text: "yel zodozel zol wror gelazem.", teach: true }, "zazozon zol wrawul gelazem.",
        "zazozon zol wruwul gelazem.", "zazozon dogozelx wruabal grazal vayebel.",
      ],
      reject: [
        "zazozon zol wragel gelazem.", "zazozon zol wrugel gelazem.", "zazozon zol wregel gelazem.", "zazozon zol w+3 gelazem.",
        "zanal wragel gelazem vuzuvem.", "zazozon zol wruel gelazem.", "zazozon zol wruawal gelazem.",
        "zazozon zol wrewar gelazem.", "zazozon zol w+3e-l gelazem.", "zazozon zol wrer gelazem.", "zazozon zol wrur gelazem.",
        "zazozon zol wruer gelazem.", "zazozon zol wrual gelazem.", "zazozon zol wrewamor gelazem.", "zazozon zol w=_- gelazem.",
        "yel zodozel zol wruor gelazem.", "zazozon zol wruabal gelazem.", "zazozon wruabal hadurom vowurol.", "zazozon dogozelx wrual grazal vayebel.",
      ],
    },
    {
      // The rank half, which the `/w/` number site (enforce-word.ts) runs as this row: `w#1`, a `w#` with digits
      // that is no plain count, and `w#-N`. `w#N` outside a single-name `zol` / `zuol` frame is `degreePlaceShape`
      // (enforce.ts): the row `reserved.degreePlaceShape` (comparatives/arity.ts), which cites this section too.
      id: "number.reserved.degreeRank",
      shape: "word",
      rejection: "degreeNumber",
      slotsList: "rejected",
      slots: [
        { letters: ["w"], family: ["number"], body: { markers: ["ro"], value: { max: 1 } } },
        { letters: ["w"], family: ["number"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } },
        { letters: ["w"], family: ["number"], body: { markers: ["ruo"], digits: { min: 1 } } },
        { letters: ["w"], notEndings: ["r"], family: ["number"], body: { markers: ["ro", "ruo"], digits: { min: 0, max: 0 }, special: false } },
        { letters: ["w"], family: ["number"], body: { markers: ["ro", "ruo"], special: true } },
      ],
      status: "open",
      note: "No learner reaches for these: English never says *the first biggest* or counts a scale from the end.",
      advice: "First place is the plain superlative (`zazozon zol gelazem.`); *second smallest* is `zuol` with `w#2`.",
      cite: {
        anchor: "number-roles.md#number-as-degree",
        quote:
          "Where a role has its own word for first place, a rank number on that role counts from 2. On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number.",
      },
      accept: [{ text: "zazozon zol wrodol gelazem.", teach: true }, { text: "zazozon zol gelazem.", teach: true }],
      reject: [
        "zazozon zol wruodol gelazem.", "zazozon zol wrobal gelazem.", "zazozon zol w#2,3 gelazem.", "zazozon zol wrol gelazem.",
        "zazozon zol wrowar gelazem.",
      ],
    },
    {
      // `stanceNumber`, the minus half: a minus marker with digits. The `/th/` number site (enforce-word.ts) runs
      // this row.
      id: "number.reserved.stanceMinus",
      shape: "word",
      rejection: "stanceNumber",
      slotsList: "rejected",
      slots: [{ letters: ["th"], family: ["number"], body: { markers: ["ru"], digits: { min: 1 } } }],
      status: "open",
      note: "A minus on a likelihood (*30% unlikely*, or *30 points less likely*?) has no guessable reading.",
      advice: "Give the likelihood of the claim itself (`th+70`), or `thrul` with no figure.",
      message: "a stance number takes + (likelihood), _ (source) or # (Nth-hand); th- with digits and th#- are not used",
      cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A minus is used only without digits." },
      accept: [{ text: "zalazun vowurol thrul.", teach: true }, { text: "zalazun vowurol th+70.", teach: true }],
      reject: ["zalazun vowurol thrudol.", "zalazun vowurol th-70."],
    },
    {
      // The `th#-` half of `stanceNumber`: any `ruo` number on `/th/`, with digits or without. The slot states it in
      // full; the `/th/` number site (enforce-word.ts) runs this row.
      id: "number.reserved.stanceFromEnd",
      shape: "word",
      rejection: "stanceNumber",
      slotsList: "rejected",
      slots: [{ letters: ["th"], family: ["number"], body: { markers: ["ruo"] } }],
      status: "open",
      note: "An end-relative count of tellers has no guessable reading.",
      advice: "Count the hands from 2 (`throdol`).",
      cite: {
        anchor: "number-roles.md#number-as-stance-by-marker",
        quote: "A minus with digits (`th-N`) and an end-relative rank (`th#-N`) are not used.",
      },
      accept: ["zalazun vowurol throdol."],
      reject: ["zalazun vowurol thruodol.", "zalazun vowurol th#-2.", "zalazun vowurol thruol."],
    },
    {
      // The word grammar has no marker stack with `a` or `e` after `ra`, in either symbol order (`g+_1`, `g_+1`, …).
      id: "number.reserved.stackRao",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["rao"] } }],
      // The marker stack `rao`, spoken, or `+` with `#` in either symbol order in shorthand.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          {
            choice: [
              { group: [{ name: "marker", spell: ["rao"], min: 1, max: 1 }, { name: "body", rest: true, min: 1 }] },
              {
                group: [
                  { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
                  { name: "marker", spell: ["+#", "#+"], min: 1, max: 1 },
                  { name: "body", rest: true, min: 0 },
                ],
              },
            ],
          },
        ],
      },
      status: "open",
      note: "No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words.",
      advice: "Write a count and a rank as two number words.",
      noWord: true,
      cite: [
        { anchor: "stacked-markers.md#stacked-markers", quote: "Two other pairs, `rao` and `rae`, have no reading and are not used." },
        {
          anchor: "stacked-markers.md#stacked-markers",
          quote: "A plain label has no sign (a dialing code `+44` is written `_44`), and a count and a rank are separate markers on separate words.",
        },
      ],
      accept: [],
      reject: ["zazozon dogozelx grazal graobal vayebel."],
    },
    {
      id: "number.reserved.stackRae",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["rae"] } }],
      // The marker stack `rae`, spoken. In shorthand it is a signed label (`+_`), number.labelUnsigned's shape.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "marker", spell: ["rae"], min: 1, max: 1 },
          { name: "body", rest: true, min: 1 },
        ],
      },
      status: "open",
      note: "No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words.",
      advice: "Write a count and a rank as two number words.",
      noWord: true,
      cite: [
        { anchor: "stacked-markers.md#stacked-markers", quote: "Two other pairs, `rao` and `rae`, have no reading and are not used." },
        {
          anchor: "stacked-markers.md#stacked-markers",
          quote: "A plain label has no sign (a dialing code `+44` is written `_44`), and a count and a rank are separate markers on separate words.",
        },
      ],
      accept: [],
      reject: ["zazozon dogozelx grazal graebal vayebel."],
    },
  ],
  prose: {
    judged: ["number-roles.md", "stacked-markers.md"],
    noise: [
      {
        anchor: "number-roles.md#number-as-adverb-by-marker",
        quote: "`ru` is the inverse of `ra`: `hrugel` is *divided by three* or *into three parts*, and also *a third as often* or *every third*.",
        why: "*every* is in an English gloss, not a rule of the language",
      },
      {
        anchor: "number-roles.md#number-as-adverb-by-marker",
        quote: "With no digits, `hrar` *how many times?* and `hrer` *when?* are blanks.",
        why: "a blank's reading on `/h/`, which `number.pos.h` (numbers/core.ts) and the fill pages own; no rule of this page",
      },
      {
        anchor: "number-roles.md#intermediate-pick-one",
        quote: "**`re`** (`y_3`) only reads out the digits, as a score.",
        why: "a practice answer that restates the shout table",
      },
    ],
    pending: [],
  },
} satisfies GrammarFile;
