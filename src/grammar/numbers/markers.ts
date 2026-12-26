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
      }, { anchor: "measures-and-percent.md#fractions", quote: "`g-N` right after a noun divides, unless the noun is a [measure](#measure-phrases) unit, which can take a negative amount: `bozerom grudol` is *minus 2 meters*.", exceptionTo: "measures-and-percent.md#fractions" }, { anchor: "special-values.md#value-exceptions", quote: "`bozerom grudol` | *minus 2 meters* | `g-N` right after a noun divides, unless the noun is a unit, which can take a negative amount | [Fractions](/measures-and-percent#fractions)" }],
      agentText: [
        { anchor: "number-markers.md#marker-vowel-referential-identity", says: "`a`{data-form=form.vowelSeries.open} (`+`) positive scalar, a count or measure amount (`gragel`); `u`{data-form=form.vowelSeries.close} (`-`) negative scalar (`drugel` −3); `o`{data-form=form.vowelSeries.back} (`#`) ordinal, rank from the start (`grogel`); `e`{data-form=form.vowelSeries.front} (`_`) digit-string, a label read digit by digit (`g_3`, spoken `gregel`).", name: "positive-scalar-count" },
        { anchor: "number-markers.md#marker-vowel-referential-identity", says: "Sign: on a scalar V is the sign, one sign for the whole word, multi-group words too; ordinal `o`{data-form=form.vowelSeries.back} = direction from the start; a label is unsigned.", name: "sign-on-scalar" },
        { anchor: "measures-and-percent.md#percent-and-percentage-points", says: "Exception: on a unit `g-N` is a negative amount, not a fraction (`bozerom grudol` = minus 2 meters)." },
      ],
      noTeaching: {
        "measures-and-percent.md#fractions": "names `bozerom grudol` only to set it apart from a fraction, in no sentence",
        "special-values.md#value-exceptions": "a table row that names `bozerom grudol` alone",
      },
      accept: ["zalazun drugel vayebel.", "zalazun d-3 vayebel.", { text: "zahelan drugel vayebel.", teach: true }, "zazozon bozerom grudol vowurol."],
      reject: [],
      reader: { says: [
        { anchor: "number-markers.md#marker-vowel-referential-identity", says: "Contrast: `dodoralx gragel` three trophies / `dodoral grogel` the third trophy / `dodoral g_3` trophy 3.", name: "contrast-three-trophies" },
      ] },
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
        { anchor: "initials.md#initials", quote: "The whole rule is *say each root's first consonant by its letter name*, so you can make the initials while you talk, in the middle of a sentence." },
        { anchor: "phonotactics.md#number-word-exception", quote: "A code (marker `re`) may hold letters as well as digits, and you spell it aloud one letter name at a time." },
        { anchor: "letter-names.md#letter-names", quote: "There the pause before a vowel is required, and you write it `'` (`zre'ebal`)." },
        { anchor: "phonotactics.md#number-word-exception", quote: "The part that holds them may break the ordinary word shape in two ways.", exceptionTo: "sound.rootShape" },
      ],
      agentText: [
        { anchor: "letter-names.md#letter-names", says: "A code inside a number word spells its letters with these names; there the pause before a vowel is required (`zre'ebal`)." },
        { anchor: "number-markers.md#letter-codes", says: "a `_` code may hold letters: lowercase, in shorthand like the digits (`g_b12`; `zazozon debebul g_b12 vozedal.`).", name: "code-may-hold" },
        { anchor: "number-markers.md#letter-codes", says: "Spoken: `re`{data-form=form.numberMarker.label}, then one syllable per character.", name: "spoken-then-one" },
        { anchor: "number-markers.md#letter-codes", says: "Digit = its digit syllable (`ba`{data-form=form.digit.one} … `mo`{data-form=form.digit.zero}); consonant = its letter name (`bu`{data-form=form.letterName.labialStop} … `me`{data-form=form.letterName.labialNasal}, `tho`{data-form=form.letterName.dentalFricative}, `wa`{data-form=form.letterName.labialGlide}, `yu`{data-form=form.letterName.palatalGlide}), which has the opposite vowel to a digit (`bu`{data-form=form.letterName.labialStop} *b* / `ba`{data-form=form.digit.one} *1*); vowel = its own sound after a short break, spelled `'` (`zrevebu'al`, `zre'ebal`).", name: "digit-its-digit" },
        { anchor: "number-markers.md#letter-codes", says: "`grebubadol` = `g`{data-form=form.roleLetter.adjective} + `re`{data-form=form.numberMarker.label} + `bu`{data-form=form.letterName.labialStop} + `ba`{data-form=form.digit.one} + `do`{data-form=form.digit.two} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.", name: "forms" },
        { anchor: "number-markers.md#letter-codes", says: "`th`{data-form=form.letter.dentalFricative} is one letter (`z_thw`).", name: "is-one-letter" },
        { anchor: "number-markers.md#letter-codes", says: "Rules: no comma between a letter and a digit, in either order (`z_b12`); `x`{data-form=form.letter.postalveolarFricative} is never a character → a code before `x`{data-form=form.wordMark.compoundSeam} = numeric prefix or plural `-x`{data-form=form.pluralMark.plural} (`z_b0x` = B0 to B9); only `_` takes letters (no count, rank, sign, or date); in a code `e`{data-form=form.letter.frontVowel} = the vowel letter, never an exponent (`z_1e` = *1E*, `z_5e3` = *5E3*); a final letter is a character, so the ending shows as a mark, and no mark = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`z_nl` = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `z@_nl` = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `z=_nl` = `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}).", name: "rules-no-comma" },
        { anchor: "phonotactics.md#number-word-exception", says: "Code (marker `re`{data-form=form.numberMarker.label}): may hold letters as well as digits, spelled aloud one letter name at a time; its body may break the word shape two ways: a vowel letter after a short break written `'` (`zre'ebal`), and then two vowels side by side, even the same vowel twice (`zre'e'el`)." },
        { anchor: "initials.md#initials", says: "initials of a long hyphenated name = each root's first consonant, in order, as a letter code with `@` (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, an official designation): `zanaxalazun` (`ana` × `alazu`) → `z@_nl`, spoken `zrenulan`.", name: "initials-of-long" },
        { anchor: "initials.md#initials", says: "`z=_nl` (`zrenular`) resumes; without `@`, `z_nl` is only a code.", name: "resumes-without-is" },
        { anchor: "initials.md#initials", says: "One syllable per initial → same first consonant twice = a doubled letter (`zanaxanomun` → `z@_nn`, `zrenunun`); any length gives one letter per root.", name: "one-syllable-per" },
        { anchor: "initials.md#initials", says: "Rule usable mid-sentence: say each root's first consonant by its letter name.", name: "rule-usable-mid" },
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
      choose: [
        { anchor: "number-markers.md#letter-codes", picks: [{ form: "the same letter", when: "a letter of a foreign code that Ageben has" }, { form: "`b`{data-form=form.letter.labialStop}, `d`{data-form=form.letter.alveolarStop}, `g`{data-form=form.letter.velarStop}, `z`{data-form=form.letter.alveolarFricative}, `v`{data-form=form.letter.labiodentalFricative} (*F-16* = `z_v16`, *P2* = `z_b2`)", when: "English *p*, *t*, *k*, *s*, *f*" }, { form: "a span (*FBI*)", when: "a code with a letter that has no Ageben sound (*c*, *i*, *j*, *q*, *x*)" }] },
        { anchor: "initials.md#initials", name: "initials-can-be", picks: [{ form: "leave them, since context sorts it out", when: "initials others may share" }, { form: "one published root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}", when: "a name nobody else has" }] },
      ],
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
      ],
      agentText: [
        { anchor: "number-markers.md#number-endings", says: "Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: approximate / not literal, *about N* (`gragem`, `g~+3`); unsure whether a figure is exact → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} claims the exact number, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} only that it is near)." },
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "shorthand = PoS + ending mark (`~` = `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `@` = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `=` = `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; none = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) + marker symbol (`+` = `ra`{data-form=form.numberMarker.plus}, `-` = `ru`{data-form=form.numberMarker.minus}, `#` = `ro`{data-form=form.numberMarker.rank}, `_` = `re`{data-form=form.numberMarker.label}) + Arabic digits: `g+3` = `gragel`, `g+20` = `gradomol`, `g~+12` = `grabadom`.", name: "shorthand-pos-ending" },
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "Both writings name the same word; speech is always spelled.", name: "both-writings-name" },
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
      cite: [{ anchor: "number-markers.md#number-endings", quote: "Shorthand writing shows the ending as a mark right after the role letter (the same marks as on [spans](/spans))." }],
      agentText: [
        { anchor: "number-markers.md#number-endings", says: "Designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: a title or official label (`grodon`, `g@#2`).", name: "designated-title-or" },
        { anchor: "number-markers.md#number-endings", says: "Speech keeps the ending letter; shorthand shows it as a mark right after the role letter, the same marks as on spans.", name: "speech-keeps-ending" },
      ],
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
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "In the `=` row, a word with a digit is a resume (`g=+3` *that three again*), and a word with none is the digitless `-r` blank (`g=+` *some amount*)." },
      ],
      agentText: [
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "Marks as on spans; hedged named number → `@` only; `=` never with another mark; `=` with a digit = resume (`g=+3`), with none = blank (`g=+`)." },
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
        { anchor: "number-markers.md#number-endings", quote: "`=` after PoS: `g=+3`, `g=#2`, `d=_12` | `-r` | resume of a number, code, or rank already stated (needs a digit) | displaced: said earlier, not in this word" },
        { anchor: "number-markers.md#number-endings", quote: "A number in `-r` with no earlier number to match is not a word." },
        { anchor: "number-markers.md#number-endings", quote: "Use the same marker and the same digits as the number you repeat: after `gragel`, `grager` points back to it, and `grahur` does not." },
        { anchor: "number-markers.md#number-endings", quote: "With no digits, `-r` is not a resume." },
        { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "To repeat a number already given, keep at least one digit (`drager`), as in [number endings](number-markers.md#number-endings), where `-r` with a digit is a resume: it points back to a number already stated." },
        { anchor: "special-values.md#special-values", quote: "`-r` resumes an earlier special value with the same marker and the same exponent mark, so `g=+e` is *that +∞ again* and `g=-e-` is *that same hair-short amount again*." },
      ],
      agentText: [
        { anchor: "digitless-exponents.md#a-number-with-no-digits", says: "Repeat a number already given → keep a digit (`drager`)." },
        { anchor: "number-markers.md#number-endings", says: "Displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: resume of a number, code, or rank already stated (`grager`, `g=+3`): needs at least one digit, and the same marker and the same digits as the number repeated (`zalazun dragel vayebel. zazozon drager vayebel.`; `zazozon d_7 vayebel. zalazun d=_7 vayebel.`; after `gragel`, `grager` points back and `grahur` does not); with no earlier number to match, a number in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not a word.", name: "displaced-resume-of" },
        { anchor: "number-markers.md#number-endings", says: "Digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`grar`) ≠ resume: like a standalone join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, *some number* in a statement, *which number?* in a question (`zalazun drar vayebel.`).", name: "digitless-resume-like" },
        { anchor: "special-values.md#special-values", saidBy: "number.exp.landmark#endings-exact-default (src/grammar/numbers/special-values.ts)" },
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { name: "marks", glyph: ["@~", "~@"] },
          { name: "marker", glyph: ["+", "-", "#", "_", "_-", "+-", "#-", "_#"] },
          { repeat: { name: "body", rest: true }, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#ending-marks-second-slot-after-pos",
        quote: "A hedged named number (both `@` and `~`) is written with `@` only, as on spans.",
      }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "A hedged named number (both `@` and `~`) is written with `@` only, as on spans." }],
      agentText: [
        { anchor: "number-markers.md#writing-preferred-shorthand", saidBy: "number.writingMark.=" },
      ],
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { choice: [{ seq: [{ name: "resume", glyph: ["="] }, { repeat: { name: "mark", glyph: ["~", "@"] } }] }, { seq: [{ repeat: { name: "mark", glyph: ["~", "@"] } }, { name: "resume", glyph: ["="] }] }] },
          { name: "marker", glyph: ["+", "-", "#", "_", "_-", "+-", "#-", "_#"] },
          { repeat: { name: "body", rest: true }, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{ anchor: "number-markers.md#ending-marks-second-slot-after-pos", quote: "`=` is never combined with another mark." }, { anchor: "number-markers.md#writing-preferred-shorthand", quote: "`=` is never combined with another mark." }],
      agentText: [
        { anchor: "number-markers.md#writing-preferred-shorthand", saidBy: "number.writingMark.=" },
      ],
      noTeaching: {
        "number-markers.md#ending-marks-second-slot-after-pos": "It only forbids `=` beside another mark; the lone `=` it allows is the written resume that number.writingMark.= shows.",
        "number-markers.md#writing-preferred-shorthand": "It only forbids `=` beside another mark; the lone `=` it allows is the written resume that number.writingMark.= shows.",
      },
      accept: ["zazozon d_7 vayebel. zalazun d=_7 vayebel."],
      reject: ["zazozon d_7 vayebel. zalazun d=~_7 vayebel.", "zazozon d_7 vayebel. zalazun d=@_7 vayebel.", "zazozon d_7 vayebel. zalazun d@=_7 vayebel."],
    },
    {
      // The word grammar reads the mark first and takes any ending letter after it, so that this row (`enforceEndingLetters`,
      // src/parse/enforce-word.ts) gives the word an id. A code's letters are its own (`z@_nl`), never an ending.
      id: "number.reserved.markAndEnding",
      shape: "word",
      rejection: "markAndEnding",
      predicate: "showsEndingTwice",
      slots: [{ family: ["number"], body: {} }],
      status: "open",
      note: "A mark and an ending letter on one number: the mark stands for the last letter, so the word would have two endings.",
      advice: "Write the shorthand with its mark alone (`g~+3`), or the spelled word with its letter alone (`gragem`).",
      message: "a number shows its ending once: a mark after the role letter in shorthand (`g~+3`), or the last letter of the spelled word (`gragem`)",
      cite: { anchor: "number-markers.md#ending-marks-second-slot-after-pos", quote: "A number shows its ending once, so a word with a mark takes no ending letter: write `g~+3` or `gragem`, not `g~ragel`." },
      agentText: [
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "A mark and an ending letter never go on one word: `g~+3` or `gragem`, not `g~ragel`.", name: "mark-or-letter" },
      ],
      accept: ["zalazun dodoralx g~+3 vayebel.", "zalazun dodoralx gragem vayebel.", "z@_nl vowurol."],
      reject: ["zalazun dodoralx g~+3l vayebel.", "zalazun dodoralx g~ragel vayebel.", "zalazun dodoralx g~ragem vayebel.", "zodozel g@#2e-1l.", "zazozon vowurol h@_#22,7l.", "~+3l."],
    },
    {
      id: "number.labelUnsigned",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // Shorthand: the label marker `_` with a sign `+` or `-` beside it, in either order.
      wordShape: {
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { optional: { name: "mark", glyph: ["~", "@", "="] } },
          { name: "signed label", glyph: ["-_", "_+", "+_"] },
          { repeat: { name: "body", rest: true }, min: 0 },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#marker-not-written-as-r-v", quote: "A `_` label never takes a sign ([Sign](#sign))." },
        { anchor: "number-markers.md#sign", quote: "Digit-string (`e`, written `_`) | Labels are unsigned." },
        { anchor: "number-markers.md#marker-vowel-referential-identity", quote: "Digit-string (`e`, written `_`) | Labels are unsigned." },
      ],
      agentText: [
        { anchor: "number-markers.md#marker-vowel-referential-identity", saidBy: "number.marker.scalarNeg#sign-on-scalar" },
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
        parts: [
          { choice: [{ seq: [{ choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] }, { optional: { name: "mark", glyph: ["~", "@", "="] } }] }, { name: "resume", glyph: ["="] }] },
          { name: "marker", glyph: ["+", "-", "#", "_-", "+-", "#-", "_#"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#body", quote: "A word with no digits stops at the marker symbol." },
        { anchor: "number-markers.md#body", quote: "It takes no ending letter after the symbol: the mark alone shows its ending, as in `g~+`." },
        { anchor: "number-markers.md#writing-preferred-shorthand", quote: "It takes no ending letter after the symbol: the mark alone shows its ending, as in `g~+`." },
      ],
      agentText: [
        { anchor: "number-markers.md#writing-preferred-shorthand", says: "No digits → empty after the marker (`g+`, `d_`), with no ending letter: the mark alone shows the ending (`g~+`)." },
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { optional: { name: "mark", glyph: ["~", "@", "="] } },
          { name: "marker", glyph: ["#_"] },
          { repeat: { name: "body", rest: true }, min: 0 },
        ],
      },
      status: "closed",
      decision: "D-92",
      advice: "The label below zero is written `_-` (`g_-1`).",
      noWord: true,
      cite: [{
        anchor: "stacked-markers.md#stacked-markers",
        quote: "A stack writes the symbols of its two vowels, and the vowels are spoken `u` first.",
      }],
      agentText: [
        { anchor: "stacked-markers.md#stacked-markers", says: "two marker symbols on one number word; a stack writes the symbols of its two vowels, and the vowels are spoken `u`{data-form=form.vowelSeries.close} first." },
      ],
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { optional: { name: "mark", glyph: ["~", "@", "="] } },
          { name: "marker", glyph: ["_"] },
          { repeat: { name: "code", choice: [{ set: "form.letter", notJobs: ["postalveolarFricative"] }, { letters: "digit" }, { glyph: [",", "."] }] } },
          { name: "x", set: "form.wordMark", jobs: ["compoundSeam"] },
          { repeat: { name: "code", choice: [{ set: "form.letter", notJobs: ["postalveolarFricative"] }, { letters: "digit" }, { glyph: [",", "."] }] } },
        ],
      },
      status: "closed",
      decision: "D-60",
      advice: "Write the code without `x`; `x` after a code is plural `-x` or a numeric prefix.",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#letter-codes",
        quote: "`x` is never a character, so a code before `x` is always a numeric prefix or plural `-x` (`z_b0x` covers B0 to B9, as in [plural labels](/digit-strings#plural-labels)).",
      }],
      agentText: [
        { anchor: "number-markers.md#letter-codes", saidBy: "number.code#rules-no-comma" },
      ],
      accept: [{ text: "zazozon debebul g_b12 vozedal.", teach: true }],
      reject: ["zazozon debebul g_1xzy vozedal."],
    },
    {
      id: "number.codeComma",
      shape: "word",
      slots: [{ family: ["number"], body: { markers: ["re"] } }],
      // A `_` code with a comma, spoken `the`, between a letter and a digit, in either order.
      wordShape: {
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { choice: [{ seq: [{ optional: { name: "mark", glyph: ["~", "@", "="] } }, { name: "marker", glyph: ["_"] }, { repeat: { name: "code", choice: [{ set: "form.letter", notJobs: ["postalveolarFricative"] }, { letters: "digit" }, { glyph: [",", "."] }] }, min: 0 }, { choice: [{ seq: [{ name: "letter", set: "form.letter", notJobs: ["postalveolarFricative"] }, { name: "comma", glyph: [","] }, { name: "digit", letters: "digit" }] }, { seq: [{ name: "digit", letters: "digit" }, { name: "comma", glyph: [","] }, { name: "letter", set: "form.letter", notJobs: ["postalveolarFricative"] }] }] }, { repeat: { name: "rest", rest: true }, min: 0 }] }, { seq: [{ name: "marker", set: "form.numberMarker", jobs: ["label"] }, { repeat: { name: "character", choice: [{ set: "form.digit" }, { set: "form.numberWord", notJobs: ["exponentDown", "exponentEnd", "percent"] }, { set: "form.letterName", notJobs: ["labialGlide", "palatalGlide"] }, { glyph: ["'u", "'a", "'o", "'e"] }] }, min: 0 }, { choice: [{ seq: [{ name: "letter", choice: [{ set: "form.letterName" }, { glyph: ["'u", "'a", "'o", "'e"] }] }, { name: "comma", set: "form.numberWord", jobs: ["groupSeparator"] }, { name: "digit", set: "form.digit" }] }, { seq: [{ name: "digit", set: "form.digit" }, { name: "comma", set: "form.numberWord", jobs: ["groupSeparator"] }, { name: "letter", choice: [{ set: "form.letterName" }, { glyph: ["'u", "'a", "'o", "'e"] }] }] }] }, { repeat: { name: "character", choice: [{ set: "form.digit" }, { set: "form.numberWord", notJobs: ["exponentDown", "exponentEnd", "percent"] }, { set: "form.letterName", notJobs: ["labialGlide", "palatalGlide"] }, { glyph: ["'u", "'a", "'o", "'e"] }] }, min: 0 }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", set: "form.pluralMark" } }] }] },
        ],
      },
      status: "allowed",
      noWord: true,
      cite: [{
        anchor: "number-markers.md#letter-codes",
        quote: "No comma between a letter and a digit, in either order: the switch is audible, so *B12* is `z_b12`.",
      }],
      agentText: [
        { anchor: "number-markers.md#letter-codes", saidBy: "number.code#rules-no-comma" },
      ],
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { optional: { name: "mark", glyph: ["~", "@", "="] } },
          { name: "marker", glyph: ["_"] },
          { repeat: { name: "code", choice: [{ set: "form.letter", notJobs: ["postalveolarFricative"] }, { letters: "digit" }, { glyph: [",", "."] }] }, min: 0 },
          { name: "exponent or percent", glyph: ["e-", "%", "%*"] },
          { repeat: { name: "rest", rest: true }, min: 0 },
        ],
      },
      status: "closed",
      decision: "D-61",
      advice: "A code takes no exponent and no percent: write the amount with `+` (`g+5%`).",
      noWord: true,
      cite: [
        { anchor: "number-markers.md#letter-codes", quote: "In a code, `e` is always the vowel letter, never an exponent." },
        { anchor: "digit-strings.md#digit-strings", quote: "A code takes no exponent (power of ten) and no percent." },
      ],
      agentText: [
        { anchor: "digit-strings.md#digit-strings", says: "No exponent, no percent." },
        { anchor: "number-markers.md#letter-codes", saidBy: "number.code#rules-no-comma" },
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
        parts: [
          { optional: { choice: [{ name: "PoS", set: "form.roleLetter" }, { name: "PoS", glyph: ["bl"] }] } },
          { choice: [{ seq: [{ optional: { name: "mark", glyph: ["~", "@", "="] } }, { name: "marker", glyph: ["+", "-", "#", "_-", "+-", "#-", "_#"] }, { choice: [{ seq: [{ repeat: { name: "digits", choice: [{ letters: "digit" }, { glyph: [",", "."] }] } }, { name: "letter", set: "form.letter", notJobs: ["frontVowel", "postalveolarFricative"] }] }, { name: "letter", set: "form.letter", notJobs: ["frontVowel", "labialNasal", "alveolarNasal", "lateral", "approximant", "postalveolarFricative"] }, { seq: [{ name: "letter", set: "form.letter", jobs: ["labialNasal", "alveolarNasal", "lateral", "approximant"] }, { name: "character", choice: [{ set: "form.letter", notJobs: ["labialNasal", "alveolarNasal", "lateral", "approximant", "postalveolarFricative"] }, { letters: "digit" }, { glyph: [",", "."] }] }] }] }, { repeat: { name: "rest", rest: true }, min: 0 }] }, { seq: [{ name: "marker", set: "form.numberMarker", notJobs: ["label"] }, { repeat: { name: "character", choice: [{ set: "form.digit" }, { set: "form.numberWord", jobs: ["decimalPoint", "groupSeparator"] }, { set: "form.letterName", notJobs: ["labialGlide", "palatalGlide"] }, { glyph: ["'u", "'a", "'o", "'e"] }] }, min: 0 }, { name: "letter", choice: [{ set: "form.letterName", notJobs: ["labialGlide", "palatalGlide"] }, { glyph: ["'u", "'a", "'o", "'e"] }] }, { repeat: { name: "character", choice: [{ set: "form.digit" }, { set: "form.numberWord", jobs: ["decimalPoint", "groupSeparator"] }, { set: "form.letterName", notJobs: ["labialGlide", "palatalGlide"] }, { glyph: ["'u", "'a", "'o", "'e"] }] }, min: 0 }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", set: "form.pluralMark" } }] }] },
        ],
      },
      status: "closed",
      decision: "D-62",
      advice: "Only `_` takes letters: write the code with `_` (`g_b12`).",
      noWord: true,
      cite: [{ anchor: "number-markers.md#letter-codes", quote: "Only the `_` marker takes letters: a count, a rank, a sign, or a date has none." }],
      agentText: [
        { anchor: "number-markers.md#letter-codes", saidBy: "number.code#rules-no-comma" },
      ],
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
  claims: [
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "zogozelx … vowurol.", fill: [{ group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "zogozelx gragel vowurol. zogozelx … veruvol.", fill: [{ roles: ["adjective"], family: ["number"], body: { plain: true, markers: ["ra"], value: { min: 3, max: 3 } }, endings: ["resume"], notGl: true, plural: false }] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "z… vowurol.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["topicOfTopic", "topicUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "… vowurol.", fill: [{ group: "number", as: "subject" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "zazozon … vayebel.", fill: [{ group: "number", as: "object" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "zazozon ….", fill: [{ group: "number", as: "verb" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "zazozon vowurol ….", fill: [{ group: "number", as: "adverb" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "number-markers.md#number-endings", quote: "A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`, open `-m`, designated `-n` and displaced `-r`." }, works: "… vowurol.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "topicUnbound", "shortReplyNoSentence"] },
  ],
  summaries: {
    texts: [
      { anchor: "number-markers.md#marker-vowel-referential-identity", says: "marker vowel V = the kind of number.", name: "marker-vowel-v", kind: "noise", about: "remark", why: "a heading for the next sentence, which states each vowel's kind on its marker rows" },
      { anchor: "number-markers.md#word-shape", says: "Marker = `r`{data-form=form.letter.approximant} + one vowel, straight after the role letter (`grorel` *the seventh*: marker `ro`{data-form=form.numberMarker.rank}, digit `re`{data-form=form.digit.seven}); role letter + `r`{data-form=form.letter.approximant} is a number-only cluster.", name: "marker-one-vowel", kind: "pending", why: "the word grammar's order of a word's parts (no rejection id); no slot field states the order" },
      { anchor: "number-markers.md#word-shape", says: "Group = optional exponent + optional mantissa digits, at least one of the two; no `x`{data-form=form.wordMark.compoundSeam} between digits; each group after the first opens with `the`{data-form=form.numberWord.groupSeparator} (`hrebazathegemol`); one sign for the whole word.", name: "group-optional-exponent", kind: "pending", why: "the word grammar's shape of a digit group and its refusal of `x` between digits (no rejection id); no slot field states either" },
      { anchor: "number-markers.md#writing-preferred-shorthand", says: "Marker symbol right after the mark (or the role letter), before the digits, or last when there are none (`g=+`, `d=_`); a `_` label takes no sign.", kind: "pending", why: "the word grammar's shorthand order (no rejection id); no slot field states it (the unsigned label is number.labelUnsigned's)" },
    ],
    order: [
      { anchor: "number-markers.md#word-shape", order: ["word.family.number#free-number-number (src/grammar/numbers/core.ts)", "pending#marker-one-vowel", "pending#group-optional-exponent", "number.digitless (src/grammar/numbers/core.ts)", "word.family.number#ending (src/grammar/numbers/core.ts)", "choose word.family.number#speech-always-spelled (src/grammar/numbers/core.ts)", "choose word.family.number#group-of-people (src/grammar/numbers/core.ts)"] },
      { anchor: "number-markers.md#parts-of-speech-on-numbers", order: ["word.reading.number#free-number-takes (src/grammar/numbers/roles.ts)", "word.reading.number#modifier-after-noun (src/grammar/numbers/roles.ts)"] },
      { anchor: "number-markers.md#marker-vowel-referential-identity", order: ["noise#marker-vowel-v", "number.marker.scalarNeg#positive-scalar-count", "reader number.marker.scalarNeg#contrast-three-trophies", "number.reserved.stackRao (src/grammar/numbers/roles.ts)", "number.digitless (src/grammar/numbers/core.ts)", "number.marker.scalarNeg#sign-on-scalar"] },
      { anchor: "number-markers.md#number-endings", order: ["word.family.number#number-word-takes (src/grammar/numbers/core.ts)", "word.family.number#pinned-exact-newly (src/grammar/numbers/core.ts)", "number.writingMark.~", "number.writingMark.@#designated-title-or", "numberResumeUnbound#displaced-resume-of", "numberResumeUnbound#digitless-resume-like", "number.writingMark.@#speech-keeps-ending"] },
      { anchor: "number-markers.md#writing-preferred-shorthand", order: ["number.writingMark.~#shorthand-pos-ending", "number.writingMark.~#both-writings-name", "number.writingMark.=", "pending", "word.family.number (src/grammar/numbers/core.ts)", "number.bareMarkerEnding", "number.reserved.markAndEnding#mark-or-letter", "number.reserved.shortGroup (src/grammar/numbers/exponents.ts)", "numeric.spelledBody#style-free-number (src/grammar/numeric-prefixes.ts)", "numeric.spelledBody#number-built-onto (src/grammar/numeric-prefixes.ts)"] },
      { anchor: "number-markers.md#letter-codes", order: ["number.code#code-may-hold", "number.code#spoken-then-one", "number.code#digit-its-digit", "number.code#forms", "number.code#is-one-letter", "number.code#rules-no-comma", "choose number.code"] },
    ],
  },
} satisfies GrammarFile;
