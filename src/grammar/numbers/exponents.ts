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
      ],
      accept: ["zogozelx g+5e3,860 vuzuvem.", "zogozelx grawabadoyadorel vuzuvem."],
      // `ya` with no mantissa after it: the word grammar gives no word.
      reject: ["zazozon grawageyal vayebel.", "zalazun growamoyal vowurol."],
    },
    {
      id: "number.decimal",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "decimal point",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "decimal" }],
      status: "allowed",
      cite: { anchor: "digitless-exponents.md#exponents", quote: "`ye`: for a decimal point, say `ye` after the digit(s) left of the point; digits after `ye` are the fractional part." },
      accept: ["zogozelx g+1.5 vuzuvem.", "zogozelx grabayezal vuzuvem."],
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
      ],
      accept: ["zogozelx grawagel vuzuvem.", "zazozon drawagel vayebel."],
      reject: [],
    },
    // ---- the hand entries of unassigned-reserved.md § Numbers — free forms that a row now states ----
    {
      // D-52: only `wa` and `wu` open an exponent; the word grammar gives no word for `wo` or `we`.
      id: "number.reserved.wo",
      shape: "word",
      slots: [{ body: {} }],
      // A spoken number whose exponent opens with `wo`.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "marker", spell: ["ra", "ru", "ro", "rua", "ruo", "rue"], min: 1, max: 1 },
          { name: "digits", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "ya", "ye", "the"], min: 0 },
          { name: "exponent", spell: ["wo"], min: 1, max: 1 },
          { name: "rest", rest: true, min: 1 },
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
      slots: [{ body: {} }],
      // A spoken number whose exponent opens with `we`.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "marker", spell: ["ra", "ru", "ro", "rua", "ruo", "rue"], min: 1, max: 1 },
          { name: "digits", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "ya", "ye", "the"], min: 0 },
          { name: "exponent", spell: ["we"], min: 1, max: 1 },
          { name: "rest", rest: true, min: 1 },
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
      // A count's run of groups with no exponent and no code: each after the first has three digits
      // (enforceThousandsGroups, enforce-word.ts; free numbers and a numeric prefix's body). Group length has no field.
      id: "number.reserved.shortGroup",
      shape: "predicate",
      rejection: "thousandsGroup",
      slots: [{ body: { markers: ["ra", "ru"], groups: true } }],
      predicate: "enforceThousandsGroups",
      status: "closed",
      decision: "D-91",
      advice: "For *1.5* write the decimal point, `g+1.5`; a thousands group has three digits (`g+5,860`).",
      message: "a count's groups with no exponent count in thousands, so each one after the first has three digits (`g+5,860`); for a decimal, write a point (`g+1.5`)",
      cite: { anchor: "digitless-exponents.md#group-separator", quote: "After the first group, each of these thousands groups has exactly three digits, so `g+1,5` has no reading: for *1.5*, write the decimal point, `g+1.5`." },
      accept: ["zogozelx g+5,860 vuzuvem.", "zogozelx g+1.5 vuzuvem."],
      reject: ["zogozelx g+1,5 vuzuvem.", "zogozelx g-1,5 vuzuvem."],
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
      { anchor: "digitless-exponents.md#bare-oom", quote: "For exponent K, the word then covers every amount from 10ᴷ up to, but not including, 10ᴷ⁺¹", why: "a reading claim: the band a bare OoM covers" },
      { anchor: "digitless-exponents.md#bare-oom", quote: "A bare OoM never gives a count.", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#exponent-the-conversation-sets", quote: "a size that applies to every number written without an exponent", why: "pragmatics: what an ambient magnitude covers; no form is ruled out" },
      { anchor: "digitless-exponents.md#exponent-the-conversation-sets", quote: "With no mantissa, `g+e0` is the bare", why: "a reading claim; no form is ruled out" },
      { anchor: "digitless-exponents.md#exponent-the-conversation-sets", quote: "Formal prose that never sets an ambient magnitude rarely needs `e0`: leave it out when ones are already clear.", why: "advice: a choice between two accepted forms" },
      { anchor: "digitless-exponents.md#group-separator", quote: "A code is broken into its fields, and a rank takes a comma only for a place within a place (below).", why: "a reading claim: a rank's comma reads as a place within a place (`g#2,3` is accepted)" },
      { anchor: "digitless-exponents.md#group-separator", quote: "On a count, a group with no exponent that is not the last counts in thousands, as an English comma does.", why: "a reading claim: how the groups add up" },
      { anchor: "digitless-exponents.md#intermediate-english-to-ageben", quote: "(somewhere from 1000 to 9999, no exact count)", why: "*no* is in a gloss" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
