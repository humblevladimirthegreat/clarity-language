// The rows of already-still-yet.md: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/residue/phase.ts",
  families: [
    {
      family: "phase",
      anchor: "already-still-yet.md#stage-of-change",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["say", "attitude", "sake", "intention", "ability", "residue", "occasion"] }],
      // The three forms of `FRAME_KEY_TABLE` (scope.ts): the `/h/` and `/th/` words reach the clause, the `/w/` word its adjective.
      forms: [
        { key: "overlay:phasal:h", reach: "clause", anchor: "already-still-yet.md#stage-of-change" },
        { key: "overlay:phasal:w", reach: "adjective", anchor: "already-still-yet.md#stage-of-change", note: "adjective reach" },
        { key: "overlay:phasal:th", reach: "clause", anchor: "already-still-yet.md#stage-of-change", inShortReply: "dropped" },
      ],
      boundaryColumn: "outerFrames",
      // A short reply keeps a frame unless its word is `/th/` (read-reply.ts `carries`): ALREADY, STILL and NO LONGER
      // carry, NOT YET drops.
      inShortReply: "carried",
      // The members the solver's pair rows tell apart, by gloss (the first whose id is the gloss or its first part):
      // *no longer* (`huvum`, `huvul` *never again*) and *paused* (`huvur`, gloss `no-longer.for-now`).
      members: [
        { id: "no-longer.for-now", anchor: "already-still-yet.md#stage-of-change" },
        { id: "no-longer", anchor: "already-still-yet.md#stage-of-change" },
      ],
      // No wrap and no composesWith: solver row 72 (`overlay.avem.h`) reads the phase word alone on its claim, and
      // beside another frame it has no row but *no longer* over a say word (below); the holder's and the seam's
      // pairs over it are `noRow` in holder.ts.
    },
  ],
  pairExceptions: [
    {
      // Row 6 (answer 2 of shared-interpretation): the say word repeated under *no longer* is data, the say term under
      // `nolonger(..)`, which withdraws an earlier say with the same source, part, reach, answer and ending (`stops` in
      // `SAY_RANK`). Say over phase has no row and withdraws nothing.
      over: "phase.no-longer",
      under: "say",
      rules: [{ head: "holds(nolonger(S))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "and so does the say repeated under `huvu-` (*no longer*, the phase word over the say word)" },
    },
    {
      // *Paused* (`huvur`) over a say word withdraws nothing: no row.
      over: "phase.no-longer.for-now",
      under: "say",
      rules: "noRow",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "say over phase, and `huvur` (*paused*), withdraw nothing" },
    },
  ],
  constructions: [
    // ---- the inventory (`lexicon-overlays.csv`, kind `phasal`): 12 sense forms, `/h/` on 9, `/th/` on 3, `/w/` on all 12 ----
    // The `/h/` and `/th/` rows are written one by one: a set row over `overlay.phasal` would also write `overlay.elo*.h`
    // (rejected, `retiredNotYet`) and `overlay.ave*.th` and the like (plain `/th/` lexicon roots: `thavem` is
    // *th-emergence*), and a set row takes no subset of its set's members.
    {
      id: "overlay.avel.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "avel" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-l` is not expected to change back" },
      ],
      accept: ["zazozon havel vowurol.", { text: "zalazun havel vudurul.", teach: true }],
      reject: [],
      differ: [["zazozon havel vowurol.", "zazozon havem vowurol."], ["zazozon havel vowurol.", "zazozon hawul vowurol."]],
    },
    {
      id: "overlay.avem.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "avem" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      // Row 72 serves every phase word: the nine `/h/` rows, the three `/th/` rows and the word on `/w/`
      // (`overlay.phasal.w`), whose adjective detail takes the stage's term.
      solve: {
        fn: "phaseOf",
        rules: [
          { head: "holds(already(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "already" },
          { head: "holds(still(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "still" },
          { head: "holds(nolonger(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "nolonger" },
          { head: "holds(notyet(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "notyet" },
        ],
        table: {
          row: 72,
          title: "The phase frame: already, still, no longer, not yet",
          keys: "`overlay:phasal:h`, `overlay:phasal:th` (frame:phase) as the reading's only frame, or under a channel of your own (row 30); `overlay:phasal:w` on an adjective detail",
          anchors: "`already-still-yet.md#stage-of-change`",
          program: "*Already* and *still*: row 1's `holds(T) :- on(Id).`, the claim, and `holds(already(T)) :- on(Id).` or `holds(still(T)) :- on(Id).` beside it (`zazozon havem vowurol.`: `owuro(z(azozo))` and `already(owuro(z(azozo)))`), so *does Azozon walk?* is *yes*. *No longer*: `holds(nolonger(T)) :- on(Id).` and no `holds(T)`, as row 68's `former(T)` (`zazozon huvum vowurol.`: *does Azozon walk?* is *unknown*): the state held and has stopped, so it denies no earlier claim of it. *Not yet*: the change has not come, so the claim is denied, row 2's `holds(neg(T)) :- on(Id).`, with `holds(notyet(T)) :- on(Id).` beside it (`zazozon thelom vowurol.`: *does Azozon walk?* is *no*), and it clashes with a claim of the event. A question with one of the words is asked inside its stage's term, so *is Azozon still walking?* is *unknown* after `zazozon havem vowurol.`, and after the plain claim. The ending (`havel`, `haver`, `thelor`) grades how settled the stage is and is no part of the term. On `/w/` before an adjective of a role's noun the stage grades the adjective's detail, `still(Adj)` (`zazozon dogozel wawum guzemel vayebel.`: `dt(\"slot:adj\",still(\"guzemel\"))`), and `match()` keeps an adjective that is not yet or no longer so from answering a question about the plain adjective, and a plain adjective from answering one about a stage. A channel of your own that covers the word, stated or carried, goes to the notes as row 30's does. A say word under *no longer* is row 6's. Any other frame beside the word (MAY, a holder, a restrictor as in *has ever*), a carried holder or supposition, an ability vowel, a list claim, and the `/w/` word before a verbless claim's predicate adjective stay left",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-m` could change back" },
        // *Already* over a restrictor, by text order: with `har` it is *has ever*, and with `hal` *has never so far*
        // (the plain *has never* is `hal` alone).
        { anchor: "already-still-yet.md#ever-never", quote: "For *has ever*, use *already* `havem` with *sometimes* `har`" },
        { anchor: "already-still-yet.md#ever-never", quote: "`havem` with `hal` also works, and adds *so far*" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`/h/`: `havem` *already* (the change has happened)" },
        { anchor: "already-still-yet.md#ever-never", quote: "*has ever* = `havem` *already* + `har` *sometimes*" },
        { anchor: "already-still-yet.md#ever-never", quote: "`havem` + `hal` also works and adds *so far*" },
      ],
      accept: [{ text: "zazozon havem vowurol.", teach: true }, { text: "zalazun havem vudurul.", teach: true }, { text: "zazozon havem vazuvol har.", teach: true }, { text: "zazozon havem vazuvol hal.", teach: true }],
      reject: [],
      differ: [["zazozon havem vowurol.", "zazozon haver vowurol."], ["zazozon havem vowurol.", "zazozon hawum vowurol."], ["zazozon havem vowurol.", "zazozon huvum vowurol."]],
    },
    {
      id: "overlay.aver.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "aver" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-r` holds only for now: it is likely to change back soon" },
      ],
      accept: ["zazozon haver vowurol.", { text: "zalazun haver vudurul.", teach: true }],
      reject: [],
      differ: [["zazozon haver vowurol.", "zazozon havel vowurol."], ["zazozon haver vowurol.", "zazozon hawur vowurol."]],
    },
    {
      id: "overlay.awul.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "awul" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" },
      ],
      accept: [{ text: "zazozon hawul vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon hawul vowurol.", "zazozon hawum vowurol."], ["zazozon hawul vowurol.", "zazozon huvul vowurol."]],
    },
    {
      id: "overlay.awum.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "awum" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." }, { anchor: "already-still-yet.md#stage-of-change", quote: "`hawum` *still* (the state goes on)" }],
      accept: [{ text: "zazozon hawum vowurol.", teach: true }, { text: "zazozon hawum dogozel guzemel vayebel.", teach: true }],
      reject: [],
      differ: [["zazozon hawum vowurol.", "zazozon hawur vowurol."], ["zazozon hawum vowurol.", "zazozon huvum vowurol."]],
    },
    {
      id: "overlay.awur.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "awur" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" },
      ],
      accept: [{ text: "zazozon hawur vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon hawur vowurol.", "zazozon hawul vowurol."], ["zazozon hawur vowurol.", "zazozon huvur vowurol."]],
    },
    {
      id: "overlay.uvul.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "uvul" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" },
      ],
      accept: [{ text: "zazozon huvul vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon huvul vowurol.", "zazozon huvum vowurol."], ["zazozon huvul vowurol.", "zazozon huvur vowurol."]],
    },
    {
      id: "overlay.uvum.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "uvum" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." }, { anchor: "already-still-yet.md#stage-of-change", quote: "`huvum` *no longer* (the state has stopped)" }],
      accept: ["zazozon huvum vowurol.", { text: "zazozon huvum vowurol el blohahal.", teach: true }],
      reject: [],
      differ: [["zazozon huvum vowurol.", "zazozon huvur vowurol."]],
    },
    {
      id: "overlay.uvur.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.phasal", root: "uvur" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" },
      ],
      accept: [{ text: "zazozon huvur vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon huvur vowurol.", "zazozon havem vowurol."]],
    },
    {
      id: "overlay.elol.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.phasal", root: "elol" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-l` is sure to come" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`thelol` sure to come" },
      ],
      accept: ["zazozon thelol vowurol.", { text: "zalazun thelol vudurul.", teach: true }],
      reject: [],
      differ: [["zazozon thelol vowurol.", "zazozon thelom vowurol."], ["zazozon thelol vowurol.", "zazozon thelor vowurol."]],
    },
    {
      id: "overlay.elom.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.phasal", root: "elom" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-m` is expected" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`/th/` stance word, like MAY: `thelom` *not yet* (the change is expected but has not come)" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`thelom` expected, or firmness unsaid" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "MAY in front of *not yet* = not sure the change has still not come" },
      ],
      accept: [{ text: "zazozon thelom vowurol.", teach: true }, { text: "zalazun thomam thelom vudurul.", teach: true }],
      reject: [],
      differ: [["zazozon thelom vowurol.", "zazozon thelor vowurol."], ["zazozon thelom vowurol.", "zazozon havem vowurol."]],
    },
    {
      id: "overlay.elor.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.phasal", root: "elor" }],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-r` may never come" },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`thelor` may never come" },
      ],
      accept: [{ text: "zazozon thelor vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon thelor vowurol.", "zazozon huvum vowurol."]],
    },
    {
      // One row per member (`overlay.avel.w` … `overlay.uvur.w`): the same word under `/w/`, right before its adjective.
      // The placement is the general `/w/` rule of clause.md#adjective-detail-w, not a rule of this page.
      id: "overlay.phasal.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.phasal" }],
      eachMember: true,
      memberId: "overlay.{member}.w",
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:w", reach: "adjective" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "The other three words, *already*, *not yet*, and *no longer*, work the same way." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "Only one `/ɡ/` adjective is still / no longer so → the same word on `/w/` immediately before it, `w` in place of the word's own role letter" },
      ],
      accept: ["zazozon dogozel w{member} guzemel vayebel.", { text: "zazozon dogozel wawum guzemel vayebel.", teach: true }],
      reject: [],
      // each member against every other
      differ: [["zazozon dogozel w{member} guzemel vayebel.", "zazozon dogozel w{other} guzemel vayebel."]],
    },

    // ---- reservation ----
    {
      // `/h/` on the seedling root (`CLOSED.seedling`, closed-roots.ts), any ending but `-n` (`helon` is the name h-Elon).
      id: "retiredNotYet",
      shape: "word",
      rejection: "retiredNotYet",
      slots: [{ letters: ["h"], root: "elo", notEndings: ["n"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-76",
      advice: "NOT YET is `/th/`: `thelom` (`zazozon thelom vowurol.`).",
      message: "/h/ on the seedling root is not NOT YET: it waits on an expectation, which is in a mind, so NOT YET is a /th/ stance (`thelom`); someone else's expectation goes through a holder",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." }, { anchor: "already-still-yet.md#stage-of-change", quote: "`/th/` stance word, like MAY: `thelom` *not yet*" }],
      accept: [{ text: "zazozon thelom vowurol.", teach: true }, "zazozon helon vowurol."],
      reject: ["zazozon helom vowurol.", "zazozon helol vowurol.", "zazozon helor vowurol."],
    },
  ],
  prose: {
    judged: ["already-still-yet.md"],
    noise: [
      { anchor: "already-still-yet.md#already-still-not-yet-no-longer", quote: "You say how far a change has come by now with four words, for *already*, *still*, *not yet*, and *no longer*.", why: "names the four words; no form is ruled out" },
      { anchor: "already-still-yet.md#stage-of-change", quote: "English *already*, *still*, *not yet*, and *no longer* don't place an event in time", why: "a reading claim about English; no form is ruled out" },
      { anchor: "already-still-yet.md#already-still-not-yet-no-longer", quote: "For *has ever*, you pair *already* with *sometimes*; for *has never*, *never* alone is enough.", why: "advice on the plain form: `havem` with `hal` is allowed too (`overlay.avem.h` accepts `zazozon havem vazuvol hal.`); no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "English *has ever* and *has never* are about whether something happened at least once, at no particular time.", why: "a reading claim about English; no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "For *has never*, `hal` (*never*) alone is the plain form.", why: "advice on the plain form: `havem` with `hal` is allowed too (`overlay.avem.h` accepts `zazozon havem vazuvol hal.`); no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "**Compare with:** [`huvul`](#stage-of-change) *never again*.", why: "a pointer to the `huvul` row; no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "`zazozon huvul vowurol.` says Azozon walked until a change and won't again; `zazozon vowurol hal.` (*never*) says there's no time Azozon walks, before or after.", why: "two readings compared; no form is ruled out" },
      { anchor: "already-still-yet.md#beginner-english-to-ageben", quote: "z-Azozon | h-no-longer | v-walk | [at | bl-school]", why: "a practice answer's gloss line; *no longer* is a gloss" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["already-still-yet.md"],
    noise: [
      { anchor: "already-still-yet.md#stage-of-change", quote: "four words compare now with a change; no tense.", why: "what the four words mean (now against a change, not a time); no form is ruled out" },
      { anchor: "already-still-yet.md#stage-of-change", quote: "Cue: each root pictures the stage the change is at.", why: "a memory cue for the roots; no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "*Has never* = bare `hal` *never* alone, the plain form", why: "advice on the plain form: `havem` with `hal` is allowed too (`overlay.avem.h` accepts `zazozon havem vazuvol hal.`); no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "Without `havem`, `har` = plain *sometimes*", why: "the plain reading of `har` (restrictors.md) and two readings compared (`huvul` against `hal`); no form is ruled out" },
    ],
    pending: [
      { anchor: "already-still-yet.md#stage-of-change", quote: "The same act commanded again with `huvum` ends a standing order", why: "the interpreter ends the order (host.ts `COMPOSES`: `withdraws` on a command's *no longer* frame), but no grammar row field states a standing order or its withdrawal" },
    ],
  },
} satisfies GrammarFile;
