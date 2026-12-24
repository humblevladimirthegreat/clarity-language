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
        { anchor: "digitless-exponents.md#group-separator", quote: "A group with an exponent is added as written, as `5e3` is above." },
        { anchor: "digitless-exponents.md#bare-oom", quote: "For an exact count inside a band, write a mantissa:" },
      ],
      agentText: [
        { anchor: "digitless-exponents.md#exponents", says: "exponent = a power of ten inside the digit group, before the mantissa (the ordinary digits): one word for a large or tiny amount, no separate *times ten to the …* phrase.", name: "exponent-power-of" },
        { anchor: "digitless-exponents.md#exponents", says: "Speech: `wa`{data-form=form.numberWord.exponentUp} (positive) / `wu`{data-form=form.numberWord.exponentDown} (negative) + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} if mantissa digits follow, then the mantissa; writing: mantissa, then `e`{data-form=form.writtenExponent.exponentUp} for `wa`{data-form=form.numberWord.exponentUp} / `e-`{data-form=form.writtenExponent.exponentDown} for `wu`{data-form=form.numberWord.exponentDown}: `g+27e12` = `grawabadoyadorel`, `g+5e-6` = `grawuvoyazal`.", name: "speech-positive-negative" },
        { anchor: "digitless-exponents.md#exponents", says: "Exponent only → no `ya`{data-form=form.numberWord.exponentEnd} (*e9* = `wa`{data-form=form.numberWord.exponentUp} + `na`{data-form=form.digit.nine}).", name: "exponent-only-no" },
        { anchor: "digitless-exponents.md#exponents", says: "No exponent = always read at the ones place (`gragel` = 3); `Ne0` = the same number with the ones place written out (`g+3e0` = 3).", name: "no-exponent-always" },
        { anchor: "digitless-exponents.md#bare-oom", says: "Exact count inside a band → mantissa (`g+4e3` = 4000), not bare OoM." },
        { anchor: "digitless-exponents.md#group-separator", says: "A group with an exponent adds as written: `g+5e3,860` = 5860.", name: "group-with-exponent" },
        { anchor: "digitless-exponents.md#group-separator", says: "`g+5e3,860` = `grawageyazatheluvomol` (5860).", name: "forms" },
        { anchor: "generations.md#generation-counting", says: "an exponent with digits on a rank number (`#` / `ro`{data-form=form.numberMarker.rank} from the start, `#-` / `ruo`{data-form=form.numberMarker.rankFromEnd} from the end) = a generation, not a power of ten (`g+3e2` = 300; `g#3e2` = 3rd of generation +2): how many generations from the person, version, or outline point in focus.", name: "exponent-with-digits" },
        { anchor: "generations.md#generation-counting", says: "Spoken like any exponent: `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} + mantissa (`g#3e2` = `growadoyagel`, `g#3e-2` = `growudoyagel`, `g#-1e2` = `gruowadoyabal`); no mantissa → no `ya`{data-form=form.numberWord.exponentEnd} (`growadol`, `growubal`).", name: "spoken-like-any" },
        { anchor: "generations.md#generation-counting", says: "Exponent omitted = the focus's own generation (`grogel` 3rd peer, `gruogel` 3rd from the end); `e0` names the current generation outright, usually redundant (`g#3e0`), needed in two uses: with no mantissa (`g#e0` = `growamol`, the current generation as a whole; bare `grol` = only *some rank*) and in a kin term, where the exponent names the relation (`e-1` a parent, `e0` a sibling, `e1` a child: `g#1e0 blazozon` = the eldest in Azozon's generation; plain `grobal blazozon` is not).", name: "exponent-omitted-focus" },
        { anchor: "generations.md#generation-counting", says: "`zeyel g#3e2 vowurol.` / `zeyel g#3e-2 vowurol.` `/x/`: levels of an outline (`x#3e2` 3rd sub-sub-point under the current point; `xrowamol` the point or points on the current level, the current point among them).", name: "levels-of-outline" },
        { anchor: "generations.md#generation-counting", says: "`/h/`, `/v/`, `/y/` the same when the series comes in levels; plain count of occasions → `h#N`.", name: "same-when-series" },
        { anchor: "generations.md#generation-counting", says: "Comma vs exponent on a rank: a comma = an absolute address, a place within a place (`g#2,3` seat 2 in row 3; digitless-exponents.md#nested-rank); an exponent = steps from the point in focus.", name: "comma-vs-exponent" },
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
      reader: { says: [
        { anchor: "generations.md#generation-counting", says: "`eK` = K steps deeper (descendants, nested deeper); `e-K` = K steps up (ancestors, enclosing layer).", name: "k-steps-deeper" },
        { anchor: "generations.md#generation-counting", says: "Mantissa = which member of that generation's cohort, counted from the start or the end among that cohort only; no mantissa = the cohort as a whole (before a digitless exponent the mantissa picks the kind of value instead: special-values.md#infinity-zero-and-hyperbole).", name: "mantissa-which-member" },
        { anchor: "generations.md#kin-generations", says: "generation numbers name close kin only, never a side branch (aunts, cousins, nieces): a cohort holds only the members attached at the same point of the family tree.", name: "generation-numbers-name" },
        { anchor: "generations.md#kin-generations", says: "`growubal` (`e-1`) the layer directly above the focus = parents, not aunts / uncles; `growamol` (`e0`) the others under the same parent = siblings, not cousins; as a relative of someone it never names that person; `growabal` (`e1`) / `growadol` (`e2`) the focus's own children / grandchildren, not nieces / nephews.", name: "layer-directly-above" },
        { anchor: "generations.md#kin-generations", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject → each member is a sibling of the others: `zazozon zalazun zal growamol.` Mantissa = birth order over everyone in that generation, the focus counted too: `g#1e0` the eldest of that generation (`zalazun g#1e0 blazozon vowurol.` = Alazun, the eldest in Azozon's generation), `g#-1e0` the youngest, `g#2e1` second child; Azozon the firstborn → Azozon's siblings start at `g#2e0`.", name: "no-word-after" },
        { anchor: "generations.md#kin-generations", says: "Cue: the number says how far up or down the tree; `/b/` says from whom.", name: "cue-number-says" },
      ] },
      choose: [
        { anchor: "digitless-exponents.md#exponents", name: "default-engineering-notation", picks: [{ form: "engineering notation, usually a multiple of 3 (`27e6`)", when: "an exponent, by default" }] },
        { anchor: "generations.md#kin-generations", name: "side-branch-steps", picks: [{ form: "steps through close kin, from the person to a close relative, then on from that relative to the one meant: aunt or uncle = two steps, a sibling of a parent (`zalazun growamol bleyel g#1e-1 blazozon vowurol.`)", when: "a side branch" }, { form: "not these forms, since they are not generations", when: "friends, bosses and other non-kin relations" }] },
      ],
    },
    {
      id: "number.decimal",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "decimal point",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "decimal" }],
      status: "allowed",
      cite: [{ anchor: "digitless-exponents.md#exponents", quote: "`ye`: for a decimal point, say `ye` after the digit(s) left of the point; digits after `ye` are the fractional part." }, { anchor: "measures-and-percent.md#percent-and-percentage-points", quote: "You can also give *half* of a unit as a decimal (`bozerom g+0.5`)." }],
      agentText: [
        { anchor: "digitless-exponents.md#exponents", says: "`ye`{data-form=form.numberWord.decimalPoint} = decimal point, after the digits left of the point (`g+5.2` = `grazayedol`; `g+5.2e-4` = `grawuhuyazayedol`); a `_` code may hold the point too (`zazozon darowel g_101.9vm vebal.` the station on 101.9 FM; a version stays separate fields)." },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Half of a unit also `bozerom g+0.5`." },
      ],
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
        { anchor: "generations.md#generation-counting", quote: "With no mantissa, the exponent is the only thing the number states: `growamol` is the current generation, and bare `grol` is only *some rank*." },
      ],
      agentText: [
        { anchor: "digitless-exponents.md#bare-oom", says: "bare order of magnitude (OoM) = exponent digits with no mantissa: a band of sizes, no count.", name: "bare-order-of" },
        { anchor: "digitless-exponents.md#bare-oom", says: "Exponent K covers 10ᴷ up to, not including, 10ᴷ⁺¹: `g+e3` = 1000–9999 (*thousands*), not every larger amount; spoken `wa`{data-form=form.numberWord.exponentUp} + exponent digits, no `ya`{data-form=form.numberWord.exponentEnd} (`grawagel`).", name: "exponent-k-covers" },
        { anchor: "digitless-exponents.md#bare-oom", says: "`g+e0` ones (1–9), `g+e1` tens, `g+e2` hundreds, `e4` / `e5` tens / hundreds of thousands, `g+e6` millions band only, `g-e3` negative thousands band (marker `ru`{data-form=form.numberMarker.minus}, `gruwagel`).", name: "ones-tens-hundreds" },
        { anchor: "digitless-exponents.md#bare-oom", says: "`zogozelx grawagel vuzuvem.` Same on `/z/`, `/d/`, `/b/` (`zazozon drawagel vayebel.`).", name: "same-on" },
        { anchor: "digitless-exponents.md#bare-oom", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `grawagem` = about in the thousands band.", name: "about-in-thousands" },
        { anchor: "generations.md#generation-counting", saidBy: "number.exponent#exponent-omitted-focus" },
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
      cite: [{ anchor: "digitless-exponents.md#group-separator", quote: "After the first group, each of these thousands groups has exactly three digits, so `g+1,5` has no reading: for *1.5*, write the decimal point, `g+1.5`." }, { anchor: "digitless-exponents.md#group-separator", quote: "The first group has at most three digits, as in English: *1,234,567* is `g+1,234,567`, or `g+1234567` in one run with no comma." }, { anchor: "number-markers.md#body", quote: "A long value may be written as one run of digits (`g+5860`), or split into groups of at most three mantissa digits, where English writes its commas (`g+5,860`): each group after the first has exactly three." }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "A long value may be written as one run of digits (`g+5860`), or split into groups of at most three mantissa digits, where English writes its commas (`g+5,860`): each group after the first has exactly three." }],
      agentText: [
        { anchor: "digitless-exponents.md#group-separator", says: "A count's group with no exponent that is not the last counts in thousands: `g+5,860` = 5860, `g+12,345,678` = 12,345,678; so after the first group of such a run each group has three digits (`g+1,5` is rejected: *1.5* is `g+1.5`).", name: "count-s-group" },
        { anchor: "digitless-exponents.md#group-separator", says: "The first group of such a run has at most three digits (`g+1,234,567`; one run `g+1234567` takes no comma).", name: "first-group-of" },
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "Long values: one run of digits (`g+5860`) or split into groups of at most three mantissa digits, each group after the first with exactly three (`g+5,860`), one word, one marker; speech stresses the last digit of each group." },
      ],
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
    texts: [
      { anchor: "digitless-exponents.md#how-many", says: "Cue: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} names this member; marker vowel = count, place, or code.", kind: "noise", about: "reading", why: "a memory aid; it states no rule", home: "reader number.digitless (src/grammar/numbers/core.ts)" },
      { anchor: "digitless-exponents.md#exponents", says: "Default: engineering notation, exponents usually multiples of 3 (`27e6`).", name: "default-engineering-notation", kind: "noise", about: "advice", why: "advice on style: the exponent a writer usually picks; every exponent is accepted", home: "choose number.exponent#default-engineering-notation" },
      { anchor: "digitless-exponents.md#exponents", says: "Cues: `a`{data-form=form.vowelSeries.open} ≈ add, `u`{data-form=form.vowelSeries.close} ≈ undo.", name: "cues-add-undo", kind: "noise", about: "cue", why: "a memory aid; it states no rule", home: "cue form.vowelSeries.open+form.vowelSeries.close" },
      { anchor: "digitless-exponents.md#group-separator", says: "Cue: `e`{data-form=form.vowelSeries.front} of `the`{data-form=form.numberWord.groupSeparator} = the vowel of order.", kind: "noise", about: "cue", why: "a memory aid; it states no rule", home: "cue form.numberWord.groupSeparator" },
    ],
    order: [
      { anchor: "digitless-exponents.md#a-number-with-no-digits", order: ["number.digitless#digitless-number-role (src/grammar/numbers/core.ts)", "number.digitless#unspecified-positive-amount (src/grammar/numbers/core.ts)", "number.digitless#endings-leave-amount (src/grammar/numbers/core.ts)", "number.digitless#soft-count-few (src/grammar/numbers/core.ts)", "number.digitless#mass-noun-some (src/grammar/numbers/core.ts)", "number.digitless#on-noun-group (src/grammar/numbers/core.ts)", "word.family.number#near-miss (src/grammar/numbers/core.ts)", "hostedJob (src/grammar/knowing/core.ts)", "numberResumeUnbound (src/grammar/numbers/markers.ts)"] },
      { anchor: "digitless-exponents.md#how-many", order: ["number.digitless#ask-for-number (src/grammar/numbers/core.ts)", "number.digitless#marker-kind-of (src/grammar/numbers/core.ts)", "link.answer (src/grammar/questions/core.ts)", "number.digitless#outside-question-same (src/grammar/numbers/core.ts)", "noise"] },
      { anchor: "digitless-exponents.md#how-big", order: ["wNoHost (src/grammar/clause/modifiers.ts)", "restrictor.sometimes (src/grammar/restrictors/core.ts)"] },
      { anchor: "digitless-exponents.md#exponents", order: ["number.exponent#exponent-power-of", "number.exponent#speech-positive-negative", "number.exponent#exponent-only-no", "number.decimal", "number.percent (src/grammar/numbers/measures.ts)", "number.exponent#no-exponent-always", "noise#default-engineering-notation", "noise#cues-add-undo"] },
      { anchor: "digitless-exponents.md#bare-oom", order: ["number.exp.bareOom#bare-order-of", "number.exp.bareOom#exponent-k-covers", "number.exp.bareOom#ones-tens-hundreds", "number.exp.bareOom#same-on", "number.exp.bareOom#about-in-thousands", "number.exponent"] },
      { anchor: "digitless-exponents.md#group-separator", order: ["number.groups#comma-splits-by (src/grammar/numbers/core.ts)", "number.reserved.shortGroup#count-s-group", "number.reserved.shortGroup#first-group-of", "number.exponent#group-with-exponent", "number.groups#number-with-more (src/grammar/numbers/core.ts)", "number.exponent#forms", "number.groups#separator-exactly-where (src/grammar/numbers/core.ts)", "number.groups#sign-said-once (src/grammar/numbers/core.ts)", "noise", "number.groups#nested-rank-on (src/grammar/numbers/core.ts)"] },
    ],
  },
} satisfies GrammarFile;
