// The rows of causation.md and cause.md (the causation family): if, only if, iff and CAUSE; what the engines do today
// (filled in P2 of grammar-tables-spans-causation).
//
// The hinge family row, with its forms `overlay:clause_hinge:th`, `:g` and `overlay:cause:th`, `:w`, and the solver
// pairs over MAY, are in hinge.ts. Here: one word row per hinge overlay these pages anchor, reading the family row's
// form keys. `overlay.ewum.g` is anchored on because-and-iff.md, so its row is not here.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/causation/core.ts",
  constructions: [
    // ---- if (causation.md#if) ----
    {
      id: "overlay.ohem.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ohem" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      // The realizer writes a hinge and its condition after the outcome (`placeHinges`, frames-hinge.ts); a hinge cited with
      // no condition (a table cell) is written bare (`hingeGloss`).
      prefer: { preferSlot: "hinges", realize: "hingeGloss" },
      solve: [
        {
          fn: "hinge",
          rules: [
            { head: "holds(if(c(Id), o(Id)))", body: ["on(Id)"], kind: "holds" },
            { head: "holds(Out)", body: ["holds(if(c(Id), o(Id)))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
            { head: "holds(neg(Cond))", body: ["holds(if(c(Id), o(Id)))", "fits(P, o(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
          ],
          table: {
            row: 5,
            title: "If: the outcome holds whenever the condition does; the condition is not claimed. The conditional is a claim term (R4e-1)",
            keys: "`overlay:clause_hinge:th`, `overlay:clause_hinge:g` (frame:hinge)",
            anchors: "`causation.md#if`, `stand-in-vowels.md#stand-in`",
            program: "`holds(if(c(Id), o(Id))) :- on(Id).` (`neg(o(Id))` for a denied outcome), then `holds(Out) :- holds(if(c(Id), o(Id))), fits(c(Id), P), holds(P), on(Id).` and back, `holds(neg(Cond)) :- holds(if(c(Id), o(Id))), fits(P, o(Id)), holds(neg(P)), on(Id).` Each rule's twins add `used(Id, Out, if(c(Id), o(Id)))`, so *why* walks through the conditional. *Unless* (`thohem blurl`, the hinge's stand-in on `u`): the sentence after `blurl` is the condition that must not hold, so the term is `if(neg(c(Id)), o(Id))`, the outcome's rule takes the condition's pair swapped, `holds(Out) :- holds(if(neg(c(Id)), o(Id))), fits(P, c(Id)), holds(neg(P)), on(Id).`, and the back rule gives the condition, `holds(Cond) :- …, fits(P, o(Id)), holds(neg(P)), on(Id).` An *unless* meets only another *unless* (R4e-2), and MAY inside its condition has no row",
          },
        },
        {
          fn: "hinge",
          rules: [{ head: "holds(T[X])", body: ["holds(T)", "holds(isa(X, K))", "on(Id)"], kind: "holds" }],
          table: {
            row: 22,
            title: "A hinge on a closed universal: each stated member's conditional (R4b-16, R4b-17, R4e decision 2)",
            keys: "`binder` × `hinge` pair row",
            anchors: "`usually-vs-must.md#how-things-work`",
            program: "The template term `holds(if(c(Id), o(Id))) :- on(Id).`, a member term `holds(if(c(Id, X), o(Id, X))) :- holds(if(c(Id), o(Id))), holds(isa(X, K)), on(Id).`, and rows 5 to 7 per member, each body with the member term and `holds(isa(X, K))` over the slots `c(Id, X)` / `o(Id, X)`: `holds(T[X]) :- holds(if(c(Id, X), o(Id, X))), holds(isa(X, K)), fits(c(Id, X), P), holds(P), on(Id).` and back, `holds(neg(C[X])) :- …, fits(P, o(Id, X)), holds(neg(P)), on(Id).` A `-r` pronoun in the condition that resumes the kind (`zual gogozel vezuvel thohem blarl zogozer guzemel.`) is `X`, and its anaphor link is used. The slots' `fits` facts, and each member conditional (for R4e-2's pairs), are built for each member M the log states of the kind, `isa(M, K)`. *Iff* (`thewum`, a definition, `zual geyel gwozeduyol thewum blarl zeyer veduyol.`) gives all four rules each way. A question about one member's conditional (`zazozon vezuvel thohem blarl zazozon guzemel.`) meets the member term",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "causation.md#if", quote: "Here the outcome is an event, so the hinge comes after the verb and takes `/th/`: **`thohem`**." },
        { anchor: "causation.md#if", quote: "The usual order is the outcome first, then the *if* [hinge](dependents.md#hinges) (root **`ohe`**), then the condition as the `bl-` word right after it, the same pair you wrote for *despite Alazun* (`thezem blalazun`)." },
        { anchor: "causation.md#if", quote: "A pair with a `bl-` noun may also come first, before the outcome, and the sentence means the same (`thohem blerulal zazozon vowurol.`)." },
        { anchor: "causation.md#if", quote: "*if* = hinge root `ohe`: usually outcome first, then the hinge + its `bl-` word (the condition), kept together; a pair with a `bl-` noun may also come first, same reading (`thohem blerulal zazozon vowurol.`); only `thohem blarl` stays last, its sentence following." },
        { anchor: "causation.md#if", quote: "Put it first to make the outcome only a guess (*if Azozon walks, maybe Alazun sits*)." },
        { anchor: "causation.md#if", quote: "The *if* pair [stays last](clause.md#which-covers-which), so MAY covers the whole sentence: you claim neither the walking nor the sitting, only that the sitting could follow from the walking." },
        { anchor: "causation.md#if", quote: "Condition is enough for the outcome; not claimed true; no claim how it leads there; other routes stay open." },
        { anchor: "causation.md#if", quote: "`/th/` `thohem` after a verb (`zazozon vowurol thohem blerulal.`)" },
        { anchor: "causation.md#if", quote: "Whole-sentence condition → `thohem blarl` + the next sentence (`zalazun vehohel thohem blarl zazozon vowurol.`)." },
        { anchor: "causation.md#if", quote: "MAY first covers the whole sentence, since the *if* pair stays last (clause#which-covers-which): neither part claimed, only that the outcome could follow (`thomam zalazun vehohel thohem blarl zazozon vowurol.`); MAY inside the condition = the outcome holds whenever the condition could be so." },
        { anchor: "causation.md#if", quote: "Question + *if* asks whether the condition is enough, not whether either part holds (`yel zazozon vowurol thohem blerulal.`)." },
        { anchor: "universals-domains.md#not-every", quote: "In the sentence after `blarl` on a general claim, a resume of the kind = the same member, one at a time." },
      ],
      accept: [
        { text: "zazozon vowurol thohem blerulal.", teach: true },
        { text: "thohem blerulal zazozon vowurol.", teach: true },
        { text: "zalazun vehohel thohem blarl zazozon vowurol.", teach: true },
        { text: "thomam zalazun vehohel thohem blarl zazozon vowurol.", teach: true },
        { text: "zalazun vehohel thohem blarl zazozon thomam vowurol.", teach: true },
        { text: "yol vowurol thohem blarl zalazun vehohel.", teach: true },
        { text: "yel zazozon vowurol thohem blerulal.", teach: true },
        { text: "thohem", teach: true },
        { text: "zual gogozel vezuvel thohem blarl zogozer guzemel.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon vowurol thohem blerulal.", "zazozon vowurol thebem blerulal."],
        ["zazozon vowurol thohem blerulal.", "zazozon vowurol thewum blerulal."],
        ["zazozon vowurol thohem blerulal.", "zazozon vowurol thahum blerulal."],
        ["thomam zalazun vehohel thohem blarl zazozon vowurol.", "zalazun vehohel thohem blarl zazozon thomam vowurol."],
      ],
    },
    {
      id: "overlay.ohem.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ohem" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      solve: {
        fn: "nounHinge",
        table: {
          row: 20,
          title: "A noun outcome under a `/ɡ/` hinge: *there is X if there is Y*",
          keys: "`overlay:clause_hinge:g` (frame:hinge, on a noun)",
          anchors: "`causation.md#if`",
          program: "The outcome is the existence claim `isa(nm(Id, z), K)`, the condition `isa(nm(Id, bl), K2)`, each matched as `zerulal.` is. *If*: row 5's term and forward rule, no back rule (the encoding has no denied existence term); *only if*: the term and the back rule only; *iff*: both. *Because* (`gahum`): row 10 with both `isa` claims and `cause(..)`. A name as the outcome (`zazozon gohem blerulal.`) stays left",
        },
      },
      status: "allowed",
      cite: [{ anchor: "causation.md#if", quote: "When the outcome is a noun, as in a sentence with no verb, the hinge takes `/ɡ/`: **`gohem`**." }, { anchor: "causation.md#if", quote: "`/ɡ/` `gohem` when the outcome is a noun (as with no verb) = a claim about that noun, *there is X if there is Y* (`zerulal gohem blugalal.`)." }],
      accept: [{ text: "zerulal gohem blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gohem blugalal.", "zerulal gebem blugalal."]],
    },
    // ---- only if, and if and only if (causation.md#only-if) ----
    {
      id: "overlay.ebem.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ebem" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      solve: {
        fn: "hinge",
        rules: [
          { head: "holds(onlyif(c(Id), o(Id)))", body: ["on(Id)"], kind: "holds" },
          { head: "holds(neg(Out))", body: ["holds(onlyif(c(Id), o(Id)))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
          { head: "holds(Cond)", body: ["holds(onlyif(c(Id), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        ],
        table: {
          row: 6,
          title: "Only if: the outcome cannot hold without the condition",
          keys: "as row 5",
          anchors: "`causation.md#only-if`",
          program: "`holds(onlyif(c(Id), o(Id))) :- on(Id).`, then `holds(neg(Out)) :- holds(onlyif(c(Id), o(Id))), fits(P, c(Id)), holds(neg(P)), on(Id).` and back, `holds(Cond) :- holds(onlyif(c(Id), o(Id))), fits(o(Id), P), holds(P), on(Id).` A separate name, so a stated *needs* never answers a question about *enough*",
        },
      },
      status: "allowed",
      cite: [{ anchor: "causation.md#only-if", quote: "The shape is the same as for *if*, with the *only if* hinge (root **`ebe`**): **`thebem`** after a verb, **`gebem`** after a noun." }, { anchor: "causation.md#only-if", quote: "*only if* / *needs* = hinge root `ebe`, same shape as *if*: `thebem` after a verb, `gebem` after a noun (`zerulal gebem blugalal.` = there is rain only if there are clouds), `thebem blarl` + the next sentence for a whole-sentence condition." }, { anchor: "causation.md#only-if", quote: "The outcome cannot hold without the condition; other things may also be required; condition not claimed true." }, { anchor: "causation.md#only-if", quote: "Contrast, hinge alone changed: `zazozon vowurol thohem blerulal.` (rain is enough; other routes open) vs `zazozon vowurol thebem blerulal.` (no walk without rain; rain alone may not be enough) vs `zazozon vowurol thewum blerulal.` (both)." }],
      accept: [{ text: "zazozon vowurol thebem blerulal.", teach: true }, "zazozon vowurol thebem blarl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thebem blerulal.", "zazozon vowurol thohem blerulal."]],
    },
    {
      id: "overlay.ebem.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ebem" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: [
        { anchor: "causation.md#only-if", quote: "After a noun with no verb, the hinge is `gebem`:" },
        { anchor: "causation.md#only-if", quote: "The shape is the same as for *if*, with the *only if* hinge (root **`ebe`**): **`thebem`** after a verb, **`gebem`** after a noun." },
        { anchor: "causation.md#only-if", quote: "`gebem` after a noun (`zerulal gebem blugalal.` = there is rain only if there are clouds)" },
      ],
      accept: [{ text: "zerulal gebem blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gebem blugalal.", "zerulal gohem blugalal."]],
    },
    {
      id: "overlay.ewum.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ewum" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      solve: {
        fn: "hinge",
        rules: [
          { head: "holds(iff(c(Id), o(Id)))", body: ["on(Id)"], kind: "holds" },
          { head: "holds(Out)", body: ["holds(iff(c(Id), o(Id)))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
          { head: "holds(neg(Cond))", body: ["holds(iff(c(Id), o(Id)))", "fits(P, o(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
          { head: "holds(neg(Out))", body: ["holds(iff(c(Id), o(Id)))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
          { head: "holds(Cond)", body: ["holds(iff(c(Id), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        ],
        table: {
          row: 7,
          title: "Iff",
          keys: "as row 5 (`thewum`)",
          anchors: "`causation.md#only-if`",
          program: "`holds(iff(c(Id), o(Id))) :- on(Id).` and the rules of rows 5 and 6 with `holds(iff(c(Id), o(Id)))` in their body",
        },
      },
      status: "allowed",
      cite: [{ anchor: "causation.md#only-if", quote: "Use the hinge **`thewum`** (root **`ewu`**) in the same place." }, { anchor: "causation.md#only-if", quote: "*If and only if* = `thewum` (root `ewu`), or `thewum blarl` + the next sentence; condition not claimed true." }],
      accept: [{ text: "zazozon vowurol thewum blerulal.", teach: true }, "zazozon vowurol thewum blarl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thewum blerulal.", "zazozon vowurol thebem blerulal."]],
    },
    // ---- CAUSE (cause.md#mechanism, #make) ----
    {
      id: "overlay.ewom.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.cause", root: "ewom" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:cause:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "cause.md#mechanism", quote: "To say the condition is also the mechanism, add the stance word **`thewom`** (CAUSE, root **`ewo`**) right before the hinge." },
        { anchor: "cause.md#make", quote: "Put the one who makes it happen, the causer, in a `bl-` word right after `thewom`, with no hinge." },
        { anchor: "cause.md#cause-sitting", quote: "With no hinge and a `bl-` word after it, it names the one who makes someone else act." },
      ],
      accept: [
        { text: "zalazun vobuvul thewom thahum blavulul.", teach: true },
        "zazozon vowurol thewom thahum blarl zalazun vezuvel.",
        { text: "zazozon vowurol thewom thohem blerulal.", teach: true },
        { text: "zalazun vezuyol thewom blazozon.", teach: true },
        { text: "zuwovol vezohul thewom thahum blalazun.", teach: true },
      ],
      reject: [],
      differ: [
        ["zalazun vobuvul thewom thahum blavulul.", "zalazun vobuvul thahum blavulul."],
        ["zalazun vezuyol thewom blazozon.", "zazozon vezuyol thewom blalazun."],
      ],
    },
    {
      id: "overlay.ewom.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.cause", root: "ewom" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:cause:w", reach: "adjective" },
      status: "allowed",
      cite: [
        { anchor: "cause.md#mechanism", quote: "CAUSE also has a `/w/` form, `wewom`, which goes right before an adjective." },
        { anchor: "cause.md#mechanism", quote: "There it [applies only to that adjective](/clause#which-covers-which): the mechanism produces that one property." },
      ],
      accept: [{ text: "zazozon wewom gelunem vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon wewom gelunem vowurol.", "zazozon gelunem vowurol."]],
    },
  ],
  prose: {
    judged: ["causation.md", "cause.md"],
    noise: [
      // causation.md
      { anchor: "causation.md#causation", quote: "English *if*, *only if*, and *if and only if* each tie a condition to an outcome.", why: "names the English words the page covers; no form is ruled out" },
      { anchor: "causation.md#if", quote: "That sentence sets no condition on the seeing.", why: "a reading claim about English *if* as *whether*, which `derl` (dependents.md) covers; no hinge form is ruled out" },
      { anchor: "causation.md#if", quote: "It says what Alazun sees, a yes-or-no question left open, and that's", why: "points to `derl`, which dependents.md owns; no hinge form is ruled out" },
      { anchor: "causation.md#only-if", quote: "English *only if* (or *needs*) says the outcome can't hold without the condition.", why: "describes the English words; the hinge's shape is the next sentence, which `overlay.ebem.th` quotes" },
      { anchor: "causation.md#only-if", quote: "English *if and only if* says both at once: the condition is enough, and the outcome needs it.", why: "describes the English words; the hinge is the next sentence, which `overlay.ewum.th` quotes" },
      { anchor: "causation.md#only-if", quote: "(cue: same root as `ewul` *lock-and-key*: each works only with the other)", why: "a memory cue for the root; no form is ruled out" },
      { anchor: "causation.md#beginner-english-to-ageben", quote: "*Ahelan sees a flower only if there is sun.*", why: "a practice prompt" },
      { anchor: "causation.md#beginner-english-to-ageben", quote: "z-Ahelan | d-flower | v-see | [th-only-if | bl-sun]", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-english-to-ageben", quote: "*There is a flower only if there is a seedling.*", why: "a practice prompt" },
      { anchor: "causation.md#beginner-english-to-ageben", quote: "z-flower | [g-only-if | bl-seedling]", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-english-to-ageben", quote: "*Azozon sings if and only if Ahelan sees a flower.*", why: "a practice prompt" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "z-Ahelan | d-bucket | v-find | [th-only-if | bl-rain]", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "*Ahelan finds a bucket only if it rains.*", why: "a practice answer's translation" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "z-seedling | [g-only-if | bl-bucket]", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "*There is a seedling only if there is a bucket.*", why: "a practice answer's translation" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "z-Alazun | v-sing | [th-only-if | bl-that-clause] | z-Ahelan | d-flower | v-see", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-ageben-to-english", quote: "*Alazun sings only if Ahelan sees a flower.*", why: "a practice answer's translation" },
      { anchor: "causation.md#beginner-fix-it", quote: "*Ahelan sings only if there is sun.*", why: "a practice prompt" },
      { anchor: "causation.md#beginner-fix-it", quote: "z-Ahelan | v-sing | [th-only-if | bl-sun]", why: "a practice answer's gloss" },
      { anchor: "causation.md#beginner-fix-it", quote: "*Whether* leaves a yes-or-no open as what Alazun sees, so it is **`derl`**.", why: "a practice answer pointing to `derl`, which dependents.md owns" },
      { anchor: "causation.md#beginner-fix-it", quote: "The outcome is a noun (there is a flower), so the hinge is **`gohem`**; **`thohem`** hangs it on an event, and this sentence has no verb.", why: "a practice answer; `overlay.ohem.g` states the `/ɡ/` hinge after a noun, and the engine rejects `zevelal thohem blerulal.` with the short-reply message (fill-ask-jobs.md#short-replies), no hinge id" },
      // cause.md
      { anchor: "cause.md#mechanism", quote: "The fire could be what produces it, or only the reason Alazun chooses to pour.", why: "a reading claim about plain `thahum`; no form is ruled out" },
      { anchor: "cause.md#mechanism", quote: "**Compare with:** *always* (`hual`) says the act holds at every time, with no trigger:", why: "a contrast with `hual`, which other pages own; no form is ruled out" },
      { anchor: "cause.md#mechanism", quote: "*Only when it rains* (`herulal hal`) says when the walking counts, not that rain produces it:", why: "a contrast with `herulal hal`, which other pages own; no form is ruled out" },
      { anchor: "cause.md#make", quote: "This reports the instruction only.", why: "a reading claim about the `dorl` stand-in, which stand-in-vowels.md owns; no form is ruled out" },
      { anchor: "cause.md#intermediate-fix-it", quote: "For *make*, the causer comes right after **`thewom`** with no hinge.", why: "a practice answer; `overlay.ewom.th` quotes the rule in #make, and the wrong form parses, an `accept` witness of that row" },
    ],
    pending: [
      { anchor: "causation.md#if", quote: "*If* doesn't say the condition is the only case where the outcome holds, so Azozon may walk on dry days too.", why: "a reading the solver gives (row 5: other routes stay open); no word row states a reading" },
      { anchor: "causation.md#if", quote: "A command or request makes no claim, so an *if* hinge on it limits the instruction instead: do this only in that case.", why: "the engine accepts `yol vowurol thohem blarl zalazun vehohel.`, and the solver reads a hinge on a command as `beyond` (solver.md); no field states the limited instruction" },
      { anchor: "causation.md#if", quote: "A yes-or-no question with an *if* hinge asks whether the condition is enough for the outcome:", why: "a reading the solver gives (row 19); no word row states a reading" },
      { anchor: "causation.md#only-if", quote: "With `thebem`, there's no walk without rain, but rain alone may not be enough, because other things may also be required.", why: "a reading the solver gives (rows 5 and 6); no word row states a reading" },
      { anchor: "causation.md#only-if", quote: "That rules out a walk on a dry day, and it rules out a rainy day with no walk.", why: "a reading the solver gives (row 7); no word row states a reading" },
    ],
  },
  summaries: {
    judged: ["causation.md"],
    noise: [
      { anchor: "causation.md#if", quote: "Noun `zohel` = a door.", why: "a lexicon gloss of the root as a noun; no form rule" },
      { anchor: "causation.md#if", quote: "Near misses: *if* meaning *whether* → `derl` (`zalazun vayebel derl zazozon vowurol.`); test: swap *whether* for *if*, same meaning → `derl`.", why: "advice on translating English *if* meaning *whether*, a pointer to `derl`, which dependents.md owns; no hinge form is ruled out" },
      { anchor: "causation.md#only-if", quote: "Choose by two questions: is the condition enough, and does the outcome need it.", why: "advice on choosing among the three hinges, whose readings their rows state; no form is ruled out" },
      { anchor: "causation.md#only-if", quote: "Noun `zebel` = a paper-roll.", why: "a lexicon gloss of the root as a noun; no form rule" },
    ],
    pending: [
      { anchor: "causation.md#if", quote: "Command or request + *if* limits the instruction to that case; the pair stays last (`yol vowurol thohem blarl zalazun vehohel.`).", why: "the evaluator runs it so (the *if* / *only if* row of `COMPOSES`, host.ts: the condition asked once, the act only on *yes*), but no row field states how a command composes with a hinge, and the solver leaves a command unread (`noRow edge:force`)" },
      { anchor: "causation.md#only-if", quote: "Command + `thebem blarl` reads as `thohem blarl` does: the condition is checked once, when the command is carried out, and nothing is done if it doesn't hold or can't be told; the two give the same instruction there, so either may be used (`yol vowurol thebem blarl zalazun vehohel.`).", why: "the evaluator runs both alike (one `COMPOSES` row in host.ts for *if* and *only if*: the condition asked once, the act only on *yes*), but no row field states how a command composes with a hinge; a `same` pair would fail, since the reader keeps each hinge's own sense" },
    ],
  },
} satisfies GrammarFile;
