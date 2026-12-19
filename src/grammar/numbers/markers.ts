// The rows of number-markers.md (the numbers family): number markers, codes and writing marks;
// what the engines do today (filled in P3 of grammar-tables-numbers).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/markers.ts",
  constructions: [
    // ---- the number features (`NUMBER_FEATURE_CONSTRUCTIONS`, numberFeatures in construction-trace.ts): trace marks,
    // no rejection, and the parser runs none of them. Letters in a code and the written mark (shorthand vs spoken) are
    // in no slot field (the run-state file's Fields); the slot names the parser set's member ----
    {
      id: "number.marker.scalarNeg",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "- negative",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.scalarNeg" }],
      status: "allowed",
      cite: [{
        anchor: "number-markers.md#marker-vowel-referential-identity",
        quote: "The fourth is `ru`, a negative amount: on an amount, the vowel also gives the sign of the whole number.",
      }, { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "`a` (`+`) positive scalar, a count or measure amount (`gragel`); `u` (`-`) negative scalar (`drugel` −3); `o` (`#`) ordinal, rank from the start (`grogel`); `e` (`_`) digit-string, a label read digit by digit (`g_3`, spoken `gregel`)." }, { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "on a scalar V is the sign, one sign for the whole word, multi-group words too" }],
      accept: ["zalazun drugel vayebel.", "zalazun d-3 vayebel.", { text: "zahelan drugel vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "number.code",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "code with letters",
      reader: "A `_` code may hold letters as well as digits, read as the letters themselves: `_b12` = B12, `_4b` = 4B, `_v16` = F-16 (Ageben `v`, `b`, `d`, `g`, `z` stand for English f, p, t, k, s). With `@` (`.named`) and only letters it is usually a title's initials (`@_nl` = the NL, short for a long two-root title).",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "code" }],
      status: "allowed",
      cite: [
        { anchor: "number-markers.md#letter-codes", quote: "A `_` code may hold letters too, so you can write and say names like these in Ageben." },
        { anchor: "number-markers.md#letter-codes", quote: "In a code, `e` is always the vowel letter, never an exponent." },
        {
          anchor: "number-markers.md#letter-codes",
          quote: "A code with a letter always shows its ending by a mark, and no mark is `-l`: `z_nl` is `-l`, `z@_nl` is `-n`, `z=_nl` is `-r`.",
        },
        { anchor: "phonotactics.md#number-word-exception", quote: "Code (marker `re`): may hold letters as well as digits" },
        { anchor: "letter-names.md#letter-names", quote: "there the pause before a vowel is required (`zre'ebal`)." },
        { anchor: "number-markers.md#letter-codes", quote: "a `_` code may hold letters: lowercase, in shorthand like the digits (`g_b12`; `zazozon debebul g_b12 vozedal.`)." },
        { anchor: "number-markers.md#letter-codes", quote: "Spoken: `re`, then one syllable per character." },
        { anchor: "number-markers.md#letter-codes", quote: "Digit = its digit syllable (`ba` … `mo`); consonant = its letter name (`bu` … `me`, `tho`, `wa`, `yu`), which has the opposite vowel to a digit (`bu` *b* / `ba` *1*); vowel = its own sound after a short break, spelled `'` (`zrevebu'al`, `zre'ebal`)." },
        { anchor: "number-markers.md#letter-codes", quote: "`grebubadol` = `g` + `re` + `bu` + `ba` + `do` + `l`." },
        { anchor: "number-markers.md#letter-codes", quote: "`th` is one letter (`z_thw`)." },
        { anchor: "number-markers.md#letter-codes", quote: "a final letter is a character, so the ending shows as a mark, and no mark = `-l` (`z_nl` = `-l`, `z@_nl` = `-n`, `z=_nl` = `-r`)" },
        { anchor: "initials.md#initials", quote: "as a letter code with `@` (`-n`, an official designation)" },
        { anchor: "initials.md#initials", quote: "`z=_nl` (`zrenular`) resumes" },
        { anchor: "initials.md#initials", quote: "One syllable per initial → same first consonant twice = a doubled letter (`zanaxanomun` → `z@_nn`, `zrenunun`)" },
        { anchor: "initials.md#initials", quote: "say each root's first consonant by its letter name" },
      ],
      accept: [
        "zrenulan vezuyol.",
        "z@_nl vezuyol. z=_nl vowurol.",
        "zrenunun vezuyol.",
        // A final letter is a character, and the ending is the mark's: none is `-l`.
        "zazozon debebul g_nl vozedal.",
        "zazozon debebul g@_nl vozedal.",
        "zazozon debebul g_12m vozedal.",
        { text: "zazozon debebul g_b12 vozedal.", teach: true },
        { text: "zazozon debebul grebubadol vozedal.", teach: true },
        // D-61: on `_` an `e` is the vowel letter, so what would be an exponent on an amount is a letter code.
        "zazozon debebul g_1e vozedal.",
        "zazozon debebul g_e vozedal.",
        "zazozon debebul g_5e3 vozedal.",
        "zazozon debebul g_0e vozedal.",
        "zazozon debebul g_0e0 vozedal.",
        { text: "zre'ebal", teach: true },
        { text: "zre'e'el", teach: true },
        { text: "zrethowal", teach: true },
        { text: "z@_nl vezuyol.", teach: true },
      ],
      // A vowel letter in a code needs `'` before it, so the word grammar refuses the bare vowel.
      reject: ["zreebal vowurol."],
    },
    {
      id: "number.writingMark.~",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "~ = -m in writing",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "writingMark.~" }],
      status: "allowed",
      cite: [
        { anchor: "number-markers.md#number-endings", quote: "Shorthand writing shows the ending as a mark right after the role letter (the same marks as on [spans](/spans))." },
        {
          anchor: "number-markers.md#writing-preferred-shorthand",
          quote: "Both writings name the same word, so the choice changes only how the page looks, never what you say aloud.",
        },
        { anchor: "number-markers.md#number-endings", quote: "Open `-m`: approximate / not literal, *about N* (`gragem`, `g~+3`); unsure whether a figure is exact → `-m` (`-l` claims the exact number, `-m` only that it is near)." },
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "shorthand = PoS + ending mark (`~` = `-m`, `@` = `-n`, `=` = `-r`; none = `-l`) + marker symbol (`+` = `ra`, `-` = `ru`, `#` = `ro`, `_` = `re`) + Arabic digits: `g+3` = `gragel`, `g+20` = `gradomol`, `g~+12` = `grabadom`." },
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "Both writings name the same word; speech is always spelled." },
      ],
      accept: ["zalazun d~+3 vayebel.", { text: "zahelan dodoralx g~+12 vayebel.", teach: true }, { text: "g~+3", teach: true }],
      reject: [],
      same: [["zalazun d~+3 vayebel.", "zalazun dragem vayebel."]],
    },
    {
      id: "number.writingMark.@",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "@ = -n in writing",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "writingMark.@" }],
      status: "allowed",
      cite: [{ anchor: "number-markers.md#number-endings", quote: "Shorthand writing shows the ending as a mark right after the role letter (the same marks as on [spans](/spans))." }, { anchor: "number-markers.md#number-endings", quote: "Designated `-n`: a title or official label (`grodon`, `g@#2`)." }, { anchor: "number-markers.md#number-endings", quote: "Speech keeps the ending letter; shorthand shows it as a mark right after the role letter, the same marks as on spans." }],
      accept: ["zazozon d@_7 vayebel.", "zalazun d@+3 vayebel.", { text: "g@#2", teach: true }],
      reject: [],
    },
    {
      id: "number.writingMark.=",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "= = -r in writing",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "writingMark.=" }],
      status: "allowed",
      cite: [
        { anchor: "number-markers.md#number-endings", quote: "A code resumes the same way, with the digit-string marker kept:" },
        {
          anchor: "number-markers.md#ending-marks-second-slot-after-pos",
          quote: "In the `=` row, a word with a digit is a resume (`g=+3` *that three again*), and a word with none is the digitless `-r` blank (`g=+` *some amount*).",
        },
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "`=` with a digit = resume (`g=+3`), with none = blank (`g=+`)" },
      ],
      accept: [{ text: "zazozon d_7 vayebel. zalazun d=_7 vayebel.", teach: true }, { text: "g=+", teach: true }],
      reject: [],
    },
    // A number `-r` with digits and no earlier number of the same marker and the same body (`numberBodyKey`, resolve.ts):
    // `enforceBindings` (src/parse/enforce-binding.ts) on resolve's binding, a number binding with no antecedent. A
    // taught rule, so ruled.
    {
      id: "numberResumeUnbound",
      shape: "predicate",
      anaphor: { kind: "number", side: "unbound" },
      status: "allowed",
      message: "a number -r needs an earlier number with the same marker and digits",
      cite: [
        { anchor: "number-markers.md#number-endings", quote: "resume of a number, code, or rank already stated (needs a digit)" },
        { anchor: "number-markers.md#number-endings", quote: "A number in `-r` with no earlier number to match is not a word." },
        { anchor: "number-markers.md#number-endings", quote: "Use the same marker and the same digits as the number you repeat" },
        { anchor: "number-markers.md#number-endings", quote: "With no digits, `-r` is not a resume." },
        { anchor: "number-markers.md#number-endings", quote: "Displaced `-r`: resume of a number, code, or rank already stated (`grager`, `g=+3`): needs at least one digit, and the same marker and the same digits as the number repeated (`zalazun dragel vayebel. zazozon drager vayebel.`; `zazozon d_7 vayebel. zalazun d=_7 vayebel.`; after `gragel`, `grager` points back and `grahur` does not); with no earlier number to match, a number in `-r` is not a word." },
        { anchor: "number-markers.md#number-endings", quote: "Digitless `-r` (`grar`) ≠ resume: like a standalone join `-r`, *some number* in a statement, *which number?* in a question (`zalazun drar vayebel.`)." },
        { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "Repeat a number already given → keep a digit (`drager`)." },
        { anchor: "special-values.md#special-values", quote: "`-r` resume (same marker + exponent polarity)" },
      ],
      noTeaching: {
        "digitless-exponents.md#a-number-with-no-digits": "The section names the resume only in passing (`drager`) and sends the reader to number-markers.md#number-endings, where its examples stand.",
      },
      accept: [
        { text: "zalazun dragel vayebel. zazozon drager vayebel.", teach: true },
        { text: "zazozon d_7 vayebel. zalazun d=_7 vayebel.", teach: true },
        "zalazun grar vayebel.",
        // The latest earlier number with the same digits, past a nearer one with others; a spoken resume of a written number.
        "zazozon d_7 vayebel. zahelan d_8 vayebel. zalazun d=_7 vayebel.",
        "zazozon d+12 vayebel. zalazun drabador vayebel.",
        // A special value resumes the one with its marker and exponent mark (special-values.md#special-values).
        { text: "yrawal. yrawar.", teach: true },
      ],
      reject: [
        "zalazun d=_7 vayebel.",
        "zalazun drager vayebel.",
        "zazozon dragel vayebel. zalazun d=_3 vayebel.",
        "zazozon d_7 vayebel. zalazun d=_8 vayebel.",
        "zalazun dragel vayebel. zazozon drahur vayebel.",
        "zogozelx gruwal vuzuvem. zogozelx grawar vuzuvem.",
        "zogozelx grawul vuzuvem. zogozelx grawar vuzuvem.",
      ],
    },
    // ---- word-grammar rules the page states: the word grammar gives no word (word.peggy) ----
    {
      id: "number.writingMarkOne",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // Shorthand with both `@` and `~` (either order) after the role letter, or first in a citation.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "marks", spell: ["@~", "~@"], min: 1, max: 1 },
          { name: "marker", spell: ["+", "-", "#", "_", "_-", "+-", "#-", "_#"], min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#ending-marks-second-slot-after-pos",
        quote: "A hedged named number (both `@` and `~`) is written with `@` only, as on spans.",
      }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "hedged named number → `@` only" }],
      noTeaching: {
        "number-markers.md#ending-marks-second-slot-after-pos": "It only forbids writing `@` and `~` together: a hedged named number is written as the plain `@` form, so no sentence shows the hedge apart from it.",
        "number-markers.md#writing-preferred-shorthand": "It only forbids writing `@` and `~` together: a hedged named number is written as the plain `@` form, so no sentence shows the hedge apart from it.",
      },
      accept: ["zalazun d@+3 vayebel."],
      reject: ["zalazun d@~+3 vayebel.", "zalazun d~@+3 vayebel."],
    },
    {
      id: "number.resumeMarkAlone",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // Shorthand with `=` and another mark (`~` or `@`), in either order.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          {
            choice: [
              { group: [{ name: "resume", spell: ["="], min: 1, max: 1 }, { name: "mark", spell: ["~", "@"], min: 1 }] },
              { group: [{ name: "mark", spell: ["~", "@"], min: 1 }, { name: "resume", spell: ["="], min: 1, max: 1 }] },
            ],
          },
          { name: "marker", spell: ["+", "-", "#", "_", "_-", "+-", "#-", "_#"], min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{ anchor: "number-markers.md#ending-marks-second-slot-after-pos", quote: "`=` is never combined with another mark." }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "`=` never with another mark" }],
      noTeaching: {
        "number-markers.md#ending-marks-second-slot-after-pos": "It only forbids `=` beside another mark; the lone `=` it allows is the written resume that number.writingMark.= shows.",
        "number-markers.md#writing-preferred-shorthand": "It only forbids `=` beside another mark; the lone `=` it allows is the written resume that number.writingMark.= shows.",
      },
      accept: ["zazozon d_7 vayebel. zalazun d=_7 vayebel."],
      reject: ["zazozon d_7 vayebel. zalazun d=~_7 vayebel.", "zazozon d_7 vayebel. zalazun d=@_7 vayebel.", "zazozon d_7 vayebel. zalazun d@=_7 vayebel."],
    },
    {
      id: "number.labelUnsigned",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // Shorthand: the label marker `_` with a sign `+` or `-` beside it, in either order.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
          { name: "signed label", spell: ["-_", "_+", "+_"], min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#marker-not-written-as-r-v", quote: "A `_` label never takes a sign ([Sign](#sign))." },
        { anchor: "number-markers.md#sign", quote: "Labels are unsigned." },
        { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "a label is unsigned" },
      ],
      noTeaching: {
        "number-markers.md#marker-not-written-as-r-v": "It only forbids a sign on a `_` label, which gives no word; an unsigned label is any `_` form the page shows, so no sentence of its own shows the rule.",
        "number-markers.md#sign": "It only forbids a sign on a `_` label, which gives no word; an unsigned label is any `_` form the page shows, so no sentence of its own shows the rule.",
      },
      accept: ["zazozon debebul g_3 vozedal.", { text: "zazozon dodoral g_3 vayebel.", teach: true }],
      reject: ["zazozon debebul g_+3 vozedal.", "zazozon debebul g-_3 vozedal."],
    },
    {
      id: "number.bareMarkerEnding",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // Shorthand with nothing after the marker symbol but an ending letter (`g+l`): a role letter or `=`, then the symbol.
      wordShape: {
        scope: "word",
        positions: [
          {
            choice: [
              { group: [{ choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] }, { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 }] },
              { name: "resume", spell: ["="], min: 1, max: 1 },
            ],
          },
          { name: "marker", spell: ["+", "-", "#", "_-", "+-", "#-", "_#"], min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r", "rl", "rm", "rn"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#body", quote: "A word with no digits stops at the marker symbol." },
        { anchor: "number-markers.md#body", quote: "It takes no ending letter after the symbol: the mark alone shows its ending, as in `g~+`." },
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "No digits → empty after the marker (`g+`, `d_`), with no ending letter: the mark alone shows the ending (`g~+`)." },
      ],
      accept: ["zalazun g+ vayebel.", "zalazun g~+ vayebel.", { text: "g~+", teach: true }],
      reject: ["zalazun g+l vayebel.", "zalazun g+m vayebel.", "zalazun g#r vayebel."],
    },
    {
      // D-92: a stack writes its base marker first and `-` second, so the label below zero is `_-`.
      id: "number.reserved.labelStackReversed",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["rue"] } }],
      // Shorthand: the stack `#_` for a label below zero (D-92): a stack writes its base marker first and `-` second, so
      // the label is `_-`, and `#_` would near-mirror the calendar ordinal `_#`.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
          { name: "marker", spell: ["#_"], min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "closed",
      decision: "D-92",
      advice: "The label below zero is written `_-` (`g_-1`).",
      noWord: true,
      cite: [{
        anchor: "stacked-markers.md#stacked-markers",
        quote: "A stack writes the symbols of its two vowels, and the vowels are spoken `u` first.",
      }, { anchor: "stacked-markers.md#stacked-markers", quote: "a stack writes the symbols of its two vowels, and the vowels are spoken `u` first." }],
      accept: ["zazozon debebul g_-1 vozedal."],
      reject: ["zazozon debebul g#_1 vozedal."],
    },
    // ---- the reservations of codes (`_`), in unassigned-reserved.md § Numbers — free forms ----
    {
      // D-60: `x` after a code is plural `-x` or a numeric prefix, never a character.
      id: "number.reserved.codeX",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // Shorthand: a `_` code with `x` among its characters, read as one more character.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
          { name: "marker", spell: ["_"], min: 1, max: 1 },
          {
            name: "code",
            spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", ".", "th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"],
            min: 1,
          },
          { name: "x", spell: ["x"], min: 1, max: 1 },
          {
            name: "code",
            spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", ".", "th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"],
            min: 1,
          },
        ],
      },
      status: "closed",
      decision: "D-60",
      advice: "Write the code without `x`; `x` after a code is plural `-x` or a numeric prefix.",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#letter-codes",
        quote: "`x` is never a character, so a code before `x` is always a numeric prefix or plural `-x` (`z_b0x` covers B0 to B9, as in [plural labels](/digit-strings#plural-labels)).",
      }, { anchor: "number-markers.md#letter-codes", quote: "`x` is never a character → a code before `x` = numeric prefix or plural `-x` (`z_b0x` = B0 to B9)" }],
      accept: [{ text: "zazozon debebul g_b12 vozedal.", teach: true }],
      reject: ["zazozon debebul g_1xzy vozedal."],
    },
    {
      id: "number.codeComma",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // A `_` code with a comma, spoken `the`, between a letter and a digit, in either order.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          {
            choice: [
              {
                group: [
                  { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
                  { name: "marker", spell: ["_"], min: 1, max: 1 },
                  { name: "code", spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", ".", "th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"], min: 0 },
                  {
                    choice: [
                      { group: [{ name: "letter", spell: ["th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"], min: 1, max: 1 }, { name: "comma", spell: [","], min: 1, max: 1 }, { name: "digit", spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], min: 1, max: 1 }] },
                      { group: [{ name: "digit", spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], min: 1, max: 1 }, { name: "comma", spell: [","], min: 1, max: 1 }, { name: "letter", spell: ["th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"], min: 1, max: 1 }] },
                    ],
                  },
                  { name: "rest", rest: true, min: 0 },
                ],
              },
              {
                group: [
                  { name: "marker", spell: ["re"], min: 1, max: 1 },
                  { name: "character", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "the", "ye", "bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "wa", "yu", "'u", "'a", "'o", "'e"], min: 0 },
                  {
                    choice: [
                      { group: [{ name: "letter", spell: ["bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "wa", "yu", "'u", "'a", "'o", "'e"], min: 1, max: 1 }, { name: "comma", spell: ["the"], min: 1, max: 1 }, { name: "digit", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo"], min: 1, max: 1 }] },
                      { group: [{ name: "digit", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo"], min: 1, max: 1 }, { name: "comma", spell: ["the"], min: 1, max: 1 }, { name: "letter", spell: ["bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "wa", "yu", "'u", "'a", "'o", "'e"], min: 1, max: 1 }] },
                    ],
                  },
                  { name: "character", spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "the", "ye", "bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "wa", "yu", "'u", "'a", "'o", "'e"], min: 0 },
                  { name: "ending", spell: ["l", "m", "n", "r", "rl", "rm", "rn"], min: 1, max: 1 },
                  { name: "plural", spell: ["x"], min: 0, max: 1 },
                ],
              },
            ],
          },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#letter-codes",
        quote: "No comma between a letter and a digit, in either order: the switch is audible, so *B12* is `z_b12`.",
      }, { anchor: "number-markers.md#letter-codes", quote: "no comma between a letter and a digit, in either order (`z_b12`)" }],
      accept: [{ text: "zazozon debebul g_b12 vozedal.", teach: true }, "zazozon debebul g_b1,2 vozedal.", "zazozon debebul g_2,1 vozedal."],
      reject: ["zazozon debebul g_b,12 vozedal.", "zazozon debebul g_1,b vozedal.", "zazozon debebul grebuthebadol vozedal."],
    },
    {
      // D-61, the spellings the word grammar gives no word for. `_e`, `_1e`, `_5e3` and `_0e` are letter codes (`e` is
      // the vowel letter), accept witnesses of number.code.
      id: "number.reserved.codeExponent",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // Shorthand: a `_` code, then a signed exponent (`e-`) or a percent (`%`, `%*`).
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
          { name: "marker", spell: ["_"], min: 1, max: 1 },
          {
            name: "code",
            spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", ".", "th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o", "e"],
            min: 0,
          },
          { name: "exponent or percent", spell: ["e-", "%", "%*"], min: 1, max: 1 },
          { name: "rest", rest: true, min: 0 },
        ],
      },
      status: "closed",
      decision: "D-61",
      advice: "A code takes no exponent and no percent: write the amount with `+` (`g+5%`).",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#letter-codes", quote: "In a code, `e` is always the vowel letter, never an exponent." },
        { anchor: "digit-strings.md#digit-strings", quote: "A code takes no exponent (power of ten) and no percent." },
        { anchor: "digit-strings.md#digit-strings", quote: "No exponent, no percent." },
        { anchor: "number-markers.md#letter-codes", quote: "in a code `e` = the vowel letter, never an exponent (`z_1e` = *1E*, `z_5e3` = *5E3*)" },
      ],
      accept: ["zazozon debebul g+5% vozedal.", "zazozon debebul g_1e vozedal."],
      reject: ["zazozon debebul g_e- vozedal.", "zazozon debebul g_5% vozedal.", "zazozon debebul g_5%* vozedal."],
    },
    {
      // D-62: only `_` takes letters.
      id: "number.reserved.letterMarker",
      shape: "word",
      slots: [{ family: ["number"], body: {} }],
      // A marker other than `_` (`re`), then a letter: in shorthand a letter among the digits, spoken a letter name. A
      // bare marker and an ending letter (`g+l`) is number.bareMarkerEnding's, so `r`, `l`, `n`, `m` right after the
      // marker count only with a character after them.
      // `wa` and `yu` are left out of the letter names: they are also an exponent and percentage points.
      wordShape: {
        scope: "word",
        positions: [
          { optional: { choice: [{ name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 }, { name: "PoS", spell: ["bl"], min: 1, max: 1 }] } },
          {
            choice: [
              {
                group: [
                  { name: "mark", spell: ["~", "@", "="], min: 0, max: 1 },
                  { name: "marker", spell: ["+", "-", "#", "_-", "+-", "#-", "_#"], min: 1, max: 1 },
                  {
                    choice: [
                      {
                        group: [
                          { name: "digits", spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "."], min: 1 },
                          { name: "letter", spell: ["th", "b", "d", "g", "h", "z", "v", "r", "l", "n", "m", "w", "y", "u", "a", "o"], min: 1, max: 1 },
                        ],
                      },
                      { name: "letter", spell: ["th", "b", "d", "g", "h", "z", "v", "w", "y", "u", "a", "o"], min: 1, max: 1 },
                      {
                        group: [
                          { name: "letter", spell: ["r", "l", "n", "m"], min: 1, max: 1 },
                          { name: "character", spell: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ",", ".", "th", "b", "d", "g", "h", "z", "v", "w", "y", "u", "a", "o", "e"], min: 1, max: 1 },
                        ],
                      },
                    ],
                  },
                  { name: "rest", rest: true, min: 0 },
                ],
              },
              {
                group: [
                  { name: "marker", spell: ["ra", "ru", "ro", "roe", "rue", "ruo", "rua"], min: 1, max: 1 },
                  {
                    name: "character",
                    spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "the", "ye", "bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "'u", "'a", "'o", "'e"],
                    min: 0,
                  },
                  { name: "letter", spell: ["bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "'u", "'a", "'o", "'e"], min: 1, max: 1 },
                  {
                    name: "character",
                    spell: ["ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na", "mo", "the", "ye", "bu", "de", "go", "ha", "zu", "ve", "ro", "la", "nu", "me", "tho", "'u", "'a", "'o", "'e"],
                    min: 0,
                  },
                  { name: "ending", spell: ["l", "m", "n", "r", "rl", "rm", "rn"], min: 1, max: 1 },
                  { name: "plural", spell: ["x"], min: 0, max: 1 },
                ],
              },
            ],
          },
        ],
      },
      status: "closed",
      decision: "D-62",
      advice: "Only `_` takes letters: write the code with `_` (`g_b12`).",
      noWord: true,
      cite: [{ anchor: "number-markers.md#letter-codes", quote: "Only the `_` marker takes letters: a count, a rank, a sign, or a date has none." }, { anchor: "number-markers.md#letter-codes", quote: "only `_` takes letters (no count, rank, sign, or date)" }],
      accept: [{ text: "zazozon debebul g_b12 vozedal.", teach: true }],
      reject: [
        "zazozon debebul g+b12 vozedal.",
        "zazozon debebul g-b12 vozedal.",
        "zazozon debebul g#b vozedal.",
        "zazozon debebul g#-b vozedal.",
        "zazozon debebul g_-b vozedal.",
        "zazozon debebul g+-b vozedal.",
        "zazozon debebul g_#b vozedal.",
        "zazozon debebul grabubadol vozedal.",
        "zazozon debebul grobul vozedal.",
      ],
    },
  ],
  prose: {
    judged: ["number-markers.md"],
    noise: [
      { anchor: "number-markers.md#word-shape", quote: "Every **free number** has those same four slots.", why: "a lead-in to the list of the word's parts" },
      {
        anchor: "number-markers.md#word-shape",
        quote: "The cluster of role letter plus `r` is a [number-only letter-cluster exception](phonotactics.md#phonotactics).",
        why: "a phonotactics fact, pointed to on its own page",
      },
      {
        anchor: "number-markers.md#word-shape",
        quote: "With no groups, the word is digitless: it says what kind of number it is, but not its value, like `gral` *more than one*.",
        why: "defines *digitless*; no form is ruled out (number.digitless, numbers/core.ts, accepts it)",
      },
      { anchor: "number-markers.md#word-shape", quote: "Speech always uses the fully spelled form.", why: "usage: how speech and shorthand differ, not a rule a word can break" },
      { anchor: "number-markers.md#parts-of-speech-on-numbers", quote: "To move it, change only the first letter.", why: "an instruction; the number.pos.* rows state the roles" },
      { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Each marker also works with no digits.", why: "a permission: number.digitless accepts it" },
      {
        anchor: "number-markers.md#number-endings",
        quote: "When you are not sure a figure is exact, use `-m`: `-l` claims the exact number, and `-m` claims only that it is near.",
        why: "usage advice: a choice between two accepted endings",
      },
      {
        anchor: "number-markers.md#marker-not-written-as-r-v",
        quote: "A [citation](/word-endings#citation-forms), the word written with no first letter, has no role letter in shorthand either, and takes any ending:",
        why: "describes citation forms, which word-endings.md owns; no form is ruled out",
      },
      {
        anchor: "number-markers.md#starter-examples",
        quote: "The first five rows have no ending mark, so each ends in `-l` when you say it: `g+3` is `gragel`.",
        why: "explains the table",
      },
      {
        anchor: "number-markers.md#letter-codes",
        quote: "A letter name never sounds like a digit, because it takes the [opposite vowel](/phonology#opposite-vowels): `bu` is *b*, `ba` is *1*.",
        why: "a fact of the letter names' design, not a rule a word can break",
      },
      {
        anchor: "number-markers.md#letter-codes",
        quote: "A code with a letter that has no Ageben sound (*c*, *i*, *j*, *q*, *x*) stays a [span](/spans#loans):",
        why: "advice: write a span; the letters a code can hold are the word grammar's alphabet",
      },
    ],
    pending: [
      {
        anchor: "number-markers.md#word-shape",
        quote: "The marker always comes straight after the role letter, so in `grorel` *the seventh* the marker is `ro`, and the `re` after it is the digit 7.",
        why: "the word grammar's order of a word's parts (no rejection id); no slot field states the order",
      },
      {
        anchor: "number-markers.md#word-shape",
        quote: "A group always has at least one of those two pieces.",
        why: "the word grammar's shape of a digit group (no rejection id); no slot field states it",
      },
      {
        anchor: "number-markers.md#word-shape",
        quote: "Digits sit next to each other with no `x` between them.",
        why: "the word grammar gives no word for `x` between digits (no rejection id); no slot field states it",
      },
      {
        anchor: "number-markers.md#marker-not-written-as-r-v",
        quote: "Put the marker symbol right after the ending mark (or right after the role letter when there is no mark), before the digits (or last, when there are no digits):",
        why: "the word grammar's shorthand order (no rejection id); no slot field states it",
      },
    ],
  },
  summaries: {
    judged: ["number-markers.md"],
    noise: [
      { anchor: "number-markers.md#word-shape", quote: "Speech = always spelled; writing has a shorthand for an amount or rank with two or more digits (`g+12`) and for a code (`d_7`); an amount or rank with one digit or none stays spelled (`gragel`, `gral`).", why: "advice on style: which writing a page shows; both writings are one word, and the parser reads either" },
      { anchor: "number-markers.md#word-shape", quote: "A group of people or things → `-x` on an ordinary noun.", why: "a pointer to plural `-x` on nouns, which plurality.md teaches" },
      { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "marker vowel V = the kind of number.", why: "a heading for the next sentence, which states each vowel's kind on its marker rows" },
      { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Contrast: `dodoralx gragel` three trophies / `dodoral grogel` the third trophy / `dodoral g_3` trophy 3.", why: "an example triple glossing a count, a rank and a label; the sentence before states the markers" },
      { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Cues: `a` ≈ add, `u` ≈ undo, `o` ≈ rank, `e` ≈ choice (one string).", why: "a memory aid; it states no rule" },
      { anchor: "number-markers.md#letter-codes", quote: "A foreign code keeps each letter that has an Ageben letter; English *p*, *t*, *k*, *s*, *f* → `b`, `d`, `g`, `z`, `v` (*F-16* = `z_v16`, *P2* = `z_b2`); a code with a letter that has no Ageben sound (*c*, *i*, *j*, *q*, *x*) stays a span (*FBI*).", why: "translation advice: which Ageben letter stands for an English one, and a span for the rest; the letters a code can hold are the word grammar's alphabet" },
    ],
    pending: [
      { anchor: "number-markers.md#word-shape", quote: "Marker = `r` + one vowel, straight after the role letter (`grorel` *the seventh*: marker `ro`, digit `re`); role letter + `r` is a number-only cluster.", why: "the word grammar's order of a word's parts (no rejection id); no slot field states the order" },
      { anchor: "number-markers.md#word-shape", quote: "Group = optional exponent + optional mantissa digits, at least one of the two; no `x` between digits; each group after the first opens with `the` (`hrebazathegemol`); one sign for the whole word.", why: "the word grammar's shape of a digit group and its refusal of `x` between digits (no rejection id); no slot field states either" },
      { anchor: "number-markers.md#writing-preferred-shorthand", quote: "Marker symbol right after the mark (or the role letter), before the digits, or last when there are none (`g=+`, `d=_`); a `_` label takes no sign.", why: "the word grammar's shorthand order (no rejection id); no slot field states it (the unsigned label is number.labelUnsigned's)" },
    ],
  },
} satisfies GrammarFile;
