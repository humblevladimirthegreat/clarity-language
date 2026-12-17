// The rows of special-values.md (the numbers family): special values (a digitless exponent with no mantissa), zero ×
// exponent, hyperbole and the shortfall, as the engines read them today. The classes come from `digitlessExpClass`
// (construction-trace.ts), so the `body` facts of each class stay in the run-state file's Fields, not in the slot.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/special-values.ts",
  constructions: [
    // ---- the digitless-exponent classes (`NUMBER_FEATURE_CONSTRUCTIONS`): written one by one, since the members'
    // homes span six files ----
    {
      id: "number.exp.landmark",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "digitless exponent e / e-",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.landmark" }],
      status: "allowed",
      cite: [
        { anchor: "special-values.md#special-values", quote: "With nothing before the empty exponent, the number names a special value: plus or minus infinity, last place, the start place, or an amount a hair over or under." },
        { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "In Ageben you say them with a number word whose exponent mark, **`wa`** or **`wu`**, has no exponent digits after it." },
        { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "A word has only one such group, and that group takes no percent closer." },
        { anchor: "special-values.md#the-umpteenth-place-toward-the-end-or-the-start", quote: "Digitless `e` / `e-` sits in its own group, and no `ye` / `yo` / `yu` is stacked in that group." },
      ],
      accept: [{ text: "zogozelx grawal vuzuvem.", teach: true }, "zazozon growal vayebel.", { text: "yruwal.", teach: true }, "yruwam.", { text: "yrawan.", teach: true }, { text: "yrawal. yrawar.", teach: true }, { text: "growal", teach: true }],
      reject: ["zazozon grawayol vayebel.", "zazozon grawayezal vayebel."],
    },
    {
      id: "number.exp.zero",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "zero × exponent 0e / ±0eK",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.zero" }],
      status: "allowed",
      cite: [
        { anchor: "special-values.md#zero-exponent", quote: "In Ageben you pair the **mantissa `0`** with an exponent: a digitless one, or an exponent with digits." },
        { anchor: "special-values.md#zero-exponent", quote: "Whatever its role letter, such a word reads as the number zero reads there, with its place stated." },
        { anchor: "special-values.md#zero-exponent", quote: "So `g#0e0` is the zeroth of the current generation, and `g#0e-1` the zeroth of the generation above." },
      ],
      accept: [
        "zogozelx gramowal vuzuvem.",
        "zogozelx grawubayamol vuzuvem.",
        { text: "vramowal.", teach: true },
        "zogozelx g+0e-2 vuzuvem.",
        "zazozon g+0e0 vayebel.",
        "zazozon v+0e0.",
        "zazozon vayebel h+0e0.",
        "y+0e0.",
        { text: "yrumowul.", teach: true },
        { text: "xromowal zazozon vayebel.", teach: true },
        "xrawubayamol zazozon vayebel.",
        "zazozon g#0e0 vayebel.",
        "zazozon g#0e-1 vayebel.",
      ],
      reject: [],
    },
    {
      id: "number.exp.hyperbole",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "mantissa + digitless exponent (1e)",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.hyperbole" }],
      status: "allowed",
      cite: { anchor: "special-values.md#hyperbole", quote: "For a joking exaggeration (*a gazillion*, *the umpteenth*), write nonzero mantissa digits and then a digitless `wa` or `wu`." },
      accept: [{ text: "zogozelx grabawal vuzuvem.", teach: true }],
      reject: [],
    },
    {
      id: "number.exp.shortfall",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "just-short -e-",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.shortfall" }],
      status: "allowed",
      cite: { anchor: "special-values.md#special-referential", quote: "`gruwul` is the last of the six: the negative marker `ru` plus the digitless negative exponent `wu`, with no mantissa." },
      accept: ["zazozon gruwul vayebel.", { text: "zazozon thevum blruwul vowurol.", teach: true }],
      reject: [],
    },

    // ---- a special value on `#-` (the free-number site, enforce-word.ts) ----
    {
      // A digitless exponent with no digit group (bands `e3` and hyperbole `1e` included) on `#-`; the free-number site
      // (enforce-word.ts) runs this row. The slot names no letter, so it also picks out
      // the `/x/` words of the row below, with the same rejection. The kind twin is
      // `numeric.reserved.rankFromEndSpecial` (numeric-prefixes.ts), which the numeric-prefix site runs.
      id: "number.reserved.fromEndSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ family: ["number"], body: { markers: ["ruo"], digits: { min: 0, max: 0 }, special: true } }],
      status: "open",
      note: "Counting from the end flips which landmark the form points at, so no reading is guessable.",
      advice: "Count from the end with digits (`g#-3e3`), or use the special value on `ra`, `ru` or `ro` (`growal`).",
      message: "a special value (no digits, then `wa` or `wu`) takes the marker `ra`, `ru` or `ro` (`grawal`, `gruwul`, `growal`); with `ruo` (`gruowal`, `g#-e`, `gruowamol`, `vruomowal`, `gruobawal`) or `rue` (`gruewal`, `g_-e`) it has no reading, and `rue` takes no exponent after digits either (`g_-3e`, `g_-5e3`); nor does a date, `roe`, take a digitless exponent, with digits before it or not (`groewal`, `g_#e`, `h_#22,7e`)",
      cite: { anchor: "special-values.md#special-values", quote: "With nothing before the empty exponent, the number names a special value: plus or minus infinity, last place, the start place, or an amount a hair over or under." },
      accept: ["zazozon g#-3e3 vayebel.", "zazozon gruowamoyabal vayebel.", "zazozon gruol vayebel.", "zazozon gruor vayebel."],
      reject: [
        "zazozon gruowal vayebel.",
        "zazozon gruowul vayebel.",
        "zazozon g#-e vayebel.",
        "zazozon g~#-e- vayebel.",
        "yruowul.",
        "vruomowal.",
        "zazozon gruowamol vayebel.",
        "zazozon g#-e3 vayebel.",
        "zazozon gruobawal vayebel.",
      ],
    },
    {
      // The `/x/` half of the hand entry on `#-` / `rue`; the `rue` half (`xruewal`) is the row
      // `number.reserved.negativeLabelSpecial` below. The same code as the row above.
      id: "number.reserved.discourseFromEnd",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ letters: ["x"], family: ["number"], body: { markers: ["ruo"], digits: { min: 0, max: 0 }, special: true } }],
      status: "open",
      note: "Counting from the end has no far landmark of its own: the two ends are `#e` and `#e-`.",
      advice: "Mark the last or the starting point with `xrowal` or `xrowul`, or count from the end with digits (`xruobal`).",
      cite: { anchor: "special-values.md#special-number-as-discourse", quote: "End-relative discourse points use `x#-N`" },
      accept: ["xrowal zazozon vayebel.", "xruobal zazozon vayebel."],
      reject: ["xruowal zazozon vayebel.", "x#-e zazozon vayebel."],
    },
    {
      // A digitless exponent on a date, on any role letter: with no digit group (`_#e`, `_#e-`, `_#0e`, `_#1e`, `_#e3`)
      // or after the date's digits (`_#22,7e`). The page names three markers for the special values, and a date has
      // no end to name and no amount to exaggerate. The kind twin is `numeric.body.calendarMarker`
      // (numeric-prefixes.ts), which reserves every `roe` body before a kind.
      id: "number.reserved.dateSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ family: ["number"], body: { markers: ["roe"], special: true } }, { family: ["number"], body: { markers: ["roe"], tails: ["wa", "wu"] } }],
      status: "open",
      note: "A date names a day by its fields, so it has no far or near end and no amount to exaggerate, and no reading is guessable.",
      advice: "Write the date with its digits alone (`h_#22,7`), or the special value on `ra`, `ru` or `ro` (`growal`).",
      cite: { anchor: "special-values.md#special-values", quote: "A date, `roe`, takes no digitless exponent, so `groewal` is not a word either." },
      accept: ["h_#22,7 zazozon vowurol.", "zazozon growal vayebel."],
      reject: [
        "zazozon groewal vayebel.",
        "zazozon groewul vayebel.",
        "zazozon g_#e vayebel.",
        "zazozon g~_#e- vayebel.",
        "zazozon g_#0e vayebel.",
        "zazozon g_#1e vayebel.",
        "zazozon g_#e3 vayebel.",
        "zazozon vayebel h_#22,7e.",
        "zazozon g_#3e- vayebel.",
        "x_#e zazozon vayebel.",
        "y_#e.",
        "zazozon thebam bl_#e vowurol.",
      ],
    },
    {
      // D-61, widened to the label below zero: any exponent on `_-`, on any role letter. The slots are a digitless
      // exponent with no digit group (`_-e`, `_-e-`, `_-0e`, `_-1e`, `_-e3`), a digitless tail after digits (`_-3e`) and
      // an exponent with digits (`_-5e3`). `_-` takes no letters (D-62), so its `e` is no code character either.
      id: "number.reserved.negativeLabelSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      prefixTwin: "numeric.reserved.negativeLabelSpecial",
      slots: [{ family: ["number"], body: { markers: ["rue"], special: true } }, { family: ["number"], body: { markers: ["rue"], tails: ["wa", "wu"] } }, { family: ["number"], body: { markers: ["rue"], exponent: {} } }],
      status: "closed",
      decision: "D-61",
      advice: "Write the label below zero with its digits alone (`g_-1`), or the special value on `ra`, `ru` or `ro` (`growal`).",
      cite: { anchor: "special-values.md#special-values", quote: "The label below zero, `rue`, takes neither an exponent nor a letter, so `gruewal` is not a word." },
      accept: ["zazozon debebul g_-1 vozedal.", "zazozon debebul g_e vozedal."],
      reject: ["xruewal zazozon vayebel.", "x_-e zazozon vayebel.", "zazozon gruewal vayebel.", "zazozon g_-e vayebel.", "zazozon g_-e- vayebel.", "zazozon g_-0e vayebel.", "zazozon g_-1e vayebel.", "y_-e.", "zazozon g_-3e vayebel.", "zazozon g_-3e- vayebel.", "zazozon g_-5e3 vayebel."],
    },
    // ---- `/x/` amounts that number no point (the free-number site, enforce-word.ts) ----
    {
      // D-96: a wiped amount under `/x/` (`x+0e`, `x-0e`, `x+0e-`, `x-0e-`), on any ending. The rank annihilated
      // (`xromowal`) and a zero with exponent digits (`x+0e-1`) are witnesses of `number.exp.zero`.
      id: "number.reserved.discourseZeroAmount",
      shape: "word",
      rejection: "discourseZeroAmount",
      slotsList: "rejected",
      slots: [{ letters: ["x"], family: ["number"], body: { markers: ["ra", "ru"], tails: ["mowa", "mowu"] } }],
      status: "closed",
      decision: "D-96",
      advice: "Mark a struck point with `xromowal`, or number the point (`xrobal`).",
      message: "under /x/ a zero with a digitless exponent is the struck point (xromowal); a wiped amount (xramowal, xrumowul) numbers no point",
      cite: { anchor: "special-values.md#ordinal-rank-annihilated-0e", quote: "Under `/x/`, the struck point is the one zero with a digitless exponent: the amount forms `xramowal` and `xrumowul` are not words there, because a wiped amount numbers no item." },
      accept: [{ text: "xromowal zazozon vayebel.", teach: true }, "xrawubayamol zazozon vayebel.", "xramol zazozon vayebel."],
      reject: ["xramowal zazozon vayebel.", "xrumowal zazozon vayebel.", "xramowul zazozon vayebel.", "xrumowul zazozon vayebel.", "xramowam zazozon vayebel.", "x+0e zazozon vayebel."],
    },
    {
      // D-97: an amount landmark under `/x/` (`x+e`, `x-e`, `x+e-`), on any ending; `x-e-` (`xruwul`, *just before
      // that:*) is the one that stays, and a band (`x+e3`) or a hyperbole (`x+1e`) has another tail.
      id: "number.reserved.discourseAmountLandmark",
      shape: "word",
      rejection: "discourseAmountLandmark",
      slotsList: "rejected",
      slots: [
        { letters: ["x"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 }, tails: ["wa", "wu"] } },
        { letters: ["x"], family: ["number"], body: { markers: ["ru"], digits: { min: 0, max: 0 }, tails: ["wa"] } },
      ],
      status: "closed",
      decision: "D-97",
      advice: "Mark the last or the starting point with `xrowal` or `xrowul`, a step back with `xruwul`, or number the point (`xrobal`).",
      message: "under /x/ a special value marks the last point (xrowal), the starting point (xrowul) or a step back (xruwul); an unbounded or hair-over amount (xrawal, xruwal, xrawul) places no point",
      cite: { anchor: "special-values.md#special-number-as-discourse", quote: "It is the one amount landmark with a discourse form: `xrawal`, `xruwal` and `xrawul` are not words, because a list label places one point, and an unbounded or hair-over amount places no point." },
      accept: [{ text: "xruwul zodozel vowurol.", teach: true }, "xrowal zazozon vayebel.", "xrabawal zazozon vayebel."],
      reject: ["xrawal zazozon vayebel.", "x+e zazozon vayebel.", "xruwal zazozon vayebel.", "x-e zazozon vayebel.", "xrawul zazozon vayebel.", "xrawam zazozon vayebel.", "xruwam zazozon vayebel.", "xrawan zazozon vayebel."],
    },
  ],
  prose: {
    judged: ["special-values.md"],
    noise: [
      { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "Digitless means no power digits after that mark.", why: "a definition of *digitless*; the form is number.exp.landmark's" },
      { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "A code has no magnitude, so it takes no exponent.", why: "a reading claim: `g_5e3` and `g_e` are accepted as codes (D-61)" },
      { anchor: "special-values.md#special-referential", quote: "The endings on a special value with no mantissa:", why: "the lead of a table" },
      { anchor: "special-values.md#special-referential", quote: "With no unit, they fill the [signed time offset](/dated-channel#counting-from-now), the number right after a channel word that counts time from now.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "As on any `ra` verb, the object is what changes, or the subject when there is no object:", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "With `wa` there is no bound on it:", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-discourse", quote: "A point can also carry its marker with no number.", why: "a permission: the digitless marker is accepted" },
      { anchor: "special-values.md#zero-exponent-number-as-verb-and-adverb", quote: "The *never* that is a restrictor is a different word, `hal`.", why: "points to another word" },
      { anchor: "special-values.md#hyperbole", quote: "With no mantissa, `grawal` is infinity.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#the-umpteenth-place-toward-the-end-or-the-start", quote: "The place is still finite, because this is only exaggeration.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-stance", quote: "put a digitless special, zero × exponent, or hyperbole on the [stance](/number-roles#number-as-stance-by-marker) letter `/th/`", why: "advice; the stance forms are number-roles.md's" },
      { anchor: "special-values.md#special-number-as-stance", quote: "The digitless infinity isn't an estimate: it says the claim is certain and allows no exceptions.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#advanced-ageben-to-english", quote: "*There are absolutely no clouds.*", why: "*no* is in a gloss" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
