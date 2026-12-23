// The rows of digitless-exponents.md (the numbers family): exponents;
// what the engines do today (filled in P2 of grammar-tables-numbers).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/exponents.ts",
  constructions: [
    // ---- the number features (`NUMBER_FEATURE_CONSTRUCTIONS`, numberFeatures in construction-trace.ts): one row each,
    // since the members' homes span six files; what each body holds has no field (the run-state file's Fields) ----
    {
      id: "number.exponent",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "digitful exponent",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exponent" }],
      status: "allowed",
      cite: [
        { anchor: "digitless-exponents.md#exponents", quote: "The two `w` syllables open an exponent, and their vowels have the cues you know from the markers `ra` and `ru`." },
        { anchor: "digitless-exponents.md#exponents", quote: "With an exponent only and no mantissa, say `wa` / `wu` and the exponent digits, with no `ya`." },
        { anchor: "generations.md#generation-counting", quote: "With no mantissa there's no `ya` either." },
        { anchor: "digitless-exponents.md#exponents", quote: "exponent = a power of ten inside the digit group, before the mantissa (the ordinary digits): one word for a large or tiny amount, no separate *times ten to the …* phrase." },
        { anchor: "digitless-exponents.md#exponents", quote: "Speech: `wa` (positive) / `wu` (negative) + exponent digits, then `ya` if mantissa digits follow, then the mantissa; writing: mantissa, then `e` for `wa` / `e-` for `wu`: `g+27e12` = `grawabadoyadorel`, `g+5e-6` = `grawuvoyazal`." },
        { anchor: "digitless-exponents.md#exponents", quote: "Exponent only → no `ya` (*e9* = `wa` + `na`)." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "Exact count inside a band → mantissa" },
        { anchor: "digitless-exponents.md#group-separator", quote: "`g+5e3,860` = `grawageyazatheluvomol` (5860)." },
        { anchor: "digitless-exponents.md#exponents", quote: "No exponent = always read at the ones place (`gragel` = 3); `Ne0` = the same number with the ones place written out (`g+3e0` = 3)." },
        { anchor: "digitless-exponents.md#group-separator", quote: "A group with an exponent adds as written: `g+5e3,860` = 5860." },
        { anchor: "generations.md#generation-counting", quote: "an exponent with digits on a rank number (`#` / `ro` from the start, `#-` / `ruo` from the end) = a generation, not a power of ten (`g+3e2` = 300; `g#3e2` = 3rd of generation +2)" },
        { anchor: "generations.md#generation-counting", quote: "Spoken like any exponent: `wa` / `wu` + exponent digits, then `ya` + mantissa (`g#3e2` = `growadoyagel`, `g#3e-2` = `growudoyagel`, `g#-1e2` = `gruowadoyabal`); no mantissa → no `ya` (`growadol`, `growubal`)." },
        { anchor: "generations.md#generation-counting", quote: "in a kin term, where the exponent names the relation (`e-1` a parent, `e0` a sibling, `e1` a child: `g#1e0 blazozon` = the eldest in Azozon's generation; plain `grobal blazozon` is not)" },
        { anchor: "generations.md#generation-counting", quote: "`/x/`: levels of an outline (`x#3e2` 3rd sub-sub-point under the current point; `xrowamol` the point or points on the current level, the current point among them)." },
        { anchor: "generations.md#generation-counting", quote: "`/h/`, `/v/`, `/y/` the same when the series comes in levels" },
        { anchor: "generations.md#generation-counting", quote: "Comma vs exponent on a rank: a comma = an absolute address, a place within a place (`g#2,3` seat 2 in row 3; digitless-exponents.md#nested-rank); an exponent = steps from the point in focus." },
        { anchor: "digitless-exponents.md#group-separator", quote: "A group with an exponent is added as written, as `5e3` is above." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "For an exact count inside a band, write a mantissa:" },
      ],
      accept: [
        "zogozelx g+5e3,860 vuzuvem.", "zogozelx grawabadoyadorel vuzuvem.", { text: "zeyel g#3e2 vowurol.", teach: true }, { text: "zogozelx g+4e6 vuzuvem.", teach: true },
        "zogozelx g+27e12 vuzuvem.", "zogozelx g+5e-6 vuzuvem.", "zogozelx grawuvoyazal vuzuvem.", { text: "zogozelx g+4e3 vuzuvem.", teach: true },
        { text: "g+5e3,860", teach: true },
        // On a rank the exponent counts generations (generations.md#generation-counting), on any letter a number takes.
        "zeyel g#3e-2 vowurol.", "zeyel g#-1e2 vowurol.", "zalazun g#1e0 blazozon vowurol.",
        "x#3e2 zalazun veruvol.", "h#3e2 zazozon vowurol.", "zazozon v#3e2.", "y#3e2.",
      ],
      // `ya` with no mantissa after it, and a spoken mantissa before its exponent: the word grammar gives no word.
      reject: ["zazozon grawageyal vayebel.", "zalazun growamoyal vowurol.", "zogozelx gradorewabadol vuzuvem."],
      // The written number and its spoken form; each comma is said `the`. A count compares by its value (equal.ts
      // `countValues`): `Ne0` is the number with no exponent, and a group with an exponent adds as written.
      same: [
        ["zogozelx g+5e3,860 vuzuvem.", "zogozelx grawageyazatheluvomol vuzuvem."], ["zogozelx g+3e0 vuzuvem.", "zogozelx gragel vuzuvem."],
        ["zogozelx g+5e3,860 vuzuvem.", "zogozelx g+5,860 vuzuvem."],
        ["zogozelx g+3e2 vuzuvem.", "zogozelx g+300 vuzuvem."],
        ["zeyel g#3e2 vowurol.", "zeyel growadoyagel vowurol."], ["zeyel g#3e-2 vowurol.", "zeyel growudoyagel vowurol."],
        ["zeyel g#-1e2 vowurol.", "zeyel gruowadoyabal vowurol."],
      ],
      // A rank's exponent is a generation, not a power of ten; `e0` in a kin term is no plain rank; a comma on a rank
      // is a place within a place, not a step from the focus.
      differ: [
        ["zeyel g#3e2 vowurol.", "zeyel g#300 vowurol."],
        ["zalazun g#1e0 blazozon vowurol.", "zalazun grobal blazozon vowurol."], ["zuzohel g#2,3 vuzuvem.", "zuzohel g#2e3 vuzuvem."],
      ],
    },
    {
      id: "number.decimal",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "decimal point",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "decimal" }],
      status: "allowed",
      cite: [{ anchor: "digitless-exponents.md#exponents", quote: "`ye`: for a decimal point, say `ye` after the digit(s) left of the point; digits after `ye` are the fractional part." }, { anchor: "digitless-exponents.md#exponents", quote: "`ye` = decimal point, after the digits left of the point (`g+5.2` = `grazayedol`; `g+5.2e-4` = `grawuhuyazayedol`); a `_` code may hold the point too" }, { anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "Half of a unit also `bozerom g+0.5`." }, { anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "You can also give *half* of a unit as a decimal (`bozerom g+0.5`)." }],
      accept: [{ text: "bozerom g+0.5", teach: true }, "zogozelx g+1.5 vuzuvem.", "zogozelx grabayezal vuzuvem.", { text: "g+5.2", teach: true }, "zogozelx grawuhuyazayedol vuzuvem.", "zazozon darowel g_101.9 vebal."],
      reject: [],
    },
    {
      id: "number.exp.bareOom",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "bare OoM band e0 / e3",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.bareOom" }],
      status: "allowed",
      cite: [
        { anchor: "digitless-exponents.md#bare-oom", quote: "To say that, write a **bare order of magnitude** (OoM): exponent digits with no mantissa." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "In speech that is `wa` and the exponent digit with no `ya`: `grawagel`." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "bare order of magnitude (OoM) = exponent digits with no mantissa: a band of sizes, no count." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "spoken `wa` + exponent digits, no `ya` (`grawagel`)" },
        { anchor: "digitless-exponents.md#bare-oom", quote: "`g+e0` ones (1–9), `g+e1` tens, `g+e2` hundreds, `e4` / `e5` tens / hundreds of thousands, `g+e6` millions band only, `g-e3` negative thousands band (marker `ru`, `gruwagel`)." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "`zogozelx grawagel vuzuvem.` Same on `/z/`, `/d/`, `/b/` (`zazozon drawagel vayebel.`)." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "`-m`: `grawagem` = about in the thousands band." },
        { anchor: "generations.md#generation-counting", quote: "with no mantissa (`g#e0` = `growamol`, the current generation as a whole; bare `grol` = only *some rank*)" },
        { anchor: "generations.md#generation-counting", quote: "With no mantissa, the exponent is the only thing the number states: `growamol` is the current generation, and bare `grol` is only *some rank*." },
      ],
      accept: [
        { text: "zogozelx grawagel vuzuvem.", teach: true }, { text: "zazozon drawagel vayebel.", teach: true }, "zogozelx g+e3 vuzuvem.", "zogozelx g+e0 vuzuvem.",
        "zogozelx g+e6 vuzuvem.", "zogozelx g-e3 vuzuvem.", "zogozelx gruwagel vuzuvem.", "zogozelx grawagem vuzuvem.", "zrawagel vowurol.", "zazozon vezuyol brawagel.",
        // On a rank, a whole generation (generations.md#generation-counting); `e0` written out, as bare `grol` is only some rank.
        { text: "growamol", teach: true }, "zeyel growamol vowurol.", "xrowamol zalazun veruvol.",
        // A negative exponent, one generation up (say-people-places.md): `g#e-1` = `growubal`.
        "zeyel guvugel growubal blazozon",
      ],
      // `ya` with no mantissa after it: the word grammar gives no word.
      reject: ["zazozon grawageyal vayebel.", "zalazun growamoyal vowurol."],
      same: [["zogozelx g+e3 vuzuvem.", "zogozelx grawagel vuzuvem."], ["zeyel g#e2 vowurol.", "zeyel growadol vowurol."]],
      differ: [["zeyel growamol vowurol.", "zeyel grol vowurol."]],
    },
    // ---- the hand entries of unassigned-reserved.md § Numbers — free forms that a row now states ----
    {
      // D-52: only `wa` and `wu` open an exponent; the word grammar gives no word for `wo` or `we`.
      id: "number.reserved.wo",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // A spoken number whose exponent opens with `wo`.
      wordShape: {
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { name: "marker", set: "form.numberMarker", notJobs: ["label", "labelRank"] },
          { repeat: { name: "digits", choice: [{ set: "form.digit" }, { set: "form.numberWord", jobs: ["exponentEnd", "decimalPoint", "groupSeparator"] }] }, min: 0 },
          { name: "exponent", glyph: ["wo"] },
          { repeat: { name: "rest", rest: true } },
        ],
      },
      status: "closed",
      decision: "D-52",
      site: "digitless-exponents.md#exponents",
      advice: "Open an exponent with `wa` or `wu` (`grawagel`).",
      noWord: true,
      accept: ["zazozon grawagel vayebel."],
      reject: ["zazozon grawogel vayebel."],
    },
    {
      id: "number.reserved.we",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // A spoken number whose exponent opens with `we`.
      wordShape: {
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { name: "marker", set: "form.numberMarker", notJobs: ["label", "labelRank"] },
          { repeat: { name: "digits", choice: [{ set: "form.digit" }, { set: "form.numberWord", jobs: ["exponentEnd", "decimalPoint", "groupSeparator"] }] }, min: 0 },
          { name: "exponent", glyph: ["we"] },
          { repeat: { name: "rest", rest: true } },
        ],
      },
      status: "closed",
      decision: "D-52",
      site: "digitless-exponents.md#exponents",
      advice: "Open an exponent with `wa` or `wu` (`grawagel`).",
      noWord: true,
      accept: ["zazozon grawagel vayebel."],
      reject: ["zazozon grawegel vayebel."],
    },
    {
      // A count's run of groups with no exponent and no code: the first has at most three digits, each after it three
      // (enforceThousandsGroups, enforce-word.ts; free numbers and a numeric prefix's body). Group length has no field.
      id: "number.reserved.shortGroup",
      shape: "predicate",
      rejection: "thousandsGroup",
      slots: [{ family: ["number"], body: { markers: ["ra", "ru"], groups: true } }],
      predicate: "enforceThousandsGroups",
      status: "closed",
      decision: "D-91",
      advice: "For *1.5* write the decimal point, `g+1.5`; a thousands group has three digits (`g+5,860`).",
      message: "a count's groups with no exponent count in thousands, so the first has at most three digits and each one after it exactly three (`g+5,860`); for a decimal, write a point (`g+1.5`)",
      cite: [{ anchor: "digitless-exponents.md#group-separator", quote: "After the first group, each of these thousands groups has exactly three digits, so `g+1,5` has no reading: for *1.5*, write the decimal point, `g+1.5`." }, { anchor: "digitless-exponents.md#group-separator", quote: "so after the first group of such a run each group has three digits (`g+1,5` is rejected: *1.5* is `g+1.5`)" }, { anchor: "digitless-exponents.md#group-separator", quote: "The first group of such a run has at most three digits (`g+1,234,567`; one run `g+1234567` takes no comma)." }, { anchor: "digitless-exponents.md#group-separator", quote: "The first group has at most three digits, as in English: *1,234,567* is `g+1,234,567`, or `g+1234567` in one run with no comma." }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "Long values: one run of digits (`g+5860`) or split into groups of at most three mantissa digits, each group after the first with exactly three (`g+5,860`), one word, one marker" }, { anchor: "number-markers.md#body", quote: "A long value may be written as one run of digits (`g+5860`), or split into groups of at most three mantissa digits, where English writes its commas (`g+5,860`): each group after the first has exactly three." }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "A long value may be written as one run of digits (`g+5860`), or split into groups of at most three mantissa digits, where English writes its commas (`g+5,860`): each group after the first has exactly three." }],
      accept: ["zogozelx g+5,860 vuzuvem.", "zogozelx g+1.5 vuzuvem.", "zalazun d+1234567 vayebel."],
      reject: ["zogozelx g+1,5 vuzuvem.", "zogozelx g-1,5 vuzuvem.", "zalazun d+1234,567 vayebel."],
    },
  ],
  prose: {
    judged: ["digitless-exponents.md"],
    noise: [
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "You already use `gral` for *more than one*: it is the count marker `ra` with no digits after it", why: "describes a form already accepted (`gral`); no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "Any marker may drop every digit group the same way, leaving only the role letter, the marker, and the ending.", why: "a permission: number.digitless accepts it" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "The word still says what kind of number it is, but gives no value.", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "Look at the `ra` row again: with no digits it means *more than one*", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "In that place the number is a time offset with no amount claimed", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "On a word with no digits, with `-l`, `-m`, or `-n`, the amount, rank, or label is left unspecified.", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "A mass noun such as *tea* is not counted, so *more than one* makes no sense for it.", why: "a reading clash; no form is rejected" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "the number stands for an unnamed value the same way: *some amount*, with no claim that it is more than one.", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "A digitless `-r` never repeats a number.", why: "a reading claim: the digitless `-r` is the blank, read by the reader, not a parser rule" },
      { anchor: "digitless-exponents.md#how-many", quote: "To ask for a number, write a", why: "advice: how to ask for a number" },
      { anchor: "digitless-exponents.md#how-big", quote: "Other role letters take the same blank: the marker with no digits and `-r`.", why: "a permission; no form is ruled out" },
      { anchor: "digitless-exponents.md#how-big", quote: "Do not confuse that blank with `har`, which has no number marker.", why: "advice: tells two accepted words apart" },
      { anchor: "digitless-exponents.md#exponents", quote: "You never need a separate *times ten to the …* phrase: the size is part of the number word.", why: "advice: no form is ruled out" },
      { anchor: "digitless-exponents.md#exponents", quote: "A number with no exponent is always read at the ones place: `gragel` is 3.", why: "a reading claim: the place a number with no exponent counts; no form is ruled out" },
      { anchor: "digitless-exponents.md#bare-oom", quote: "For exponent K, the word then covers every amount from 10ᴷ up to, but not including, 10ᴷ⁺¹", why: "a reading claim: the band a bare OoM covers" },
      { anchor: "digitless-exponents.md#bare-oom", quote: "A bare OoM never gives a count.", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#group-separator", quote: "On a count, a group with no exponent that is not the last counts in thousands, as an English comma does.", why: "a reading claim: how the groups add up" },
      { anchor: "digitless-exponents.md#intermediate-english-to-ageben", quote: "(somewhere from 1000 to 9999, no exact count)", why: "*no* is in a gloss" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["digitless-exponents.md"],
    noise: [
      { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "*Many*, *few*, *enough*, *too much* = comparatives, not number words.", why: "a pointer: these English words are comparatives, taught on their own pages; no Ageben form is ruled out" },
      { anchor: "digitless-exponents.md#how-many", quote: "Cue: `-r` names this member; marker vowel = count, place, or code.", why: "a memory aid; it states no rule" },
      { anchor: "digitless-exponents.md#exponents", quote: "Default: engineering notation, exponents usually multiples of 3 (`27e6`).", why: "advice on style: the exponent a writer usually picks; every exponent is accepted" },
      { anchor: "digitless-exponents.md#exponents", quote: "Cues: `a` ≈ add, `u` ≈ undo.", why: "a memory aid; it states no rule" },
      { anchor: "digitless-exponents.md#group-separator", quote: "Cue: `e` of `the` = the vowel of order.", why: "a memory aid; it states no rule" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
