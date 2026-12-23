// The rows of number-roles.md and stacked-markers.md (the numbers family): number roles and stacked markers;
// what the engines do today (filled in P2 of grammar-tables-numbers).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/roles.ts",
  constructions: [
    // ---- the reading of a number word (lexReading:number, src/interpret/read-context.ts) ----
    {
      // Any number word off `/th/` (on `/th/` it is `lexReading:number:stance`, the stance family's). No field picks out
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
        { anchor: "number-markers.md#parts-of-speech-on-numbers", quote: "a free number takes another role by changing only its first letter; marker and digits stay, and on `/ɡ/` `/z/` `/d/` `/b/` it still means a plain amount, rank, or code." },
        { anchor: "number-markers.md#parts-of-speech-on-numbers", quote: "`/z/` subject (`zragel vezuvel.`): names an amount and nothing else = three of something the context supplies, or the value three itself; it does not point back to a noun, so *three of them* resumes the noun and counts it (`zogozelx vehohel. zogozerx gragel veruvol.`)" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "number on `/h/` = adverb; marker decides the kind: `ra` (`h+N`) N times / ×N / by a factor of N (`hragel`); `ru` (`h-N`) ÷N / into N parts / 1/N as often / every Nth (`hrugel`); `ro` (`h#N`) for the Nth time, Nth occurrence of the event from the start (`hrogel`), not a list number; `re` (`h_…`) clock and date." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "`h+N` / `h-N` stand alone or go with an ordinary multiply / divide verb; relative %-change factors use `h+…` (×1.5)." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "*Apiece* / *per person* = count on the object, then `hrubal` (÷1), then the member's kind as a `bl-` word (`zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.` three cats each); without it a group subject + plain verb leaves apiece or total open (collectives#verbs-v)." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "Endings: `-m` about that many times / that clock or date, `-r` resume (needs a digit); digitless `hrar` how many times?, `hrer` when? = blanks." },
        { anchor: "number-markers.md#parts-of-speech-on-numbers", quote: "The marker and digits stay the same, and on these four role letters the number still means a plain amount, rank, or code." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "In Ageben both are the number word on `/h/`, and the marker decides what kind of adverb it is." },
      ],
      accept: [{ text: "zalazun dodoram vradol.", teach: true }, "zalazun vowurol hragel.", "zalazun dodoram v+2.", "zalazun h+12 vowurol.", "zalazun hrabadol vowurol.", { text: "zogozelx gragel vuzuvem.", teach: true }, { text: "zogozelx vehohel. zogozerx gragel veruvol.", teach: true }, { text: "zragel vezuvel.", teach: true },
        { text: "zalazun vowurol hrogel.", teach: true }, "zalazun vowurol hrugel.", "zalazun vowurol h+1.5.", "zalazun vowurol hragem.",
        { text: "zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.", teach: true },
      ],
      reject: [],
    },

    // ---- the roles (their registry entries, src/grammar/registry.ts) ----
    {
      id: "number.pos.verb",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as verb",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.verb" }],
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "On `/v/`, the number is the verb, and the marker decides which action it names." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "A rank verb with no object says where the subject places:" },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "number on `/v/` = the verb; marker decides the action: `ra` add N / increase by N (`vradol`), `ru` remove N / decrease by N (`vrudol`), `ro` take or assign rank N from the start (`vrogel`), `re` enter / dial the digit string (`v_12`)." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "Object = what is changed or ranked; with `re` the object (if any) is the channel or device." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "No object: grow by N (when what grows is clear from context), shrink by N, place Nth." },
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "Endings: `-m` about that amount / code / rank, `-r` resume (needs a digit); digitless `vrar` / `vrer` = blank." },
      ],
      accept: [
        { text: "zalazun dodoram vradol.", teach: true }, { text: "zahelan vrogel.", teach: true }, { text: "zazozon v_12.", teach: true }, "zalazun vrar.",
        { text: "zazozon dahelan vrogel.", teach: true }, "zalazun dodoram vragem.",
      ],
      reject: [],
      differ: [["zalazun dodoram vradol.", "zalazun dodoram vrudol."]],
    },
    {
      id: "number.pos.act",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as interjection",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.act" }],
      status: "allowed",
      cite: [{
        anchor: "number-roles.md#number-as-interjection-by-marker",
        quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word.",
      }, { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "number on `/y/` = a shout; sits with the other opening `/y/` words (before the act word when a clause follows: `yrobal zahelan vrobal.` First!" }, { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "Ahelan comes in first; act word written → shout before it, `yrobal yel zahelan vrobal.`) or alone as a whole turn with no act word." }, { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "Markers: `ra` (`y+N`) N more: add N to the count / tally / order (`yragel`); `ru` (`y-N`) N short / fewer / down by N, mirror of `y+` (`yrugel`); `ro` (`y#N`) place / rank cheer from the start (`yrobal` First!); `re` (`y_…`) bare reading of the digits: score, bingo, code, ID (`y_3`)." }, { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "Endings: `-m` about three more, `-n` named call, `-r` resume a prior shout's value (needs a digit)." }],
      accept: [
        { text: "yrobal zahelan vrobal.", teach: true }, { text: "yrobal yel zahelan vrobal.", teach: true }, "yruodol.", "yragel.", "yrugel.", "y_3.", "yragem.", "yragen.",
        "yragel. yrager.",
      ],
      reject: [],
    },
    {
      id: "number.pos.joiner",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as discourse marker",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.joiner" }],
      status: "allowed",
      cite: [{
        anchor: "number-roles.md#number-as-discourse-marker-by-marker",
        quote: "To number the points of a list (*point 2:*, *firstly*) or to cite a label (*item 12*), put the number on `/x/`, the role of words like *therefore* that open a sentence and link it to the one before.",
      }, { anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "number on `/x/` = list label or cited label, outside the sentence's own roles." }, { anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "Marker = how the point stands toward the other points: `ro` (`x#N`) neutral point N from the start, ordinary firstly / secondly (`xrodol`), and the choice when unsure how a point stands toward the others (it numbers the point and claims nothing more); `ra` (`x+N`) corroborating item N: backs or restates an earlier item, not a new line of support (`xradol`); `ru` (`x-N`) independent item N: a new line of support that would still matter if the other items were gone (`xrudol`); `re` (`x_…`) cite a label: agenda item, section code, slide, ticket id (`x_12`)." }, { anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "Endings: `-l` newly stated item, `-r` as in (N) above (needs a digit; digitless `xror` = blank), `-n` titled item name, `-m` around item N." }],
      accept: [
        { text: "xrobal zalazun vowurol. xrodol zazozon veruvol.", teach: true }, { text: "xradol zazozon veruvol.", teach: true }, { text: "xrudol zazozon veruvol.", teach: true },
        "x_12 zazozon veruvol.", "xrodon zazozon veruvol.", "xrodom zazozon veruvol.", "xrodol zazozon veruvol. xrodor zalazun veruvol.", "xror zazozon veruvol.",
      ],
      reject: [],
      differ: [["xradol zazozon veruvol.", "xrudol zazozon veruvol."]],
    },
    {
      id: "number.pos.stance",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as stance",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.stance" }],
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "When you have no figure to give, leave the digits out." },
        {
          anchor: "number-roles.md#number-as-stance-by-marker",
          quote: "`th_N` names a numbered source, such as a footnote, and with no digits `th_` is *per a source* you do not name:",
        },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`/th/` + number = stance on the whole claim: how likely, which numbered source, or how many hands." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "Spoken `thr…`." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "Digitless `th+` / `th-` (spelled `thral` / `thrul`) = likely / unlikely with no figure." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`re` (`th_N`) = according to source N (footnote, reference, exhibit); digitless `th_` = per a source not named." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`ro` (`th#N`, N from 2; `throgel` third-hand) = N-th hand: hands between the event and the speaker, any channel that is not first-hand." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "Endings: `-m` about (`th~+70`), `-n` named level (`th@+95`), `-r` same likelihood as before (`th=+70`); digitless `thrar` how likely? under question, `thror` how many hands?" },
      ],
      accept: [{ text: "zalazun vowurol th+70.", teach: true }, { text: "zalazun vowurol thral.", teach: true }, { text: "zalazun vowurol th_3.", teach: true }, { text: "zalazun vowurol throgel.", teach: true }, "zalazun vowurol thrar.",
        "zalazun vowurol th~+70.", "zalazun vowurol th@+95.", "zalazun vowurol th+70. zazozon vowurol th=+70.", "zalazun vowurol th_.", "zalazun vowurol thror.",
      ],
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
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "rank number with marker `uo`, written `#-`, spelled and spoken `ruo` before the digit syllables and ending" },
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "Endings and marks as on other numbers: `g~#-2` about, `g@#-2` named, `g=#-2` resume, `g#-` (`gruol`) unspecified end-relative rank." },
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "Other roles keep marker and digits: `h#-2` *for the 2nd-from-last time*, `v#-2` *come in 2nd from the end*, `y#-2` *Penultimate!*, `x#-1` / `x#-2` open an end-relative point." },
        { anchor: "phonotactics.md#number-word-exception", quote: "To count from the end, write `#-` before the digits; it is spelled and spoken `ruo`." },
      ],
      noTeaching: {
        "phonotactics.md#number-word-exception": "The section names the from-the-end marker by its spelling (`#-`, `ruo`) only; its one example is a count.",
      },
      accept: [
        { text: "zanal gruodol vuzuvem.", teach: true }, { text: "zazozon hruodol vowurol.", teach: true }, { text: "yruodol.", teach: true }, "zanal gruol vuzuvem.", "zanal g#-2e3 vuzuvem.",
        "zanal g~#-2 vuzuvem.", "zanal g@#-2 vuzuvem.", "zanal gruodol vuzuvem. zanal g=#-2 vuzuvem.", "zazozon vruodol.", "x#-1 zazozon vowurol.",
      ],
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
      cite: [{
        anchor: "stacked-markers.md#stacked-markers",
        quote: "So you spell and say **`rue`** for a negative digit-string label (`_-`) and **`rua`** for a symmetric error bound (`+-`).",
      }, { anchor: "stacked-markers.md#stacked-markers", quote: "`_-` = `rue`, a digit-string label whose value is negative" }],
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
        { anchor: "stacked-markers.md#stacked-markers", quote: "`+-` = `rua`, a symmetric error bound ±N" },
        { anchor: "stacked-markers.md#stacked-markers", quote: "Word = role letter, symbol stack, digits, ordinary number ending." },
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
      slots: [{ roles: ["nextDescriber"], family: ["number"], body: { markers: ["rua"] } }],
      partner: { side: "after", need: "required", adjacent: true, slot: { roles: ["adjective", "adverb"], family: ["number"], body: { markers: ["ra", "ru"], digits: { min: 1 } } } },
      status: "allowed",
      cite: [
        { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any `/w/` word grades the word after it." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "The number after the bound is a count or an amount with digits, on `/ɡ/` or on `/h/`." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "a `/w/` word right before the number word it bounds, a `ra` / `ru` number with digits on `/ɡ/` or `/h/`" },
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
      slots: [{ roles: ["nextDescriber"], family: ["number"], body: { markers: ["rua"], percentPoints: true } }],
      partner: {
        side: "after",
        need: "required",
        adjacent: true,
        slot: { family: ["number"], body: { percent: true } },
        except: [{ host: { roles: ["nextDescriber"], family: ["number"], body: { markers: ["rua"], percentPoints: true } }, partner: { family: ["number"], body: { percentPoints: true } } }],
      },
      status: "allowed",
      message: "a bound in percentage points (`w+-2%*`) goes right before a figure in percent or points (`g+40%`); before any other figure, write the bound in the figure's units (`w+-2`) or in percent of it (`w+-2%`)",
      cite: [{ anchor: "stacked-markers.md#stacked-markers", quote: "With `yu` (`%*`) the bound is in percentage points, so the figure after it must itself be in percent or in points." }, { anchor: "stacked-markers.md#stacked-markers", quote: "`yu` (`%*`) percentage points before a figure in percent or points" }],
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
      slots: [{ roles: ["adjective"], family: ["number"], body: { markers: ["rua"] } }],
      status: "closed",
      decision: "D-99",
      advice: "Put the bound on `/w/`, right before the figure it bounds (`wruabal grazal`).",
      message: "a plus-or-minus bound is a /w/ word right before the number it bounds (`wruabal grazal`, `w+-2% g+40`); `rua` (`+-`) on /ɡ/ is not used",
      cite: [{ anchor: "stacked-markers.md#stacked-markers", quote: "On `/ɡ/`, `rua` is not used: the bound is the `/w/` word before the figure, not a second `/ɡ/` word after it." }, { anchor: "stacked-markers.md#stacked-markers", quote: "`rua` on `/ɡ/` is not used" }],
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
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ro"] } },
        { roles: ["nextDescriber"], endings: ["resume"], family: ["number"], body: { markers: ["ra"], groupCount: { max: 0 }, tails: [] } },
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ra", "ru"], groupCount: { max: 0 }, digits: { min: 0, max: 0 }, tails: ["wu"] } },
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["rua"], digits: { min: 1 }, tails: [] } },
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
        { anchor: "number-roles.md#number-as-degree", quote: "number on `/w/` = degree position right before an adjective or adverb." },
        { anchor: "number-roles.md#number-as-degree", quote: "Only the ordinal marker gives a new reading: `w#N` (N from 2) = Nth place on that scale, in superlative shape: `zazozon zol gelazem.` the biggest → `zazozon zol wrodol gelazem.` the second biggest." },
        { anchor: "number-roles.md#number-as-degree", quote: "Count or fraction on `/w/` (`w+3`) not used." },
        { anchor: "comparative-arity.md#place-on-a-scale", quote: "a factor (*twice as big*) goes on `/h/`" },
        { anchor: "special-values.md#special-values", quote: "`/w/` before adjective / adverb: `wrawul` *barely*, `wruwul` *almost*." },
        { anchor: "comparative-arity.md#place-on-a-scale", quote: "A factor (*twice as big*) goes on `/h/`." },
        { anchor: "special-values.md#special-values", quote: "The same pair sits on `/w/` before an adjective or adverb, to say *barely* or *almost* of a quality: **`wrawul`** is *barely* and **`wruwul`** is *almost*." },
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
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ro"], value: { max: 1 } } },
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } },
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ruo"], digits: { min: 1 } } },
        { roles: ["nextDescriber"], notEndings: ["resume"], family: ["number"], body: { markers: ["ro", "ruo"], digits: { min: 0, max: 0 }, special: false } },
        { roles: ["nextDescriber"], family: ["number"], body: { markers: ["ro", "ruo"], special: true } },
      ],
      status: "open",
      note: "No learner reaches for these: English never says *the first biggest* or counts a scale from the end.",
      advice: "First place is the plain superlative (`zazozon zol gelazem.`); *second smallest* is `zuol` with `w#2`.",
      cite: [{
        anchor: "number-roles.md#number-as-degree",
        quote:
          "Where a role has its own word for first place, a rank number on that role counts from 2. On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number.",
      }, { anchor: "number-roles.md#number-as-degree", quote: "Rank from 2 on any role with its own word for first place; on `/w/` that is the superlative itself (`zazozon zol gelazem`, no number)." }, { anchor: "comparative-arity.md#place-on-a-scale", quote: "From second on; first place = the plain superlative." }, { anchor: "comparative-arity.md#place-on-a-scale", quote: "Use the ordinal from *second* on, because first place is the plain superlative." }],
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
      slots: [{ roles: ["stance"], family: ["number"], body: { markers: ["ru"], digits: { min: 1 } } }],
      status: "open",
      note: "A minus on a likelihood (*30% unlikely*, or *30 points less likely*?) has no guessable reading.",
      advice: "Give the likelihood of the claim itself (`th+70`), or `thrul` with no figure.",
      message: "a stance number takes + (likelihood), _ (source) or # (Nth-hand); th- with digits and th#- are not used",
      cite: [{ anchor: "number-roles.md#number-as-stance-by-marker", quote: "A minus is used only without digits." }, { anchor: "number-roles.md#number-as-stance-by-marker", quote: "*30% unlikely* → likelihood of the claim itself (`th+70`)." }, { anchor: "number-roles.md#number-as-stance-by-marker", quote: "Not used: `th-N` with digits, `th#-N`, `th#1` (first-hand is a live look or a memory, each with its own channel word: `thugem`, `thevum`; rank from 2 as in #number-as-degree)." }],
      accept: [{ text: "zalazun vowurol thrul.", teach: true }, { text: "zalazun vowurol th+70.", teach: true }],
      reject: ["zalazun vowurol thrudol.", "zalazun vowurol th-70."],
    },
    {
      // A likelihood (`ra` with digits) on `/th/` with `%` or over 100. The `/th/` number site (enforce-word.ts) runs
      // this row, and its predicate counts the value (likelihoodOutOfRange, number-body.ts). A special value has no digit
      // group and is never out of range (`th+e`, `th+1e`, `th+0e`; special-values.md#special-number-as-stance).
      id: "number.reserved.stanceLikelihoodRange",
      shape: "word",
      rejection: "stanceLikelihoodRange",
      slots: [{ roles: ["stance"], family: ["number"], body: { markers: ["ra"], digits: { min: 1 } } }],
      predicate: "stanceLikelihoodRange",
      status: "open",
      note: "A likelihood is already a percent: `%` would say it twice, and a figure over 100 (*150% likely*) has no guessable reading.",
      advice: "Write the percent from 0 to 100 with no `%` (`th+70`); for *certain*, `thrawal` (`th+e`).",
      message: "a likelihood on /th/ is already a percent, from 0 to 100, so it takes no % (th+70); certain is thrawal (th+e)",
      cite: [
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "The digits are already a percent, from 0 to 100, so don't add `%`." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`ra` + digits (`th+N`) = N percent likely; digits already a percent 0–100, no `%` (`zalazun vowurol th+70.` probably, 70%)." },
        { anchor: "special-values.md#special-number-as-stance", quote: "Digitless special, zero × exponent, or hyperbole on `/th/` keeps its meaning as a stance." },
        { anchor: "special-values.md#special-number-as-stance", quote: "`thrawal` certain (no exceptions; not an estimate); `thramowal` no chance at all (ruled out, not just 0%); `thrabawal` *a gazillion percent sure*" },
        { anchor: "special-values.md#special-number-as-stance", quote: "To say how sure you are in extreme terms (*certain*, *no chance at all*, *a gazillion percent sure*), put a digitless special, zero × exponent, or hyperbole on the [stance](/number-roles#number-as-stance-by-marker) letter `/th/`, where a plain number is your estimate in percent." },
        { anchor: "special-values.md#special-number-as-stance", quote: "A plain number on `/th/` is an estimate, even at the top of the range: `th+100` is *I'd put it at 100%*." },
      ],
      accept: [
        { text: "zalazun vowurol th+70.", teach: true }, "zalazun vowurol th+100.", "zalazun vowurol th+0.", "zalazun vowurol th+99.5.", "zalazun vowurol th+e.",
        "zalazun vowurol th+1e.", "zalazun vowurol th+0e.",
      ],
      reject: ["zalazun vowurol th+70%.", "zalazun vowurol th+150.", "zalazun vowurol th+70%*.", "zalazun vowurol th+5e2.", "zalazun vowurol th+1,000.", "zalazun vowurol th+100.5."],
    },
    {
      // The `th#-` half of `stanceNumber`: any `ruo` number on `/th/`, with digits or without. The slot states it in
      // full; the `/th/` number site (enforce-word.ts) runs this row.
      id: "number.reserved.stanceFromEnd",
      shape: "word",
      rejection: "stanceNumber",
      slotsList: "rejected",
      slots: [{ roles: ["stance"], family: ["number"], body: { markers: ["ruo"] } }],
      status: "open",
      note: "An end-relative count of tellers has no guessable reading.",
      advice: "Count the hands from 2 (`throdol`).",
      cite: [{
        anchor: "number-roles.md#number-as-stance-by-marker",
        quote: "A minus with digits (`th-N`) and an end-relative rank (`th#-N`) are not used.",
      }, { anchor: "number-roles.md#number-as-stance-by-marker", quote: "Not used: `th-N` with digits, `th#-N`, `th#1` (first-hand is a live look or a memory, each with its own channel word: `thugem`, `thevum`; rank from 2 as in #number-as-degree)." }],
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { choice: [{ seq: [{ name: "marker", glyph: ["rao"] }, { repeat: { name: "body", rest: true } }] }, { seq: [{ optional: { name: "mark", glyph: ["~", "@", "="] } }, { name: "marker", glyph: ["+#", "#+"] }, { repeat: { name: "body", rest: true }, min: 0 }] }] },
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
        { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "One marker per word → one kind of number." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "These four are the whole set; `rao` and `rae` are not used." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A plain label has no sign (`+44` → `_44`); a count and a rank are separate markers on separate words." },
        { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Each number word is one kind of number, set by its marker." },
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { name: "marker", glyph: ["rae"] },
          { repeat: { name: "body", rest: true } },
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
        { anchor: "stacked-markers.md#stacked-markers", quote: "These four are the whole set; `rao` and `rae` are not used." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A plain label has no sign (`+44` → `_44`); a count and a rank are separate markers on separate words." },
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
        why: "a blank's reading on `/h/`, which `number.pos.adverb` (numbers/core.ts) and the fill pages own; no rule of this page",
      },
      {
        anchor: "number-roles.md#intermediate-pick-one",
        quote: "**`re`** (`y_3`) only reads out the digits, as a score.",
        why: "a practice answer that restates the shout table",
      },
    ],
    pending: [],
  },
  summaries: {
    judged: ["number-roles.md", "stacked-markers.md"],
    noise: [
      { anchor: "number-roles.md#number-as-verb-by-marker", quote: "Set a quantity to a value → ordinary verb + number as object or adverb; multiply / divide → ordinary verb + `h+N` / `h-N`.", why: "translation advice: which ordinary verb and number word render *set*, *multiply* and *divide*; no form is ruled out" },
      { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "`zalazun vowurol hragel.` three times vs `zalazun vowurol hrogel.` for the third time.", why: "an example pair glossing a count against a rank; the sentence before states the markers" },
      { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "Channel, frequency, other codes → relation word + `/b/` code (or `/ɡ/` on a noun).", why: "translation advice: where a channel or another code goes; an `h_` word is read as a clock time, which number.pos.adverb states" },
      { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "English *Three!* as a score or count = `re` (`y_3`); *Three more!* = `ra` (`yragel`).", why: "translation advice: which marker renders English *Three!* and *Three more!*; the markers sentence states each reading" },
      { anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "Marker never says for or against: say that in ordinary words or with evidentiality on the claim.", why: "a gloss of what the marker leaves out, and advice on saying it; no form is ruled out" },
      { anchor: "number-roles.md#number-as-degree", quote: "*Twice as big* = the factor, the `/h/` number `hradol`, placed after the adjective of an equative (taught later, with the factor).", why: "a pointer to the equative's factor, which a later page teaches; number.reserved.degreeCount's advice names it" },
      { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "`g#-1` = the last one, framed as counting from the end.", why: "a gloss of what `g#-1` names; no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
