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
        classNote: "Read by PoS: on `/th/` frame:stance (`number-roles.md#number-as-stance-by-marker`, whole clause); on `/h/` detail:adverb; on `/w/` detail:degree; on a noun a `number` term (rule 7), but a kin number (`number.kin`) a `thing`, the relative, which brings in a new member",
      },
      // The realizer writes an `/h/` number with the plain adverbs, before the verb (`adverbDetail`, src/realize/details-adverb.ts).
      prefer: { preferSlot: "detailsBefore", realize: "prefersNumberShorthand" },
      status: "allowed",
      cite: [
        { anchor: "number-roles.md#number-as-verb-by-marker", quote: "On `/v/`, the number is the verb, and the marker decides which action it names." },
        { anchor: "numbers.md#counts", quote: "To say how many of a thing there are, put a number word after the noun, in the same place as other adjectives (`/ɡ/`)." },
        { anchor: "number-markers.md#parts-of-speech-on-numbers", quote: "The marker and digits stay the same, and on these four role letters the number still means a plain amount, rank, or code." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "In Ageben both are the number word on `/h/`, and the marker decides what kind of adverb it is." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "A unit of time goes right after the divider too, and then the count is for each day, week or month." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "When you leave the count out, it's one: `hrabal hrubal blazurom` says the same as `hrubal blazurom`." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "If Azozon walks twice today and not at all tomorrow, *once a day* is still true and *every day* is false." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "*Every other day* is never `hual blazurom grodol`." },
        { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "A rank after the time picks out one day in some order, so that phrase is about each day that comes second, such as the second day of each month." },
      ],
      agentText: [
        { anchor: "number-markers.md#parts-of-speech-on-numbers", says: "a free number takes another role by changing only its first letter; marker and digits stay, and on `/ɡ/` `/z/` `/d/` `/b/` it still means a plain amount, rank, or code.", name: "free-number-takes" },
        { anchor: "number-markers.md#parts-of-speech-on-numbers", says: "`/ɡ/` modifier after the noun (`zogozelx gragel vezuvel.`); `/z/` subject (`zragel vezuvel.`): a count there names an amount and nothing else = three of something the context supplies, or the value three itself; it does not point back to a noun, so *three of them* resumes the noun and counts it (`zogozelx vehohel. zogozerx gragel veruvol.`); `/d/` direct object (`zahelan dragel vayebel.`); `/b/` extra noun under a host (`zazozon ul bl_9 oel bl_17 vowurol.`).", name: "modifier-after-noun" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "number on `/h/` = adverb; marker decides the kind: `ra`{data-form=form.numberMarker.plus} (`h+N`) N times / ×N / by a factor of N (`hragel`); `ru`{data-form=form.numberMarker.minus} (`h-N`) ÷N / into N parts / 1/N as often / every Nth (`hrugel`); the rank marker (`h#N`) for the Nth time, Nth occurrence of the event from the start (`hrogel`), not a list number; `re`{data-form=form.numberMarker.label} (`h_…`) clock and date.", name: "number-on-adverb" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "`h+N` / `h-N` stand alone or go with an ordinary multiply / divide verb; relative %-change factors use `h+…` (×1.5).", name: "stand-alone-or" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "*Apiece* / *per person* = count on the object, then `hrubal` (÷1), then the member's kind as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.` three cats each); without it a group subject + plain verb leaves apiece or total open (collectives#verbs-v).", name: "apiece-per-person" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "Divider + a unit of time (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}) = the count for each stretch of that many units: `hragel hrubal blazurom` three times a day, `hrubal blazurom` once a day, `hrudol blazurom` once every two days = every other day, `hrugel blogorom` once every three weeks, `hradol hrugel blazurom` twice every three days; no count = one; a counted object is the count (`zazozon dogozelx gragel hrudol blazurom vayebel.` three cats every two days).", name: "per-unit-of-time" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "It is an average: two walks one day and none the next fit `hrubal blazurom` and make `hual blazurom` *every day* false.", name: "rate-not-each" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "Not `hual blazurom grodol` for *every other day*: a rank after the time picks out one day in some order (*every second day of the month*).", name: "rank-after-time" },
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about that many times / that clock or date, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (needs a digit); digitless `hrar` how many times?, `hrer` when? = blanks.", name: "endings-about-that" },
      ],
      accept: [{ text: "zalazun dodoram vradol.", teach: true }, "zalazun vowurol hragel.", "zalazun dodoram v+2.", "zalazun h+12 vowurol.", "zalazun hrabadol vowurol.", { text: "zogozelx gragel vuzuvem.", teach: true }, { text: "zogozelx vehohel. zogozerx gragel veruvol.", teach: true }, { text: "zragel vezuvel.", teach: true },
        { text: "zalazun vowurol hrogel.", teach: true }, "zalazun vowurol hrugel.", "zalazun vowurol h+1.5.", "zalazun vowurol hragem.",
        { text: "zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.", teach: true },
        { text: "zazozon dogozelx gragel hrudol blazurom vayebel.", teach: true }, "zalazun vowurol hrubal blazurom.", "zalazun vowurol hrabal hrubal blazurom.", "zalazun vowurol hradol hrugel blazurom.",
      ],
      reject: [],
      differ: [["zalazun vowurol hual blazurom.", "zalazun vowurol hrubal blazurom."], ["zalazun vowurol hual blazurom grodol.", "zalazun vowurol hrudol blazurom."], ["zalazun vowurol hragel hrubal blazurom.", "zalazun vowurol hrubal blazurom."]],
      reader: { says: [
        { anchor: "number-roles.md#number-as-adverb-by-marker", says: "`zalazun vowurol hragel.` three times vs `zalazun vowurol hrogel.` for the third time.", name: "three-times-vs" },
      ] },
      choose: [
        { anchor: "number-roles.md#number-as-adverb-by-marker", name: "channel-frequency-other", picks: [{ form: "a relation word + a `/b/` code (or `/ɡ/` on a noun)", when: "a channel, a frequency or another code" }] },
      ],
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
      ],
      agentText: [
        { anchor: "number-roles.md#number-as-verb-by-marker", says: "number on `/v/` = the verb; marker decides the action: `ra`{data-form=form.numberMarker.plus} add N / increase by N (`vradol`), `ru`{data-form=form.numberMarker.minus} remove N / decrease by N (`vrudol`), the rank marker take or assign rank N from the start (`vrogel`), `re`{data-form=form.numberMarker.label} enter / dial the digit string (`v_12`).", name: "number-on-verb" },
        { anchor: "number-roles.md#number-as-verb-by-marker", says: "Object = what is changed or ranked; with `re`{data-form=form.numberMarker.label} the object (if any) is the channel or device.", name: "object-what-is" },
        { anchor: "number-roles.md#number-as-verb-by-marker", says: "No object: grow by N (when what grows is clear from context), shrink by N, place Nth.", name: "no-object-grow" },
        { anchor: "number-roles.md#number-as-verb-by-marker", says: "Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about that amount / code / rank, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (needs a digit); digitless `vrar` / `vrer` = blank.", name: "endings-about-that" },
      ],
      accept: [
        { text: "zalazun dodoram vradol.", teach: true }, { text: "zahelan vrogel.", teach: true }, { text: "zazozon v_12.", teach: true }, "zalazun vrar.",
        { text: "zazozon dahelan vrogel.", teach: true }, "zalazun dodoram vragem.",
      ],
      reject: [],
      differ: [["zalazun dodoram vradol.", "zalazun dodoram vrudol."]],
      choose: [
        { anchor: "number-roles.md#number-as-verb-by-marker", picks: [{ form: "an ordinary verb + the number as object or adverb", when: "setting a quantity to a value" }, { form: "an ordinary verb + `h+N` / `h-N`", when: "multiplying or dividing" }] },
      ],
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
      }],
      agentText: [
        { anchor: "number-roles.md#number-as-interjection-by-marker", says: "number on `/y/` = a shout; sits with the other opening `/y/` words (before the act word when a clause follows: `yrobal zahelan vrobal.` First!", name: "number-on-shout" },
        { anchor: "number-roles.md#number-as-interjection-by-marker", says: "Ahelan comes in first; act word written → shout before it, `yrobal yel zahelan vrobal.`) or alone as a whole turn with no act word.", name: "ahelan-comes-in" },
        { anchor: "number-roles.md#number-as-interjection-by-marker", says: "Markers: `ra`{data-form=form.numberMarker.plus} (`y+N`) N more: add N to the count / tally / order (`yragel`); `ru`{data-form=form.numberMarker.minus} (`y-N`) N short / fewer / down by N, mirror of `y+` (`yrugel`); `ro`{data-form=form.numberMarker.rank} (`y#N`) place / rank cheer from the start (`yrobal` First!); `re`{data-form=form.numberMarker.label} (`y_…`) bare reading of the digits: score, bingo, code, ID (`y_3`).", name: "markers-n-more" },
        { anchor: "number-roles.md#number-as-interjection-by-marker", says: "Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about three more, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named call, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume a prior shout's value (needs a digit).", name: "endings-about-three" },
      ],
      accept: [
        { text: "yrobal zahelan vrobal.", teach: true }, { text: "yrobal yel zahelan vrobal.", teach: true }, "yruodol.", "yragel.", "yrugel.", "y_3.", "yragem.", "yragen.",
        "yragel. yrager.",
      ],
      reject: [],
      choose: [
        { anchor: "number-roles.md#number-as-interjection-by-marker", picks: [{ form: "`re`{data-form=form.numberMarker.label} (`y_3`)", when: "English *Three!* as a score or count" }, { form: "`ra`{data-form=form.numberMarker.plus} (`yragel`)", when: "*Three more!*" }] },
      ],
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
      }, { anchor: "number-roles.md#grid-exceptions", quote: "`/x/` `+` and `-` | `x+N` (`xradol`), `x-N` (`xrudol`) | corroborating point N, independent point N | they say whether a point backs up an earlier one or is a new line of support, which a plain point number leaves open | [list label](#number-as-discourse-marker-by-marker)", exceptionTo: "word.reading.number" }],
      agentText: [
        { anchor: "number-roles.md#number-as-discourse-marker-by-marker", says: "number on `/x/` = list label or cited label, outside the sentence's own roles.", name: "number-on-list" },
        { anchor: "number-roles.md#number-as-discourse-marker-by-marker", says: "Marker = how the point stands toward the other points: `x#N` neutral point N from the start, ordinary firstly / secondly (`xrodol`), and the choice when unsure how a point stands toward the others (it numbers the point and claims nothing more); `ra`{data-form=form.numberMarker.plus} (`x+N`) corroborating item N: backs or restates an earlier item, not a new line of support (`xradol`); `ru`{data-form=form.numberMarker.minus} (`x-N`) independent item N: a new line of support that would still matter if the other items were gone (`xrudol`); `re`{data-form=form.numberMarker.label} (`x_…`) cite a label: agenda item, section code, slide, ticket id (`x_12`).", name: "marker-how-point" },
        { anchor: "number-roles.md#number-as-discourse-marker-by-marker", says: "Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} newly stated item, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as in (N) above (needs a digit; digitless `xror` = blank), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titled item name, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} around item N.", name: "endings-newly-stated" },
      ],
      noTeaching: {
        "number-roles.md#grid-exceptions": "a row of the table that gathers the grid's exceptions; the list-label section shows the forms",
      },
      accept: [
        { text: "xrobal zalazun vowurol. xrodol zazozon veruvol.", teach: true }, { text: "xradol zazozon veruvol.", teach: true }, { text: "xrudol zazozon veruvol.", teach: true },
        "x_12 zazozon veruvol.", "xrodon zazozon veruvol.", "xrodom zazozon veruvol.", "xrodol zazozon veruvol. xrodor zalazun veruvol.", "xror zazozon veruvol.",
      ],
      reject: [],
      differ: [["xradol zazozon veruvol.", "xrudol zazozon veruvol."]],
      reader: { says: [
        { anchor: "number-roles.md#number-as-discourse-marker-by-marker", says: "Marker never says for or against: say that in ordinary words or with evidentiality on the claim." },
      ] },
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
        { anchor: "number-roles.md#grid-exceptions", quote: "`/th/` `+` | `th+N` (`th+70`) | N percent likely | the digits are already a percent, from 0 to 100, so `%` is left out | [how likely](#number-as-stance-by-marker)", exceptionTo: "word.reading.number" },
        { anchor: "number-roles.md#grid-exceptions", quote: "`/th/` `_` | `th_N` (`th_3`), `th_` | according to source N; per a source you do not name | the label says which source the claim rests on | [how likely](#number-as-stance-by-marker)", exceptionTo: "word.reading.number" },
      ],
      agentText: [
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "`/th/` + number = stance on the whole claim: how likely, which numbered source, or how many hands.", name: "number-stance-on" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "Spoken `thr…`.", name: "spoken" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "Digitless `th+` / `th-`{data-form=form.roleLetter.stance+form.writtenMarker.minus} (spelled `thral` / `thrul`) = likely / unlikely with no figure.", name: "digitless-spelled-likely" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "`th_N` = according to source N (footnote, reference, exhibit); digitless `th_` = per a source not named.", name: "according-to-source" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "`th#N` (N from 2; `throgel` third-hand) = N-th hand: hands between the event and the speaker, any channel that is not first-hand.", name: "n-from-third" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "Endings: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} about (`th~+70`), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named level (`th@+95`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} same likelihood as before (`th=+70`); digitless `thrar` how likely? under question, `thror` how many hands?", name: "endings-about-named" },
      ],
      accept: [{ text: "zalazun vowurol th+70.", teach: true }, { text: "zalazun vowurol thral.", teach: true }, { text: "zalazun vowurol th_3.", teach: true }, { text: "zalazun vowurol throgel.", teach: true }, "zalazun vowurol thrar.",
        "zalazun vowurol th~+70.", "zalazun vowurol th@+95.", "zalazun vowurol th+70. zazozon vowurol th=+70.", "zalazun vowurol th_.", "zalazun vowurol thror.",
      ],
      reject: [],
      differ: [["zalazun vowurol thral.", "zalazun vowurol thrul."]],
      reader: { says: [
        { anchor: "special-values.md#special-number-as-stance", says: "Plain numbers stay estimates: `th+100`, `thramol`." },
      ] },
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
        { anchor: "phonotactics.md#number-word-exception", quote: "To count from the end, write `#-` before the digits; it is spelled and spoken `ruo`." },
      ],
      agentText: [
        { anchor: "phonotactics.md#number-word-exception", says: "Count from the end: `#-` before the digits, spelled and spoken `ruo`{data-form=form.numberMarker.rankFromEnd}; its two vowels = two syllables." },
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", says: "place counted from the last one = rank number with marker `uo`{data-form=form.vowelSeries.closeBack}, written `#-`, spelled and spoken `ruo`{data-form=form.numberMarker.rankFromEnd} before the digit syllables and ending: `gruodol` = `g#-2` *2nd from the end* vs `grodol` *2nd* from the start (`zanal gruodol vuzuvem.`).", name: "place-counted-from" },
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", says: "Endings and marks as on other numbers: `g~#-2` about, `g@#-2` named, `g=#-2` resume, `g#-` (`gruol`) unspecified end-relative rank.", name: "endings-and-marks" },
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", says: "Other roles keep marker and digits: `h#-2` *for the 2nd-from-last time*, `v#-2` *come in 2nd from the end*, `y#-2` *Penultimate!*, `x#-1` / `x#-2` open an end-relative point.", name: "other-roles-keep" },
      ],
      noTeaching: {
        "phonotactics.md#number-word-exception": "The section names the from-the-end marker by its spelling (`#-`, `ruo`) only; its one example is a count.",
      },
      accept: [
        { text: "zanal gruodol vuzuvem.", teach: true }, { text: "zazozon hruodol vowurol.", teach: true }, { text: "yruodol.", teach: true }, "zanal gruol vuzuvem.", "x#-2e3 zazozon vowurol.",
        "zanal g~#-2 vuzuvem.", "zanal g@#-2 vuzuvem.", "zanal gruodol vuzuvem. zanal g=#-2 vuzuvem.", "zazozon vruodol.", "x#-1 zazozon vowurol.",
      ],
      reject: [],
      differ: [["zanal grodol vuzuvem.", "zanal gruodol vuzuvem."]],
      reader: { says: [
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", says: "`g#-1` = the last one, framed as counting from the end." },
      ] },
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
      }],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", says: "`_-` = `rue`{data-form=form.numberMarker.negativeLabel}, a digit-string label whose value is negative (`gruebal` = floor −1; `al blurahal grebal` room 1 vs `al blurahal gruebal` room −1); `+-` = `rua`{data-form=form.numberMarker.errorBound}, a symmetric error bound ±N: a `/w/` word right before the number word it bounds, a `ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus} number with digits on `/ɡ/` or `/h/` (`wruagel` = ±3; `dogozelx wruabal grazal` = five cats, give or take one; `bozerom wruabal gradol` = two meters, give or take one); it grades that word alone, with anything else after it it has no reading, and `rua`{data-form=form.numberMarker.errorBound} on `/ɡ/` is not used; a plain bound is in the figure's units, `yo`{data-form=form.numberWord.percent} (`%`) makes it a percent of the figure, `yu`{data-form=form.numberWord.percentagePoints} (`%*`) percentage points before a figure in percent or points (`wruadoyul g+40%` = 40%, give or take two points); `#-` = `ruo`{data-form=form.numberMarker.rankFromEnd}, count from the end; `_#` = `roe`{data-form=form.numberMarker.labelRank}, a calendar date, day then month then year." },
      ],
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
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.marker.negativeLabel" },
        { anchor: "stacked-markers.md#stacked-markers", says: "Word = role letter, symbol stack, digits, ordinary number ending." },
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
        { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "The number after the bound is a count or an amount with digits, on `/ɡ/` or on `/h/`." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun." },
      ],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.marker.negativeLabel" },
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
      cite: [{ anchor: "stacked-markers.md#stacked-markers", quote: "With `yu` (`%*`) the bound is in percentage points, so the figure after it must itself be in percent or in points." }],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.marker.negativeLabel" },
      ],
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
      cite: [{ anchor: "stacked-markers.md#stacked-markers", quote: "On `/ɡ/`, `rua` is not used: the bound is the `/w/` word before the figure, not a second `/ɡ/` word after it." }],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.marker.negativeLabel" },
      ],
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
          quote: "With digits, only the ordinal marker gives a new reading: **`w#N`** (N from 2) is the place on that scale, in superlative shape.",
        },
        { anchor: "number-roles.md#number-as-degree", quote: "A count or a fraction on `/w/` (`w+3`) is not used." },
        { anchor: "number-roles.md#number-as-degree", quote: "With no digits, `/w/` has two blanks: `wrar` *how much?*, and `wror` *which place?* in the same shape as `w#N`." },
        { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." },
        { anchor: "stacked-markers.md#stacked-markers", quote: "A bound with anything else after it has no reading: an adjective, an adverb, a rank, a noun." },
        { anchor: "comparative-arity.md#place-on-a-scale", quote: "A factor (*twice as big*) goes on `/h/`." },
        { anchor: "special-values.md#special-values", quote: "The same pair sits on `/w/` before an adjective or adverb, to say *barely* or *almost* of a quality: **`wrawul`** is *barely* and **`wruwul`** is *almost*." },
        { anchor: "number-roles.md#grid-exceptions", quote: "`/w/` `+`, `-` and `_` | `w+3` | not used with digits: `w#N` alone gives a reading | for *twice as big*, the factor is the `/h/` number `hradol`, after the adjective of an equative | [place on a scale](#number-as-degree)", exceptionTo: "word.reading.number" },
      ],
      agentText: [
        { anchor: "comparative-arity.md#place-on-a-scale", says: "Near misses: an ordinal after a noun = the Nth thing (`zodozel grodol` = the second dog); a factor (*twice as big*) goes on `/h/`." },
        { anchor: "number-roles.md#number-as-degree", says: "number on `/w/` = degree position right before an adjective or adverb.", name: "number-on-degree" },
        { anchor: "number-roles.md#number-as-degree", says: "With digits, only the ordinal marker gives a new reading: `w#N` (N from 2) = Nth place on that scale, in superlative shape: `zazozon zol gelazem.` the biggest → `zazozon zol wrodol gelazem.` the second biggest.", name: "only-ordinal-marker" },
        { anchor: "number-roles.md#number-as-degree", says: "Count or fraction on `/w/` (`w+3`) not used.", name: "count-or-fraction" },
        { anchor: "number-roles.md#number-as-degree", says: "With no digits, `/w/` has two blanks: `wrar` *how much?*, and `wror` *which place?* in the same shape as `w#N`.", name: "with-no-digits" },
        { anchor: "number-roles.md#number-as-degree", says: "No other blank is used on `/w/` (`wrer`, `wrur`).", name: "no-other-blank" },
        { anchor: "special-values.md#special-values", says: "`/w/` before adjective / adverb: `wrawul` *barely*, `wruwul` *almost*." },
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
      }, { anchor: "comparative-arity.md#place-on-a-scale", quote: "Use the ordinal from *second* on, because first place is the plain superlative." }],
      agentText: [
        { anchor: "comparative-arity.md#place-on-a-scale", says: "From second on; first place = the plain superlative." },
        { anchor: "number-roles.md#number-as-degree", says: "Rank from 2 on any role with its own word for first place; on `/w/` that is the superlative itself (`zazozon zol gelazem`, no number)." },
      ],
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
      cite: [{ anchor: "number-roles.md#number-as-stance-by-marker", quote: "A minus is used only without digits." }, { anchor: "number-roles.md#grid-exceptions", quote: "`/th/` `-` | `th-N` | not used with digits; `thrul` *unlikely* has none | for *30% unlikely*, give the likelihood of the claim itself (`th+70`) | [how likely](#number-as-stance-by-marker)", exceptionTo: "word.reading.number" }],
      agentText: [
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "*30% unlikely* → likelihood of the claim itself (`th+70`)." },
        { anchor: "number-roles.md#number-as-stance-by-marker", saidBy: "handDepth (src/grammar/knowing/channels.ts)" },
      ],
      accept: [{ text: "zalazun vowurol thrul.", teach: true }, { text: "zalazun vowurol th+70.", teach: true }],
      reject: ["zalazun vowurol thrudol.", "zalazun vowurol th-70."],
    },
    {
      // A likelihood (`ra` with digits) on `/th/` with `%` or over 100, or a size over 100 with no count (`th+e2`,
      // *hundreds*; digitless-exponents.md#bare-oom). The `/th/` number site (enforce-word.ts) runs this row, and its
      // predicate counts the value (likelihoodOutOfRange, number-body.ts). A special value has no digit group and no figure
      // on its exponent, and is never out of range (`th+e`, `th+1e`, `th+0e`; special-values.md#special-number-as-stance).
      id: "number.reserved.stanceLikelihoodRange",
      shape: "word",
      rejection: "stanceLikelihoodRange",
      slots: [
        { roles: ["stance"], family: ["number"], body: { markers: ["ra"], digits: { min: 1 } } },
        { roles: ["stance"], family: ["number"], body: { markers: ["ra"], special: true, digits: { min: 0, max: 0 }, exponent: { sign: "+", value: { min: 2 } } } },
      ],
      predicate: "stanceLikelihoodRange",
      status: "open",
      note: "A likelihood is already a percent: `%` would say it twice, and a figure over 100 (*150% likely*) or a size over 100 (`th+e2`, *hundreds of percent*) has no guessable reading.",
      advice: "Write the percent from 0 to 100 with no `%` (`th+70`); for *certain*, `thrawal` (`th+e`).",
      message: "a likelihood on /th/ is already a percent, from 0 to 100, so it takes no % (th+70); certain is thrawal (th+e)",
      cite: [
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "The digits are already a percent, from 0 to 100, so don't add `%`." },
        { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." },
        { anchor: "special-values.md#special-number-as-stance", quote: "To say how sure you are in extreme terms (*certain*, *no chance at all*, *a gazillion percent sure*), put a digitless special, zero × exponent, or hyperbole on the [stance](/number-roles#number-as-stance-by-marker) letter `/th/`, where a plain number is your estimate in percent." },
        { anchor: "special-values.md#special-number-as-stance", quote: "A plain number on `/th/` is an estimate, even at the top of the range: `th+100` is *I'd put it at 100%*." },
        { anchor: "special-values.md#special-number-as-stance", quote: "As a percent it's over 100, so `th+e2` isn't used." },
      ],
      agentText: [
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "`ra`{data-form=form.numberMarker.plus} + digits (`th+N`) = N percent likely; digits already a percent 0–100, no `%` (`zalazun vowurol th+70.` probably, 70%); over 100 not used (`th+150`)." },
        { anchor: "special-values.md#special-number-as-stance", says: "Digitless special, zero × exponent, or hyperbole on `/th/` keeps its meaning as a stance.", name: "digitless-special-zero" },
        { anchor: "special-values.md#special-number-as-stance", says: "`thrawal` certain (no exceptions; not an estimate); `thramowal` no chance at all (ruled out, not just 0%); `thrabawal` *a gazillion percent sure*; `thruwul` *virtually* / *practically* (the claim holds all but a hair); `thruwum` *more or less*.", name: "certain-no-exceptions" },
        { anchor: "special-values.md#special-number-as-stance", says: "An exponent with a figure is an ordinary size, no special value: `th+e2` (*hundreds*) is over 100 percent, so not used.", name: "size-over-100" },
      ],
      accept: [
        { text: "zalazun vowurol th+70.", teach: true }, "zalazun vowurol th+100.", "zalazun vowurol th+0.", "zalazun vowurol th+99.5.", "zalazun vowurol th+e.",
        "zalazun vowurol th+1e.", "zalazun vowurol th+0e.",
      ],
      reject: ["zalazun vowurol th+70%.", "zalazun vowurol th+150.", "zalazun vowurol th+70%*.", "zalazun vowurol th+5e2.", "zalazun vowurol th+1,000.", "zalazun vowurol th+100.5.", "zalazun vowurol th+e2.", "zalazun vowurol th+e3."],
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
      }],
      agentText: [
        { anchor: "number-roles.md#number-as-stance-by-marker", saidBy: "handDepth (src/grammar/knowing/channels.ts)" },
      ],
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
        { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Each number word is one kind of number, set by its marker." },
      ],
      agentText: [
        { anchor: "number-markers.md#marker-vowel-referential-identity", says: "One marker per word → one kind of number." },
        { anchor: "stacked-markers.md#stacked-markers", says: "These four are the whole set; `rao`{data-form=none} and `rae`{data-form=none} are not used.", name: "these-four-are" },
        { anchor: "stacked-markers.md#stacked-markers", says: "A plain label has no sign (`+44` → `_44`); a count and a rank are separate markers on separate words.", name: "plain-label-has" },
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
      ],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.reserved.stackRao#these-four-are" },
        { anchor: "stacked-markers.md#stacked-markers", saidBy: "number.reserved.stackRao#plain-label-has" },
      ],
      accept: [],
      reject: ["zazozon dogozelx grazal graebal vayebel."],
    },
  ],
  prose: {
    judged: ["number-roles.md", "stacked-markers.md"],
    noise: [
      { anchor: "number-roles.md#a-number-in-other-roles", quote: "Once you know a role and a marker, you can work out their cell, unless it is marked †.", why: "introduces the marked cells; the rows of the exceptions table cite each one" },
      { anchor: "number-roles.md#a-number-in-other-roles", quote: "A † cell is an exception that its row and column do not predict.", why: "says what the mark means; the rows of the exceptions table cite each one" },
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
      { anchor: "number-roles.md#intermediate-english-to-ageben", quote: "*Alazun runs every other week.*", why: "*every* is in a practice item's English" },
      { anchor: "number-roles.md#intermediate-pick-one", quote: "*Alazun runs every week, and never skips one.* `zalazun veruvol hual blogorom.` or `zalazun veruvol hrubal blogorom.`", why: "a practice item that contrasts the two forms the how-often section teaches" },
      { anchor: "number-roles.md#intermediate-pick-one", quote: "z-Alazun | v-run | [h-always | bl-week]", why: "a practice answer's gloss" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, works: "zazozon dogozelx … grazal vayebel.", fill: [{ group: "errorBound" }], leftOut: ["numberResumeUnbound", "boundPointsHost"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, works: "zogozelx … gradoyol vowurol.", fill: [{ group: "errorBound" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, works: "zazozon dogozelx wruabal … vayebel.", fill: [{ group: "signedNumber", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, works: "zazozon … gelazem vowurol.", fill: [{ group: "degreeWord", as: "nextDescriber" }] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, given: "zazozon dogozelx … grazal vayebel.", notFollows: "zazozon dogozelx grazal vayebel.", answer: "unknown", yesFrom: "zazozon dogozelx grazal vayebel.", fill: [{ group: "errorBound" }], leftOut: ["numberResumeUnbound", "boundPointsHost"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, refused: "zazozon dogozelx grazal … vayebel.", by: "degreeNumber", fill: [{ group: "errorBound" }] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, given: "zazozon dogozelx … grazal vayebel.", follows: "zazozon dogozelx vayebel.", fill: [{ group: "errorBound" }], leftOut: ["numberResumeUnbound", "boundPointsHost"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, given: "zazozon dogozelx gelazem … grazal vayebel.", follows: "zazozon dogozelx gelazem vayebel.", fill: [{ group: "errorBound" }], leftOut: ["numberResumeUnbound", "boundPointsHost"] },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, untestable: "How far a degree word or a bound moves the word it grades: no question of the solver asks it." },
    { cite: { anchor: "stacked-markers.md#stacked-markers", quote: "It goes right before the number word it bounds and grades that word alone, as any degree word grades the word after it." }, given: "zazozon … gelazem vowurol.", follows: "zazozon vowurol.", fill: [{ group: "degreeWord", as: "nextDescriber" }] },
    { cite: { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." }, works: "yel … dodoram vrar. vradol.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." }, works: "yel … vrer. v_12.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." }, given: "zazozon dodoram ….", notFollows: "zazozon dodoram vradol.", answer: "unknown", yesFrom: "zazozon dodoram vradol.", fill: [{ roles: ["verb"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 }, tails: [] }, endings: ["resume"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." }, given: "… vrer.", notFollows: "… v_12.", answer: "unknown", yesFrom: "… v_12.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-verb-by-marker", quote: "With no digits, `vrar` and `vrer` are blanks: the amount or the code is left open." }, untestable: "That a number in the answer fills the blank: the solver has no row for the blank of a number yet, so it can't draw `yel zazozon dodoram vrar.` from `zazozon dodoram vradol.`" },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" }, works: "zazozon vowurol … blazurom.", fill: [{ group: "number", as: "adverb", only: [{ said: "The number on the divider", body: { markers: ["ru"], digits: { min: 1 } } }] }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" }, given: "zazozon vowurol hrudol ….", follows: "zazozon vowurol hrabal hrudol ….", fill: [{ roles: ["extraNoun"], bl: true, root: "azuro", endings: ["abstract"], plural: false }, { roles: ["extraNoun"], bl: true, root: "ogoro", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" }, given: "zazozon vowurol hrabal hrudol ….", follows: "zazozon vowurol hrudol ….", fill: [{ roles: ["extraNoun"], bl: true, root: "azuro", endings: ["abstract"], plural: false }, { roles: ["extraNoun"], bl: true, root: "ogoro", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" }, given: "zazozon vowurol hrudol blazurom.", notFollows: "zazozon vowurol … hrudol blazurom.", answer: "unknown", yesFrom: "zazozon vowurol … hrudol blazurom.", fill: [{ roles: ["adverb"], family: ["number"], body: { plain: true, markers: ["ra"], value: { min: 3, max: 3 } }, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "The number on the divider says how many units go together, so `hrudol blazurom` is one count for every two days:" }, given: "zazozon vowurol … blazurom.", notFollows: "zazozon vowurol hrudol blazurom.", answer: "unknown", yesFrom: "zazozon vowurol hrudol blazurom.", fill: [{ roles: ["adverb"], family: ["number"], body: { plain: true, markers: ["ru"], value: { min: 1, max: 1 } }, endings: ["concrete"], plural: false }, { roles: ["adverb"], family: ["number"], body: { plain: true, markers: ["ru"], value: { min: 3, max: 3 } }, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, works: "zazozon … hrubal blazurom.", fill: [{ group: "verb" }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, works: "zazozon … hual blazurom.", fill: [{ group: "verb" }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, given: "zazozon … hrubal blazurom.", notFollows: "zazozon … hual blazurom.", answer: "unknown", yesFrom: "zazozon … hual blazurom.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, given: "zazozon … hual blazurom.", notFollows: "zazozon … hrubal blazurom.", answer: "unknown", yesFrom: "zazozon … hrubal blazurom.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, given: "zazozon … hal blazurom.", notFollows: "zazozon … hual blazurom.", answer: "no", yesFrom: "zazozon … hual blazurom.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "**Compare with:** `hrubal blazurom` *once a day* is an average, and [`hual blazurom`](restrictors.md#time-after-restrictor) *every day* is a claim about each day." }, untestable: "That two walks on one day make up for none on the next: the solver does not count acts over several days, so it can't find *once a day* true and *every day* false of the same two days." },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "*Every other day* is never `hual blazurom grodol`." }, given: "zazozon … hual blazurom grodol.", notFollows: "zazozon … hrudol blazurom.", answer: "unknown", yesFrom: "zazozon … hrudol blazurom.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "*Every other day* is never `hual blazurom grodol`." }, given: "zazozon … hrudol blazurom.", notFollows: "zazozon … hual blazurom grodol.", answer: "unknown", yesFrom: "zazozon … hual blazurom grodol.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, works: "… zahelan vowurol.", fill: [{ group: "shoutedNumber" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, works: "… yel zahelan vowurol.", fill: [{ group: "shoutedNumber" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, works: "yel zalazun vowurol. yrobal … zahelan vowurol.", fill: [{ group: "yWord" }], leftOut: ["numberResumeUnbound", "turnSeriesCall"] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, works: "yel zalazun vowurol. … yrobal zahelan vowurol.", fill: [{ group: "yWord", only: [{ said: "other opening `/y/` words (before the act word", notSet: "parser.JOIN_SERIES" }] }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, works: "….", fill: [{ group: "shoutedNumber" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, refused: "zahelan … vowurol.", by: "turnMidSentence", fill: [{ group: "shoutedNumber" }] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, refused: "zahelan vowurol ….", by: "turnMidSentence", fill: [{ group: "shoutedNumber" }] },
    { cite: { anchor: "number-roles.md#number-as-interjection-by-marker", quote: "It sits with the other opening `/y/` words (before the act word, when a clause follows) or alone as a whole turn with no act word." }, untestable: "That it never comes after the act word: the parser does refuse `yel yrobal zahelan vowurol.`, but by no rejection id, and a claim of a refusal must name one." },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, works: "… zol gelazem.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, works: "zazozon zol ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, refused: "… zol w#1 gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, refused: "… zol wrobam gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, refused: "… zol wrobar gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, given: "zazozon zol … gelazem.", notFollows: "zazozon zol gelazem.", answer: "no", yesFrom: "zazozon zol gelazem.", fill: [{ group: "number", as: "nextDescriber", only: [{ said: "first place", body: { markers: ["ro"], digits: { min: 1 } }, endings: ["concrete"] }] }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "On `/w/`, first place is the superlative itself: `zazozon zol gelazem`, with no number." }, given: "zazozon zol gelazem.", notFollows: "zazozon zol … gelazem.", answer: "no", yesFrom: "zazozon zol … gelazem.", fill: [{ roles: ["nextDescriber"], family: ["number"], body: { plain: true, markers: ["ro"], value: { min: 3, max: 3 } }, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wrer gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wrur gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wroer gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wruer gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wruar gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … zol wrer gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … zol wrur gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … zol wruor gelazem.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wrer hadurom vowurol.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-degree", quote: "No other blank is used on `/w/` (`wrer`, `wrur`)." }, refused: "yel … wrur hadurom vowurol.", by: "degreeNumber", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, refused: "… vowurol th+150.", by: "stanceLikelihoodRange", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, refused: "… vowurol th+101.", by: "stanceLikelihoodRange", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, refused: "… vowurol th~+150.", by: "stanceLikelihoodRange", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, refused: "… vowurol th@+150.", by: "stanceLikelihoodRange", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, refused: "… vowurol th+3e3.", by: "stanceLikelihoodRange", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A number over 100 is no likelihood, so `th+150` isn't used." }, works: "… vowurol th+100.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, refused: "… vowurol th#1.", by: "handDepth", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, refused: "… vowurol throbam.", by: "handDepth", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, refused: "… vowurol throbar.", by: "handDepth", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, refused: "zazozon … throbal vowurol.", by: "handDepth", fill: [{ group: "channel" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, works: "… thugem vowurol.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, works: "… thevum vowurol.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, refused: "zazozon … throdol vowurol.", by: "handDepthChannel", fill: [{ group: "channel", only: [{ said: "a live look or a memory", set: "overlay.evidential", roots: ["live", "liveStrong", "liveWeak", "memory", "memoryStrong", "memoryWeak"] }] }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, works: "zazozon … throdol vowurol.", fill: [{ group: "channel" }], leftOut: ["handDepthChannel"] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, given: "zazozon … vowurol.", follows: "zazozon vowurol.", fill: [{ roles: ["stance"], set: "overlay.evidential", root: "live", endings: ["abstract"], plural: false }, { roles: ["stance"], set: "overlay.evidential", root: "memory", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" }, works: "yel … vowurol thrar.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" }, works: "yel … vowurol thror.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" }, works: "yel zazozon vowurol thrar. ….", fill: [{ group: "number", as: "stance", only: [{ said: "*how likely?*", body: { markers: ["ra"] } }] }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" }, works: "yel zazozon vowurol thror. ….", fill: [{ group: "ordinal", as: "stance" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-roles.md#number-as-stance-by-marker", quote: "With no digits, `thrar` asks *how likely?* in a question, and `thror` asks *how many hands?*" }, untestable: "That an answer fills either blank: the solver has no row for a number on `/th/` with no digits yet, so it gives no answer to `yel zazozon vowurol thrar.`" },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "number-roles.md#number-as-verb-by-marker", order: ["number.pos.verb#number-on-verb", "number.pos.verb#object-what-is", "number.pos.verb#no-object-grow", "choose number.pos.verb", "number.pos.verb#endings-about-that"] },
      { anchor: "number-roles.md#number-as-adverb-by-marker", order: ["word.reading.number#number-on-adverb", "reader word.reading.number#three-times-vs", "word.reading.number#stand-alone-or", "word.reading.number#apiece-per-person", "word.reading.number#per-unit-of-time", "word.reading.number#rate-not-each", "word.reading.number#rank-after-time", "choose word.reading.number#channel-frequency-other", "word.reading.number#endings-about-that"] },
      { anchor: "number-roles.md#number-as-interjection-by-marker", order: ["number.pos.act#number-on-shout", "number.pos.act#ahelan-comes-in", "number.pos.act#markers-n-more", "choose number.pos.act", "number.pos.act#endings-about-three"] },
      { anchor: "number-roles.md#number-as-discourse-marker-by-marker", order: ["number.pos.joiner#number-on-list", "number.pos.joiner#marker-how-point", "reader number.pos.joiner", "number.pos.joiner#endings-newly-stated"] },
      { anchor: "number-roles.md#number-as-degree", order: ["number.reserved.degreeCount#number-on-degree", "number.reserved.degreeCount#only-ordinal-marker", "reserved.degreePlaceShape (src/grammar/comparatives/arity.ts)", "number.reserved.degreeRank", "number.reserved.degreeCount#count-or-fraction", "number.reserved.degreeCount#with-no-digits", "number.reserved.degreeCount#no-other-blank", "near number.reserved.degreeCount"] },
      { anchor: "number-roles.md#number-as-stance-by-marker", order: ["number.pos.stance#number-stance-on", "number.pos.stance#spoken", "number.reserved.stanceLikelihoodRange", "number.pos.stance#digitless-spelled-likely", "number.pos.stance#according-to-source", "number.pos.stance#n-from-third", "number.reserved.stanceMinus", "handDepth (src/grammar/knowing/channels.ts)", "hostedJob (src/grammar/knowing/core.ts)", "number.pos.stance#endings-about-named"] },
      { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", order: ["number.marker.ordinalEnd#place-counted-from", "word.family.number (src/grammar/numbers/core.ts)", "number.marker.ordinalEnd#endings-and-marks", "reader number.marker.ordinalEnd", "numeric.reserved.rankFromEndSpecial (src/grammar/numeric-prefixes.ts)", "number.marker.ordinalEnd#other-roles-keep"] },
      { anchor: "stacked-markers.md#stacked-markers", order: ["number.reserved.labelStackReversed (src/grammar/numbers/markers.ts)", "number.marker.negativeLabel", "number.marker.errorBound", "number.reserved.stackRao#these-four-are", "number.reserved.stackRao#plain-label-has"] },
    ],
  },
} satisfies GrammarFile;
