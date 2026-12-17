// The rows of ought-for-a-sake.md and for-a-sake.md (the sakes family): the prescription and motive stances;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/sakes/stances.ts",
  constructions: [
    // ---- the prescription stance `e` and its endings: trace only (`construction-trace.ts`, `sake.stance.${stanceVowel}`,
    // `sake.ending.${stanceVowel}.${ending}`); no parser rule reads them. No slot field names an `x` family's stance vowel
    // or its ending, so these are plain rows, one per id, each naming its member of the sake feature set.
    {
      id: "sake.stance.e",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "prescription the",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.e" }],
      solve: {
        fn: "prescriptionRow",
        table: {
          row: 77,
          title: "A prescription on a clause: the act that ought to happen for a sake, and whose stake it is",
          keys: "`lexReading:sake` on `/th/` (frame:sake), stance vowel `e`, alone on its claim",
          anchors: "`ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake`, `for-a-sake.md#whose-stake`",
          program: "Row 58's term and no `holds(T)`: `holds(sake(T, Who, S, e, E)) :- on(Id).`, `T` the claim's term, not asserted (a first mention in it is its kind, as under a say word), the root and ending as row 48 writes them, `Who` the `bl-` party after the sake word, else the turn's speaker (`zazozon vezuyol thawethem.`: `sake(ezuyo(z(azozo)),sp(\"a\"),awe,e,m)`). A prescription beside any other frame (a holder, MAY, a hinge, an attitude, a say word), in a list, with details of its own, on a list claim, a clause list or no claim at all (`thawethem.`) stays left",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "When English puts *should* / *ought to* on doing something for a named sake (*Ahelan ought to sing; it's good for their health*), put a `/th/` word on the clause: sake root, mid-word `th`, **`e`**, then an ending." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `e` you have only the advice (a **prescription**) and not the act yet." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "That sentence says the singing *ought* to happen." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Advice for a named sake = a `/th/` word on the clause: sake root + mid-word `th` + `e` + ending (a prescription: you have the advice, not the act yet)." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "The verb names the act that ought to count toward the sake; the sentence says it ought to happen, not that it is happening" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Whose sake: no `/b/` → your own" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "`/b/` = whose sake the act serves, not why they would do it." },
        { anchor: "for-a-sake.md#whose-stake", quote: "A sake word with no `/b/` is about your sake." },
      ],
      accept: [{ text: "zahelan vozuyel thobathel blwuzor.", teach: true }, { text: "zazozon vezuyol thawethem.", teach: true }, { text: "zalazun vabuyol thawethem blazozon.", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.e.l",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "invited prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.e.l" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-l` when the person invited this move, explicitly or through a clear standing invitation." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "After `e`, the same `-l` says the advice was invited (`thawethel`)." },
      ],
      accept: [{ text: "zahelan vozuyel thobathel blwuzor.", teach: true }, { text: "thawethel", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.e.m",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unasked prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.e.m" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-m` for an unsolicited offer meant to serve the sake, and `-r` for a tryout: a move worth trying to see whether it serves the sake, which is less than a settled recommendation." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "On `the`, use `-l` for an invitation, `-m` for unasked advice, and `-r` for a tryout." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Ending = why you think the move is welcome: `…thel` invited (explicitly or by a clear standing invitation), `…them` unsolicited offer meant to serve the sake, `…ther` tryout, worth trying to see whether it serves the sake" },
      ],
      accept: [{ text: "zahelan vozuyel thobathem blwuzor.", teach: true }, { text: "zazozon vezuyol thawethem.", teach: true }, { text: "zalazun vazuvol thobathem blwuzor.", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.e.r",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "tryout prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.e.r" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-m` for an unsolicited offer meant to serve the sake, and `-r` for a tryout: a move worth trying to see whether it serves the sake, which is less than a settled recommendation." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `-r`, the English is closer to *could try* than to *ought to*:" },
      ],
      accept: [{ text: "zalazun vabuyol thawether blwuzor.", teach: true }],
      reject: [],
    },

    // ---- the motive stance `o` and its time horizon endings: trace only, as above ----
    {
      id: "sake.stance.o",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive tho",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.o" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To state one, put a `/th/` word on the clause: the sake root, mid-word `th`, `o`, then an ending." },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "On `/ɡ/` after a noun of yours, the same stance gives the noun's purpose:" },
      ],
      accept: [{ text: "zuwen vezuyol thawethom.", teach: true }, { text: "zazozon vezuyol thawethom.", teach: true }, { text: "zewal gawethom.", teach: true }, "zazozon vavurol thobathom.", "zazozon gobathom vavurol."],
      reject: [],
    },
    {
      id: "sake.ending.o.l",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.o.l" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "The ending is the time horizon: whether the act serves the sake over time or right away." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "After `o`, it's the lasting end again (`thawethol`), since `tha`, `tho` and `thu` share one scale." },
      ],
      accept: [{ text: "zuwen vezuyol thawethol.", teach: true }, { text: "thawethol", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.o.m",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.o.m" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "`-m` is the middle, *for a while*: the payoff covers a stretch, such as this week or this project." },
      ],
      accept: [{ text: "zuwen vezuyol thawethom.", teach: true }, { text: "zewal gawethom.", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.o.r",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.o.r" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "The ending is the time horizon: whether the act serves the sake over time or right away." },
      ],
      accept: [{ text: "zuwen vezuyol thawethor.", teach: true }],
      reject: [],
    },

    // ---- prescription `the` on `/th/` only (`enforce-word.ts`, `prescriptionSlot`).
    // The guard (a sake word whose stance vowel is `e`) and its place before `sakeEnding` stay at the call
    // site: no slot field names the sake stance vowel. The row states the letters. ----
    {
      id: "prescriptionSlot",
      shape: "word",
      rejection: "prescriptionSlot",
      slots: [{ letters: ["th"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "prescription (the) goes on /th/ only: it is about an act, not a noun",
      messageAt: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
      cite: [{ anchor: "for-a-sake.md#attachment-sites", quote: "Prescription `the` goes on `/th/` only: it is about an act, and a noun is not an act." }, { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Advice for a named sake = a `/th/` word on the clause" }],
      accept: ["zahelan vozuyel thobathel blwuzor.", "zazozon vavurol thobathem.", { text: "zazozon vezuyol thawethem.", teach: true }],
      reject: ["zewal gawethel.", "zewal wawethel goyom."],
    },
    // ---- reservations: prescription `the` on a noun (`/ɡ/`, `/w/`; `sakeSlot` rejects the sake word on every other
    // letter first) ----
    {
      id: "reserved.prescriptionSlot",
      shape: "word",
      rejection: "prescriptionSlot",
      slots: [{ letters: ["g", "w"] }],
      slotsList: "rejected",
      status: "open",
      note: "Its endings are the warrant for a move, and a noun is not a move.",
      advice: "For what a noun is for, use `tho` (`gawethom`).",
      site: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
      accept: ["zewal gawethom."],
      reject: ["zewal gawethel.", "zewal wawethel goyom."],
    },
  ],
  prose: {
    judged: ["ought-for-a-sake.md", "for-a-sake.md"],
    noise: [
      { anchor: "ought-for-a-sake.md#beginner-fix-it", quote: "A sake word with no `/b/` is about **your** sake; **`blwuzor`** names Ahelan's own.", why: "A practice answer; the rule it restates is on the section above." },
      { anchor: "for-a-sake.md#doing-it-for-a-sake", quote: "The third lists every place a sake word can attach, and the last shows how to name whose stake it is.", why: "A page overview; it states no rule on forms." },
      { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`).", why: "Usage advice; no rule rejects another order of the two words." },
      { anchor: "for-a-sake.md#which-ending-table", quote: "With `a` the payoff is in, with `e` there is only the advice, and with `u` there is none of the sake.", why: "A memory aid for the stance readings; it states no rule on forms." },
      { anchor: "for-a-sake.md#attachment-sites", quote: "This table lists every place a sake word can attach:", why: "A table lead-in; the attachment letters are `sakeSlot`'s row (sakes.md)." },
      { anchor: "for-a-sake.md#whose-stake", quote: "This works on every stance and every placement: met, unmet and motive on a noun, and met, unmet, prescription and motive on the clause.", why: "It gives where the `bl-` host reading holds; no rule rejects a `bl-` word after a sake word." },
    ],
    pending: [
      { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "Their reasons are in their mind, and Ageben has no way to say a reason belongs to whoever is acting.", why: "A gap the language states; no row says what has no form." },
      { anchor: "for-a-sake.md#whose-stake", quote: "A sake word on the clause, with or without a `bl-` word, is your own remark on what the act serves, so it is one of the words that [stay yours](/clause#which-covers-which): a question or a command asks only about the act.", why: "The `sake` family row's remark (sakes/core.ts) states it; that row lands with the merge." },
    ],
  },
  summaries: {
    judged: ["ought-for-a-sake.md"],
    noise: [
      { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "None of the three applies → drop `the`", why: "advice on when to use the stance, and a gloss contrasting the command `yol`; every ending parses, so no form is ruled out" },
      { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "How firmly the act is put on the listener is a separate choice on `/y/` (`yol` / `yom`, `yal` / `yam`).", why: "a pointer to the speech-act word on `/y/` (speech-moves.md); it states no rule of the sake word" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
