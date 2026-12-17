// The rows of numbers.md and digit-strings.md (the numbers family): counts, digit strings and the number family's class key;
// what the engines do today (filled in P2 of grammar-tables-numbers).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/core.ts",
  constructions: [
    // Every number word is in the number family (construction-trace.ts, `word.family.${kind}`); this row alone states
    // the key `wordFamily:number`, which `constructionKey` also gives every `number.*` trace id.
    {
      id: "word.family.number",
      shape: "word",
      summary: "number word",
      slots: [{}],
      reads: {
        class: "structure",
        classKey: "wordFamily:number",
        classNote: "Read by `lexReading:number`; markers and endings are the term's `values`: a `number` term keeps its marker and digits in `stem` and its ending in `values.ending` (`-l` exact, `-m` about, `-n` named; `number-markers.md#number-endings`), the written mark `~` / `@` being that ending; a number detail keeps both in `values` (`number`, `ending`)",
      },
      solve: {
        fn: "Translator.finish",
        table: {
          row: 13,
          title: "Numbers",
          keys: "`wordFamily:number`, `lexReading:number`",
          anchors: "`numbers.md#counts`",
          program: "`count(nm(Id, P), V)`; `less(V1, V2)` or `same(V1, V2)` from `compareValues` for each pair of values; `within(V, R)` for each value and each stated range or ray (`ranges.md#ranges`, `open-ranges.md#rays`). A number word with no value gets no facts",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "numbers.md#counts", quote: "To say how many of a thing there are, put a number word after the noun, in the same place as other adjectives (`/ɡ/`)." },
        { anchor: "numbers.md#counts", quote: "Any count, however long, is a single word:" },
        { anchor: "numbers.md#ordinals", quote: "When `r` comes right after the role letter, the word is a number: no other word has a consonant there." },
      ],
      accept: ["zalazun dragel vayebel.", "h_15,30 zazozon vowurol.", { text: "zanal grodol vuzuvem.", teach: true }, { text: "zogozelx gragel vuzuvem.", teach: true }],
      reject: [],
    },
    // The `number.*` ids are trace marks of `numberFeatures` (construction-trace.ts): no rejection, and the parser runs
    // none of them. The body each one reads (marker, digit groups, the date's `_#`, the `/h/` letter) is in no slot
    // field the parser reads; the slot names the parser set's member.
    {
      id: "number.marker.scalarPos",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "+ count",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.scalarPos" }],
      status: "allowed",
      cite: { anchor: "numbers.md#counts", quote: "To say how many of a thing there are, put a number word after the noun, in the same place as other adjectives (`/ɡ/`)." },
      accept: ["zalazun dragel vayebel.", "hragel zazozon vowurol.", { text: "zogozelx gragel vuzuvem.", teach: true }],
      reject: [],
    },
    {
      id: "number.marker.ordinalFwd",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "# ordinal",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.ordinalFwd" }],
      status: "allowed",
      cite: { anchor: "numbers.md#ordinals", quote: "To say which place a thing has in a series (*the first*, *the second*, …), swap the count marker `ra` for the **rank marker** **`ro`**." },
      accept: [{ text: "zanal grodol vuzuvem.", teach: true }, "zazozon grogel vayebel."],
      reject: [],
    },
    {
      id: "number.digitless",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number with no digits",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "digitless" }],
      status: "allowed",
      cite: { anchor: "numbers.md#more-than-one", quote: "To say the count is more than one without naming how many, keep the count marker and leave the digits off: **`gral`**." },
      accept: [{ text: "zogozelx gral vuzuvem.", teach: true }, "zalazun dral vayebel."],
      reject: [],
    },
    {
      id: "number.marker.label",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "_ label / digit string",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "marker.label" }],
      status: "allowed",
      cite: {
        anchor: "digit-strings.md#digit-strings",
        quote: "When English uses a number as a **code** (a phone, room, channel, or serial number) rather than an amount, write it with the digit-string marker **`re`** (written **`_`**).",
      },
      accept: [{ text: "zazozon d_555,123,4567 vayebel.", teach: true }, { text: "zazozon danal g_3 vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "number.groups",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "more than one digit group",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "groups" }],
      status: "allowed",
      cite: { anchor: "digit-strings.md#digit-strings", quote: "Each comma is said as `the`." },
      accept: [{ text: "zazozon d_555,123,4567 vayebel.", teach: true }, "h_15,30 zazozon vowurol."],
      reject: [],
    },
    {
      id: "number.calendar",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "calendar ordinal (date)",
      reader: "A date: `_22,7` is day 22 of month 7 (22 July); a third field is the year (`_22,7,2026`).",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "calendar" }],
      status: "allowed",
      cite: { anchor: "digit-strings.md#time", quote: "A date takes the calendar-ordinal **`oe`**, which marks the digits as a calendar date (spoken **`hroe`**, written `h_#…`)." },
      accept: [{ text: "h_#22,7 zazozon vowurol.", teach: true }, { text: "h_#9 zazozon vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "number.pos.h",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "number as adverb",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "pos.h" }],
      status: "allowed",
      cite: {
        anchor: "digit-strings.md#time",
        quote: "To say when something happens by the clock or the calendar (*at 15:30*, *on 22 July*), write a digit string under `/h/` with no relation word before it.",
      },
      accept: [{ text: "h_15,30 zazozon vowurol.", teach: true }, { text: "h_9 zazozon vowurol.", teach: true }],
      reject: [],
    },
    // Only a label with digits or a code takes plural `-x` (enforce-word.ts, `isPluralLabel`): read on a plural number
    // word, which the site gates on; `groupCount: { min: 1 }` is a group with a mantissa or a code (`z_b12x`).
    {
      id: "numberPlural",
      shape: "word",
      rejection: "numberPlural",
      slotsList: "allowed",
      slots: [{ letters: ["z", "d", "b"], family: ["number"], body: { markers: ["re"], groupCount: { min: 1 } } }],
      status: "allowed",
      message: "a number takes -x only as a plural label (z_90x)",
      cite: { anchor: "digit-strings.md#plural-labels", quote: "Only a label with digits takes `-x`; a count does not." },
      accept: [{ text: "zazozon vowurol herom bl_90x.", teach: true }, "zazozon danalx gragel vayebel.", "zazozon vowurol herom bl_b12x."],
      reject: ["zazozon danalx gragelx vayebel.", "zazozon vowurol herom blranamolx.", "zazozon vowurol herom bl_x."],
    },
    // *From X to Y*: an `oel` extra noun right after an `ul` one closes the pair (hook-jobs.ts `closesFromTo`). The key
    // `reading:fromTo` is stated by `hookJob.fromTo` (hooks/in-clause.ts); this row carries no `reads.classKey`.
    {
      id: "reading.fromTo",
      idKey: "reading:fromTo",
      shape: "word",
      summary: "ul + /b/ + oel + /b/: one from … to unit",
      slots: [{ kind: "hook", job: ["extraNoun"] }],
      status: "allowed",
      cite: [
        { anchor: "digit-strings.md#time", quote: "Right after an `ul` extra noun, `oel` and its `/b/` close the pair: `ul X oel Y` is one unit, *from X to Y*." },
        { anchor: "digit-strings.md#time", quote: "It works for any two endpoints, not only times." },
      ],
      accept: [{ text: "zazozon ul bl_9 oel bl_17 vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul bl_9 vowurol oel bl_17."]],
    },
  ],
  prose: {
    judged: ["numbers.md", "digit-strings.md"],
    noise: [
      { anchor: "numbers.md#counts", quote: "Build every count the same way, in this order:", why: "a lead-in to the list of the word's parts" },
      {
        anchor: "numbers.md#counts",
        quote: "Neighbouring consonants in a group are the ones easiest to mishear for each other, and they always have different vowels.",
        why: "a fact of the digit table's design, not a rule a word can break",
      },
      {
        anchor: "numbers.md#counts",
        quote: "Hear `da` where the speaker said `ba`, for example, and no digit matches, because `d` only goes with `o`.",
        why: "listening advice drawn from the digit table",
      },
      {
        anchor: "numbers.md#more-than-one",
        quote: "**Compare with:** English *some cats* (a set in this situation, no count) uses the noun plus [`-x`](plurality.md) and no number word:",
        why: "describes English and points to plural `-x`",
      },
      { anchor: "numbers.md#beginner-pick-one", quote: "**`gragel`** names the count; **`gral`** only says more than one.", why: "a practice answer; number.digitless states the rule" },
      {
        anchor: "digit-strings.md#digit-strings-and-time",
        quote: "A clock time or a date is the same kind of digit string with no relation word before it, and its numbers are read by position, so the word already says which one is the hour or the month.",
        why: "the page overview; number.pos.h cites the rule in #time",
      },
      { anchor: "digit-strings.md#digit-strings", quote: "Every code so far ends in `-l`.", why: "describes the lesson's examples so far" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
