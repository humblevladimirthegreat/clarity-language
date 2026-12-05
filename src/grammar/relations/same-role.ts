// The rows of same-role-words.md (the relations family): the same-role words and their pair;
// what the engines do today (filled in P3 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/same-role.ts",
  constructions: [
    // ---- the same-role word and its fill-ask pair; all read `lexReading:sameRole` (classes.ts) ----
    // The pair: the same-role word and the fill-ask blank as one unit at the front of a body. No slot field names a
    // same-role word (`isSameRoleWord` picks it out) or the fill-ask blank, so the positions hold no slot.
    {
      id: "sentence.unit.sameRolePair",
      shape: "placement",
      placement: {
        scope: "clause",
        positions: [
          { name: "word", min: 1, max: 1 },
          { name: "blank", min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
        { anchor: "same-role-words.md#before-and-after", quote: "A is then the nearest phrase with the blank's role letter after the pair:" },
      ],
      accept: ["yel abam zar zazozon vowurol."],
      reject: [],
    },
    {
      id: "sentence.sameRolePair.Hook",
      shape: "placement",
      placement: { scope: "clause", positions: [{ name: "word", min: 1, max: 1 }] },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
      accept: ["yel abam zar zazozon vowurol."],
      reject: [],
    },
    {
      id: "sentence.sameRolePair.Blank",
      shape: "placement",
      placement: { scope: "clause", positions: [{ name: "blank", min: 1, max: 1 }] },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
      accept: ["yel abam zar zazozon vowurol."],
      reject: [],
    },
    // A bare word on a same-role root, no role letter (tokens.ts); no slot field names a same-role word.
    {
      id: "token.sameRole",
      shape: "word",
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#before-and-after", quote: "B fills the same role, so in a line of walkers both walk." },
        { anchor: "same-role-words.md#same-role-words", quote: "The word itself has no role letter, like a hook." },
      ],
      accept: ["zazozon abam zahelan vowurol.", "zazozon vowurol alam vazuvol.", "zazozon ewel zahelan vowurol."],
      reject: [],
    },

    // ---- the eight same-role words (`lexicon-overlays.csv`, `pos` `cite`): plain rows ----
    // The hinge words' overlay key would be the gloss override (`overlay:clause_hinge:*`, classes.ts), which the rows of
    // dependents/hinges.ts state with their own anchors; so no `classKey` here.
    {
      id: "overlay.abam.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "abam" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: ["zazozon abam zahelan vowurol.", "zazozon vowurol abam vazuvol."],
      reject: [],
    },
    {
      id: "overlay.abal.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "abal" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: ["zazozon abal zahelan vowurol."],
      reject: [],
    },
    {
      id: "overlay.alam.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "alam" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: ["zazozon alam zahelan vowurol.", "zazozon vowurol alam vazuvol."],
      reject: [],
    },
    {
      id: "overlay.alal.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "alal" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: ["zazozon alal zahelan vowurol."],
      reject: [],
    },
    {
      id: "overlay.erom.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "erom" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#same-role-while", quote: "Use `erom` when A and B happen at the same time." },
      accept: ["zazozon vowurol erom vozuyel.", "zazozon erom zahelan vozuyel.", "zazozon vezuyol erom vowurol."],
      reject: [],
    },
    {
      id: "overlay.erol.cite",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge", root: "erol" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#same-role-while", quote: "Use `erom` when A and B happen at the same time." },
      accept: ["zazozon vezuyol erol vowurol."],
      reject: [],
    },
    {
      id: "overlay.ewem.cite",
      shape: "word",
      slots: [{ set: "overlay.likeness", root: "ewem" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:cite" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#same-role-like", quote: "Use `ewem` between the two, with the case to match as B." },
      accept: ["zazozon ewem zahelan vowurol.", "yel zar vowurol. zazozon ewem zahelan."],
      reject: [],
    },
    {
      id: "overlay.ewel.cite",
      shape: "word",
      slots: [{ set: "overlay.likeness", root: "ewel" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:cite" },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#same-role-like", quote: "Use `ewem` between the two, with the case to match as B." },
        { anchor: "same-role-words.md#same-role-like", quote: "`ewel` has no role letter, and the phrase after it keeps A's role letter, here `z`." },
      ],
      accept: ["zazozon ewel zahelan vowurol."],
      reject: [],
    },

    // ---- reservation rows (§ Role-letter structure of unassigned-reserved.md) ----
    // `sameRoleSides` is ruled by the `allowed` row of hooks/discourse.ts; this row is its hand entry.
    {
      id: "reserved.sameRoleSides",
      shape: "word",
      rejection: "sameRoleSides",
      status: "closed",
      decision: "D-66",
      advice: "Put a phrase of B's role on each side of the word; a lone listed word is the root's own citation (`abam.`).",
      site: "same-role-words.md#before-and-after",
      accept: ["zazozon abam zahelan vowurol.", "abam."],
      reject: [
        "zazozon abam vowurol.",
        "zazozon abam.",
        "abam zahelan zazozon vowurol.",
        "yel abam zahelan zazozon vowurol.",
        "zazozon vowurol xal abam zahelan vowurol.",
      ],
    },
    // A same-role word given the hook job `extraNoun`, `genitive` or `stray`, or followed by `/b/` (`enforceSameRoleWord`,
    // enforce-structure.ts, from `enforceUnitList`): no slot field holds the job the hook-job pass gave the word.
    {
      id: "reserved.sameRoleExtraNoun",
      shape: "predicate",
      rejection: "sameRoleExtraNoun",
      predicate: "enforceSameRoleWord",
      status: "closed",
      decision: "D-66",
      advice: "A landmark goes on the `/h/` relation (`habam blahelan`).",
      site: "same-role-words.md#before-and-after",
      accept: ["zazozon vowurol habam blahelan."],
      reject: ["zazozon vowurol abam bahelan.", "bazozon abam bahelan.", "zazozon vowurol ewem bahelan."],
    },
    // A same-role form of a relation word other than the four: the root's citation in a clause, a questions-family id.
    {
      id: "reserved.sameRoleOtherRelation",
      shape: "word",
      rejection: "citationInClause",
      status: "closed",
      decision: "D-67",
      site: "same-role-words.md#before-and-after",
      accept: [],
      reject: [
        { text: "zazozon vowurol ahom vezuvel.", rejection: "citationInClause" },
        { text: "zazozon arum zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon anem zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon ezem zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon edam zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon eham zahelan vowurol.", rejection: "citationInClause" },
      ],
    },
    // **-n** / **-r** on a same-role root in a sentence that has a clause (`enforceSameRoleEndings`, enforce-word.ts): no
    // field holds *the sentence has a clause*, and no set holds the four same-role roots.
    {
      id: "reserved.sameRoleEnding",
      shape: "predicate",
      rejection: "sameRoleEnding",
      predicate: "enforceSameRoleEndings",
      status: "open",
      note: "No reading yet: **-m** is open and **-l** closed.",
      site: "same-role-words.md#before-and-after",
      accept: ["aban.", "ewer."],
      reject: [
        "zazozon aban zahelan vowurol.",
        "zazozon ewer zahelan vowurol.",
        "zazozon alan zahelan vowurol.",
        "zazozon eror zahelan vowurol.",
        "zazozon ewen zalazun vowurol.",
      ],
    },
  ],
  prose: {
    judged: ["same-role-words.md"],
    noise: [
      { anchor: "same-role-words.md#same-role-words", quote: "`-m` says B may not be the only one (*and maybe others*).", why: "the meaning of the open ending, not a rule of form" },
      { anchor: "same-role-words.md#before-and-after", quote: "Both of these end in `-m`, so Ahelan may not be the only one Azozon walks ahead of or behind.", why: "the meaning of the open ending in the examples" },
      { anchor: "same-role-words.md#before-and-after", quote: "With `-l`, Ahelan is the only one:", why: "the meaning of the closed ending in the examples" },
      { anchor: "same-role-words.md#before-and-after", quote: "`zazozon zahelan zaol` lists every member in order (*Azozon, then Ahelan*).", why: "a compare-with on rank joins, taught on their own page" },
      { anchor: "same-role-words.md#before-and-after", quote: "`zazozon abam zahelan` relates only the two, with Ahelan as the background.", why: "the meaning of `abam` against the joins, not a rule of form" },
      { anchor: "same-role-words.md#same-role-while", quote: "With `-l`, `erol` keeps the reading of *while* and adds that B is the whole of it: A happens during B and at no other time.", why: "the meaning of `erol`, not a rule of form" },
      { anchor: "same-role-words.md#same-role-while", quote: "English says *only while*.", why: "the English for `erol`" },
      { anchor: "same-role-words.md#same-role-while", quote: "With `erom`, the walking may not be the only time Azozon talks.", why: "the meaning of `erom` in the example" },
      { anchor: "same-role-words.md#same-role-while", quote: "The *while* hinge `herol` is *during B and at no other time* (`zazozon vowurol herol blozulul.` *Azozon walks only while the thunderstorm lasts.*).", why: "a compare-with on a closed hinge, a word of causation/because.ts" },
      { anchor: "same-role-words.md#same-role-while", quote: "Closing *if* keeps *enough* and adds *no other route*, so `thohel` is *if and only if*.", why: "a compare-with on a closed hinge, a word of another family" },
      { anchor: "same-role-words.md#same-role-while", quote: "A condition that is only needed, English *only if*, is `thebem`.", why: "a compare-with on a hinge, a word of another family" },
      { anchor: "same-role-words.md#intermediate-english-to-ageben", quote: "*Alazun claps only while walking.*", why: "an exercise prompt in English" },
      { anchor: "same-role-words.md#intermediate-ageben-to-english", quote: "(Alazun alone, no others)", why: "an answer's gloss" },
      { anchor: "same-role-words.md#intermediate-pick-one", quote: "*Azozon sings only while dancing.*", why: "an exercise prompt in English" },
      { anchor: "same-role-words.md#intermediate-pick-one", quote: "*Only while* says dancing is the whole of it, so the word takes **-l**; with **-m**, Azozon might also sing at other times.", why: "a practice answer's meaning, not a rule of form" },
      { anchor: "same-role-words.md#intermediate-what-changes", quote: "The **-m** form leaves room for others besides Azozon; the **-l** form says Azozon is the only one.", why: "a practice answer's meaning, not a rule of form" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
