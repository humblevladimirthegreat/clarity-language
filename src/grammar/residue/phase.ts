// The rows of already-still-yet.md: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/residue/phase.ts",
  families: [
    {
      family: "phase",
      anchor: "already-still-yet.md#stage-of-change",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["say", "attitude", "sake", "intention", "ability", "residue", "occasion"] }],
      // The three forms of `FRAME_KEY_TABLE` (scope.ts): the `/h/` and `/th/` words reach the clause, the `/w/` word its adjective.
      forms: [
        { key: "overlay:phasal:adverb", reach: "clause", anchor: "already-still-yet.md#stage-of-change" },
        { key: "overlay:phasal:nextDescriber", reach: "adjective", anchor: "already-still-yet.md#stage-of-change", note: "adjective reach" },
        { key: "overlay:phasal:stance", reach: "clause", anchor: "already-still-yet.md#stage-of-change", inShortReply: "dropped" },
      ],
      boundaryColumn: "outerFrames",
      // The members the solver's pair rows tell apart, by gloss (the first whose id is the gloss or its first part):
      // *no longer* (`huvum`, `huvul` *never again*) and *paused* (`huvur`, gloss `no-longer.for-now`).
      members: [
        { id: "no-longer.for-now", anchor: "already-still-yet.md#stage-of-change" },
        { id: "no-longer", anchor: "already-still-yet.md#stage-of-change" },
      ],
      // No wrap and no composesWith: solver row 72 (`overlay.already.adverb`) reads the phase word alone on its claim, and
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
      cite: { anchor: "solver.md#holders-and-say-words", quote: "A later say with the opposite answer and the same `Who`, `Part`, `Reach`, `Ending` and act withdraws the earlier one, whichever is the ban, and so does the say repeated under `huvu-` (*no longer*, the phase word over the say word); say over phase, and `huvur` (*paused*), withdraw nothing." },
    },
    {
      // *Paused* (`huvur`) over a say word withdraws nothing: no row.
      over: "phase.no-longer.for-now",
      under: "say",
      rules: "noRow",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "A later say with the opposite answer and the same `Who`, `Part`, `Reach`, `Ending` and act withdraws the earlier one, whichever is the ban, and so does the say repeated under `huvu-` (*no longer*, the phase word over the say word); say over phase, and `huvur` (*paused*), withdraw nothing." },
    },
  ],
  constructions: [
    // ---- the inventory (`lexicon-overlays.csv`, kind `phasal`): 12 sense forms, `/h/` on 9, `/th/` on 3, `/w/` on all 12 ----
    // The `/h/` and `/th/` rows are no `eachMember` set rows: one over `overlay.phasal` would also write `overlay.elo*.h`
    // (rejected, `retiredNotYet`) and `overlay.ave*.th` and the like (plain `/th/` lexicon roots: `thavem` is
    // *th-emergence*). They are folded groups (`members`, grammar-tables.md#rows), each naming its own members, beside
    // the rows that differ (`overlay.already.adverb`, with its `solve`, and `overlay.alreadyLasting.adverb` before it, kept in place).
    {
      id: "overlay.alreadyLasting.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.phasal", root: "alreadyLasting" }],
      hosted: [],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:adverb", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-l` is not expected to change back, `-m` could change back, and `-r` holds only for now: it is likely to change back soon." },
      ],
      accept: ["zazozon havel vowurol.", { text: "zalazun havel vudurul.", teach: true }],
      reject: [],
      differ: [["zazozon havel vowurol.", "zazozon havem vowurol."], ["zazozon havel vowurol.", "zazozon hawul vowurol."]],
    },
    {
      id: "overlay.already.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.phasal", root: "already" }],
      hosted: [],
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:adverb", reach: "clause" },
      // Row 72 serves every phase word: the nine `/h/` rows, the three `/th/` rows and the word on `/w/`
      // (`overlay.phasal.nextDescriber`), whose adjective detail takes the stage's term.
      solve: {
        fn: "phaseOf",
        rules: [
          { head: "holds(already(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "already" },
          { head: "holds(still(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "still" },
          { head: "holds(nolonger(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "nolonger" },
          { head: "holds(notyet(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "notyet" },
          // What holds always goes on, so it still holds.
          { head: "holds(still(T))", body: ["always(T)"], kind: "holds", trace: "stage", when: "goesOn" },
          { head: "holds(still(neg(T)))", body: ["never(T)"], kind: "holds", trace: "stage", when: "stillNot" },
          // What never happens has not stopped, nor held before (FORMER).
          { head: "clash(never(T))", body: ["never(T)", "holds(nolonger(T))"], kind: "clash", trace: "stage", when: "neverWas" },
          { head: "clash(never(P))", body: ["never(P)", "holds(nolonger(T))", "fits(P, T)"], kind: "clash", trace: "stage", when: "neverWas" },
          { head: "clash(never(T))", body: ["never(T)", "holds(former(T))"], kind: "clash", trace: "stage", when: "neverWas" },
          { head: "clash(never(P))", body: ["never(P)", "holds(former(T))", "fits(P, T)"], kind: "clash", trace: "stage", when: "neverWas" },
          // *No longer* after a claim of an earlier turn: the state has changed, so the claim lapses and does not clash.
          { head: "stopped(Id, T)", body: ["on(Id)"], kind: "marker", when: "stopped" },
          { head: "ended(P, J)", body: ["stopped(J, P)", "holds(P)"], kind: "marker", when: "lapse" },
          { head: "ended(P, J)", body: ["stopped(J, Q)", "holds(P)", "fits(Q, P)"], kind: "marker", when: "lapse" },
          { head: "restated(P, J)", body: ["ended(P, J)", "fired(I, P)", "turn(I, N)", "turn(J, M)", "N >= M"], kind: "marker", when: "lapse" },
          { head: "outdated(P, J)", body: ["ended(P, J)", "not restated(P, J)"], kind: "marker", when: "lapse" },
          { head: "lapsed(P)", body: ["outdated(P, J)"], kind: "marker", when: "lapse" },
          { head: "denied(Q, J)", body: ["stopped(J, T)", "fired(I, neg(Q))", "turn(I, N)", "turn(J, M)", "N < M"], kind: "marker", when: "lapse" },
          { head: "apart(P, P)", body: ["outdated(P, J)", "not denied(P, J)"], kind: "marker", when: "lapse" },
          { head: "apart(Q, P)", body: ["outdated(P, J)", "holds(neg(Q))", "fits(Q, P)", "not denied(Q, J)"], kind: "marker", when: "lapse" },
        ],
        table: {
          row: 72,
          title: "The phase frame: already, still, no longer, not yet",
          keys: "`overlay:phasal:adverb`, `overlay:phasal:stance` (frame:phase) as the reading's only frame, or under a channel of your own (row 30); `overlay:phasal:nextDescriber` on an adjective detail",
          anchors: "`already-still-yet.md#stage-of-change`",
          program: "*Already* and *still*: row 1's `holds(T) :- on(Id).`, the claim, and `holds(already(T)) :- on(Id).` or `holds(still(T)) :- on(Id).` beside it (`zazozon havem vowurol.`: `owuro(z(azozo))` and `already(owuro(z(azozo)))`), so *does Azozon walk?* is *yes*. *No longer*: the state held and has stopped, so it is not so now, row 2's `holds(neg(T)) :- on(Id).`, with `holds(nolonger(T)) :- on(Id).` beside it (`zazozon huvum vowurol.`: *does Azozon walk?* is *no*). A claim of an earlier turn that it stops lapses (`lapsed(P)`, over the log's `turn(Id, N)`): it stands, does not clash (`apart(Q, P)`), and answers no question about now; one of the same turn, or said again later, clashes. *Not yet*: the change has not come, so the claim is denied, row 2's `holds(neg(T)) :- on(Id).`, with `holds(notyet(T)) :- on(Id).` beside it (`zazozon thelom vowurol.`: *does Azozon walk?* is *no*), and it clashes with a claim of the event. A question with one of the words is asked for the claim or its denial and inside its stage's term, so *is Azozon still walking?* is *unknown* after `zazozon havem vowurol.`, and after the plain claim; after *always* it is *yes*, `holds(still(T)) :- always(T).` But *already* asks for the claim alone, since what is so has come: *has Azozon already walked?* is *yes* after the plain claim. So `havem` after a denied verb's join, which the denial reaches, adds nothing to the plain denial (`zazozon vowurol vul havem.`, *hasn't already walked*: row 2's `holds(neg(T)) :- on(Id).`), and *not yet* is not claimed, since no one is said to expect the walk. Over the whole clause, *already* and *still* are of the denial: row 2's `holds(neg(T)) :- on(Id).` for each denied verb, with `holds(already(neg(T))) :- on(Id).` or `holds(still(neg(T))) :- on(Id).` beside it (`zazozon hawum vowurol vul.`, *still doesn't walk*). *Never* gives the *still*: `holds(still(neg(T))) :- never(T).` *Never* leaves nothing to stop and no pattern that held, so `never(T)` clashes with `nolonger(T)` and with row 68's `former(T)`. The ending (`havel`, `haver`, `thelor`) grades how settled the stage is: row 100's mark, `settled(already)` or `passing(already)`, and no part of the term. On `/w/` before an adjective of a role's noun the stage grades the adjective's detail, `still(Adj)` (`zazozon dogozel wawum guzemel vayebel.`: `dt(\"slot:adj\",still(\"guzemel\"))`; on `-l` or `-r` the grade is around it, `settled(still(..))`), and `match()` keeps an adjective that is not yet or no longer so from answering a question about the plain adjective, and a plain adjective from answering one about a stage. A channel of your own that covers the word, stated or carried, goes to the notes as row 30's does. A say word under *no longer* is row 6's. Any other frame beside the word (MAY, a holder, a restrictor as in *has ever*), a carried holder or supposition, an ability vowel, a list claim but for those denied verbs, *no longer* and *not yet* over a denial, and *still* and *no longer* after a denied verb's join stay left. Before the one adjective a sentence says, the `/w/` word is read as the sentence's own (`solverForm`)",
        },
      },
      truth: [
        { says: "{A} {P} havem.", truth: { does: "P", who: "A" }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." } },
        { says: "{A} {P} vul havem.", truth: { not: { does: "P", who: "A" } }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." } },
        { says: "{A} havem {P} vul.", truth: { not: { does: "P", who: "A" } }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." } },
        // `{A} hawum {P} vul.` has none: the count's world has one earlier time, so a walk that stopped and a *still doesn't walk* since then, which can both be so, would rule each other out.
        { says: "{A} {P} hawum.", truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "A", when: "earlier" }] }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." } },
        { says: "{A} {P} huvum.", truth: { all: [{ does: "P", who: "A", when: "earlier" }, { not: { does: "P", who: "A" } }] }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." } },
        { says: "{A} {P} thelom.", truth: { all: [{ not: { does: "P", who: "A" } }, { fact: "expected", claim: { does: "P", who: "A" } }] }, cite: { anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "`-l` is not expected to change back, `-m` could change back, and `-r` holds only for now: it is likely to change back soon." },
        // *Already* over a restrictor, by text order: with `har` it is *has ever*, and with `hal` *has never so far*
        // (the plain *has never* is `hal` alone).
        { anchor: "already-still-yet.md#ever-never", quote: "For *has ever*, use *already* `havem` with *sometimes* `har`, the [restrictor](restrictors.md) for some occasion you aren't naming: the change has come, on some unnamed occasion." },
        { anchor: "already-still-yet.md#ever-never", quote: "`havem` with `hal` also works, and adds *so far*: by now it hasn't happened on any occasion, and it still might." },
      ],
      agentText: [
        { anchor: "already-still-yet.md#stage-of-change", says: "`/h/`: `havem` *already* (the change has happened), `hawum` *still* (the state goes on), `huvum` *no longer* (the state has stopped).", name: "already-change-has" },
        { anchor: "already-still-yet.md#stage-of-change", says: "Contrast set: `zazozon havem vowurol.`, `zazozon hawum vowurol.`, `zazozon thelom vowurol.` Ending = how settled the stage is, on the settled-to-passing scale: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, or you do not know (default); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} not expected to change back (`havel`, `hawul`, `huvul` *never again*); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only for now, likely to change back soon (`haver`, `hawur`, `huvur` *paused*).", name: "contrast-set-ending" },
        { anchor: "already-still-yet.md#ever-never", says: "*has ever* = `havem` *already* + `har` *sometimes*: the change has come, on some unnamed occasion (`zazozon havem vazuvol har.`).", name: "has-ever-already" },
        { anchor: "already-still-yet.md#ever-never", says: "`havem` + `hal` also works and adds *so far*: no occasion has come by now (`zazozon havem vazuvol hal.`).", name: "also-works-and" },
        { anchor: "already-still-yet.md#ever-never", says: "Without `havem`, `har` = plain *sometimes* (`zazozon vazuvol har.`). vs `huvul` *never again* (`zazozon huvul vowurol.` = walked until a change and won't again) against `hal` *never* (`zazozon vowurol hal.` = no time, before or after).", name: "without-plain-sometimes" },
      ],
      accept: [{ text: "zazozon havem vowurol.", teach: true }, { text: "zalazun havem vudurul.", teach: true }, { text: "zazozon havem vazuvol har.", teach: true }, { text: "zazozon havem vazuvol hal.", teach: true }],
      reject: [],
      differ: [["zazozon havem vowurol.", "zazozon haver vowurol."], ["zazozon havem vowurol.", "zazozon hawum vowurol."], ["zazozon havem vowurol.", "zazozon huvum vowurol."]],
      reader: { says: [
        { anchor: "already-still-yet.md#stage-of-change", says: "four words compare now with a change; no tense.", name: "four-words-compare" },
      ] },
      choose: [
        { anchor: "already-still-yet.md#ever-never", name: "has-never-bare", picks: [{ form: "bare `hal` *never* alone, the plain form (`zazozon vazuvol hal.`)", when: "*has never*" }] },
      ],
    },
    {
      // The `/h/` rows after `overlay.already.adverb` (which has the phase solve), in the page's order; `overlay.alreadyLasting.adverb` stays
      // by hand above it, so the rows keep their order.
      id: "overlay.phasal.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.phasal" }],
      hosted: [],
      memberId: "overlay.{member}.adverb",
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:adverb", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." }],
      accept: [],
      reject: [],
      members: {
        alreadyForNow: {
          cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "`-l` is not expected to change back, `-m` could change back, and `-r` holds only for now: it is likely to change back soon." }],
          accept: ["zazozon haver vowurol.", { text: "zalazun haver vudurul.", teach: true }],
          differ: [["zazozon haver vowurol.", "zazozon havel vowurol."], ["zazozon haver vowurol.", "zazozon hawur vowurol."]],
        },
        stillLasting: {
          cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" }],
          accept: [{ text: "zazozon hawul vowurol.", teach: true }],
          differ: [["zazozon hawul vowurol.", "zazozon hawum vowurol."], ["zazozon hawul vowurol.", "zazozon huvul vowurol."]],
        },
        still: {
          cite: [],
          agentText: [
            { anchor: "already-still-yet.md#stage-of-change", saidBy: "overlay.already.adverb#already-change-has" },
          ],
          accept: [{ text: "zazozon hawum vowurol.", teach: true }, { text: "zazozon hawum dogozel guzemel vayebel.", teach: true }],
          differ: [["zazozon hawum vowurol.", "zazozon hawur vowurol."], ["zazozon hawum vowurol.", "zazozon huvum vowurol."]],
        },
        stillForNow: {
          cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" }],
          accept: [{ text: "zazozon hawur vowurol.", teach: true }],
          differ: [["zazozon hawur vowurol.", "zazozon hawul vowurol."], ["zazozon hawur vowurol.", "zazozon huvur vowurol."]],
        },
        noLongerLasting: {
          cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" }],
          accept: [{ text: "zazozon huvul vowurol.", teach: true }],
          differ: [["zazozon huvul vowurol.", "zazozon huvum vowurol."], ["zazozon huvul vowurol.", "zazozon huvur vowurol."]],
        },
        noLonger: {
          cite: [],
          agentText: [
            { anchor: "already-still-yet.md#stage-of-change", saidBy: "overlay.already.adverb#already-change-has" },
          ],
          accept: ["zazozon huvum vowurol.", { text: "zazozon huvum vowurol el blohahal.", teach: true }],
          differ: [["zazozon huvum vowurol.", "zazozon huvur vowurol."]],
        },
        noLongerForNow: {
          cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l` and `-r` the same way:" }],
          accept: [{ text: "zazozon huvur vowurol.", teach: true }],
          differ: [["zazozon huvur vowurol.", "zazozon havem vowurol."]],
        },
      },
    },
    {
      id: "overlay.phasal.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.phasal" }],
      hosted: [],
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:stance", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." }],
      accept: [],
      reject: [],
      members: {
        notYetSure: {
          cite: [
            { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l` is sure to come, `-m` is expected, and `-r` may never come. [When you're not sure](knowing.md#when-unsure), use `-m`." },
          ],
          agentText: [
            { anchor: "already-still-yet.md#stage-of-change", says: "On *not yet* the ending = how firmly you expect the change: `thelom` expected, or firmness unsaid; `thelol` sure to come; `thelor` may never come." },
          ],
          accept: ["zazozon thelol vowurol.", { text: "zalazun thelol vudurul.", teach: true }],
          differ: [["zazozon thelol vowurol.", "zazozon thelom vowurol."], ["zazozon thelol vowurol.", "zazozon thelor vowurol."]],
        },
        notYet: {
          cite: [
            { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l` is sure to come, `-m` is expected, and `-r` may never come. [When you're not sure](knowing.md#when-unsure), use `-m`." },
          ],
          agentText: [
            { anchor: "already-still-yet.md#stage-of-change", says: "`/th/` stance word, like MAY: `thelom` *not yet* (the change is expected but has not come).", name: "stance-word-like" },
            { anchor: "already-still-yet.md#stage-of-change", saidBy: "overlay.notYetSure.stance" },
            { anchor: "already-still-yet.md#stage-of-change", says: "MAY in front of *not yet* = not sure the change has still not come (`zalazun thomam thelom vudurul.`).", name: "may-in-front" },
          ],
          accept: [{ text: "zazozon thelom vowurol.", teach: true }, { text: "zalazun thomam thelom vudurul.", teach: true }],
          differ: [["zazozon thelom vowurol.", "zazozon thelor vowurol."], ["zazozon thelom vowurol.", "zazozon havem vowurol."]],
        },
        notYetMaybeNever: {
          cite: [
            { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l` is sure to come, `-m` is expected, and `-r` may never come. [When you're not sure](knowing.md#when-unsure), use `-m`." },
          ],
          agentText: [
            { anchor: "already-still-yet.md#stage-of-change", saidBy: "overlay.notYetSure.stance" },
          ],
          accept: [{ text: "zazozon thelor vowurol.", teach: true }],
          differ: [["zazozon thelor vowurol.", "zazozon huvum vowurol."]],
        },
      },
    },
    {
      // One row per member (`overlay.alreadyLasting.nextDescriber` … `overlay.noLongerForNow.nextDescriber`): the same word under `/w/`, right before its adjective.
      // The placement is the general `/w/` rule of clause.md#adjective-detail-w, not a rule of this page.
      id: "overlay.phasal.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.phasal" }],
      eachMember: true,
      memberId: "overlay.{member}.nextDescriber",
      reads: { class: "frame:phase", family: "phase", classKey: "overlay:phasal:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [
        { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "The other three words, *already*, *not yet*, and *no longer*, work the same way." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." },
      ],
      agentText: [
        { anchor: "already-still-yet.md#stage-of-change", says: "Only one `/ɡ/` adjective is still / no longer so → the same word on `/w/` immediately before it, `w`{data-form=form.roleLetter.nextDescriber} in place of the word's own role letter; this is the general rule for mood words (how things stand, how you know): on their own letter they cover the clause, on `/w/` only the next adjective: `wavem`, `wawum`, `welom`, `wuvum` (`zazozon dogozel wawum guzemel vayebel.` = a cat that is still sleepy; `zazozon hawum dogozel guzemel vayebel.` = still sees a sleepy cat)." },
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
      retired: true,
      status: "closed",
      decision: "D-76",
      advice: "NOT YET is `/th/`: `thelom` (`zazozon thelom vowurol.`).",
      cite: [{ anchor: "already-still-yet.md#stage-of-change", quote: "*Not yet* is a `/th/` [stance](clause.md#stance-th) word, like MAY: with it, the change is one that someone expects, and an expectation is in a mind." }],
      agentText: [
        { anchor: "already-still-yet.md#stage-of-change", saidBy: "overlay.notYet.stance#stance-word-like" },
      ],
      accept: [{ text: "zazozon thelom vowurol.", teach: true }, "zazozon helon vowurol."],
      reject: ["zazozon helom vowurol.", "zazozon helol vowurol.", "zazozon helor vowurol."],
    },
  ],
  prose: {
    judged: ["already-still-yet.md"],
    noise: [
      { anchor: "already-still-yet.md#already-still-not-yet-no-longer", quote: "You say how far a change has come by now with four words, for *already*, *still*, *not yet*, and *no longer*.", why: "names the four words; no form is ruled out" },
      { anchor: "already-still-yet.md#stage-of-change", quote: "English *already*, *still*, *not yet*, and *no longer* don't place an event in time: each compares what is true *now* with a change that has or hasn't come.", why: "a reading claim about English; no form is ruled out" },
      { anchor: "already-still-yet.md#already-still-not-yet-no-longer", quote: "For *has ever*, you pair *already* with *sometimes*; for *has never*, *never* alone is enough.", why: "advice on the plain form: `havem` with `hal` is allowed too (`overlay.already.adverb` accepts `zazozon havem vazuvol hal.`); no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "English *has ever* and *has never* are about whether something happened at least once, at no particular time.", why: "a reading claim about English; no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "For *has never*, `hal` (*never*) alone is the plain form.", why: "advice on the plain form: `havem` with `hal` is allowed too (`overlay.already.adverb` accepts `zazozon havem vazuvol hal.`); no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "**Compare with:** [`huvul`](#stage-of-change) *never again*.", why: "a pointer to the `huvul` row; no form is ruled out" },
      { anchor: "already-still-yet.md#ever-never", quote: "`zazozon huvul vowurol.` says Azozon walked until a change and won't again; `zazozon vowurol hal.` (*never*) says there's no time Azozon walks, before or after.", why: "two readings compared; no form is ruled out" },
      { anchor: "already-still-yet.md#beginner-english-to-ageben", quote: "z-Azozon | h-no-longer | v-walk | [at | bl-school]", why: "a practice answer's gloss line; *no longer* is a gloss" },
    ],
    pending: [],
  },
  claimedPages: ["already-still-yet.md"],
  claims: [
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." }, works: "zazozon … vowurol.", fill: [{ group: "stageWord", as: "adverb" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Three are `/h/` words, because a change that has come, a state that goes on, and a state that has stopped can all be watched." }, untestable: "Why they stand under `/h/`: what can be watched is a fact of the world, not of a sentence." },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, works: "zazozon … vowurol.", fill: [{ group: "stageWord", as: "adverb" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon havel vowurol.", answer: "unknown", yesFrom: "zazozon havel vowurol.", fill: [{ set: "overlay.phasal", root: "already", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon hawul vowurol.", answer: "unknown", yesFrom: "zazozon hawul vowurol.", fill: [{ set: "overlay.phasal", root: "still", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon huvul vowurol.", answer: "unknown", yesFrom: "zazozon huvul vowurol.", fill: [{ set: "overlay.phasal", root: "noLonger", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon haver vowurol.", answer: "unknown", yesFrom: "zazozon haver vowurol.", fill: [{ set: "overlay.phasal", root: "already", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon hawur vowurol.", answer: "unknown", yesFrom: "zazozon hawur vowurol.", fill: [{ set: "overlay.phasal", root: "still", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon huvur vowurol.", answer: "unknown", yesFrom: "zazozon huvur vowurol.", fill: [{ set: "overlay.phasal", root: "noLonger", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon haver vowurol.", answer: "unknown", yesFrom: "zazozon haver vowurol.", fill: [{ set: "overlay.phasal", root: "alreadyLasting", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon havel vowurol.", answer: "unknown", yesFrom: "zazozon havel vowurol.", fill: [{ set: "overlay.phasal", root: "alreadyForNow", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon hawur vowurol.", answer: "unknown", yesFrom: "zazozon hawur vowurol.", fill: [{ set: "overlay.phasal", root: "stillLasting", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon hawul vowurol.", answer: "unknown", yesFrom: "zazozon hawul vowurol.", fill: [{ set: "overlay.phasal", root: "stillForNow", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon huvur vowurol.", answer: "unknown", yesFrom: "zazozon huvur vowurol.", fill: [{ set: "overlay.phasal", root: "noLongerLasting", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, given: "zazozon … vowurol.", notFollows: "zazozon huvul vowurol.", answer: "unknown", yesFrom: "zazozon huvul vowurol.", fill: [{ set: "overlay.phasal", root: "noLongerForNow", roles: ["adverb"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is not expected to change back, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} could change back, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} holds only for now: it is likely to change back soon." }, untestable: "How likely the stage is to change back: that is what the speaker expects, and no question of the solver asks it." },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}." }, works: "zazozon … vowurol.", fill: [{ group: "stageWord", as: "stance" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}." }, given: "zazozon … vowurol.", notFollows: "zazozon thelol vowurol.", answer: "unknown", yesFrom: "zazozon thelol vowurol.", fill: [{ set: "overlay.phasal", root: "notYet", roles: ["stance"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}." }, given: "zazozon … vowurol.", notFollows: "zazozon thelor vowurol.", answer: "unknown", yesFrom: "zazozon thelor vowurol.", fill: [{ set: "overlay.phasal", root: "notYet", roles: ["stance"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}." }, given: "zazozon … vowurol.", notFollows: "zazozon thelol vowurol.", answer: "unknown", yesFrom: "zazozon thelol vowurol.", fill: [{ set: "overlay.phasal", root: "notYetMaybeNever", roles: ["stance"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On *not yet*, the scale reads as how firmly you expect the change instead: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is sure to come, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is expected, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may never come. [When you're not sure](knowing.md#when-unsure), use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}." }, untestable: "How firmly the speaker expects the change, which no question of the solver asks, and which ending to choose when unsure, which is advice." },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same way:" }, works: "zazozon … vowurol.", fill: [{ group: "stageWord", as: "adverb", only: [{ said: "*Still* and *no longer* take `-l` and `-r`", set: "overlay.phasal", roots: ["stillLasting", "stillForNow", "noLongerLasting", "noLongerForNow"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "*Still* and *no longer* take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same way:" }, untestable: "What `-l` and `-r` say of the stage: no question of the solver asks what a word means." },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "stageWord", as: "adverb" }, { group: "noun", as: "hosted" }], [{ group: "stageWord", as: "stance" }, { group: "noun", as: "hosted" }]] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "stageWord", as: "adverb" }, { group: "landmark" }], [{ group: "stageWord", as: "stance" }, { group: "landmark" }]], leftOut: ["standInHost"] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … blugorum grugel vowurol.", by: "hostedJob", fill: [{ group: "stageWord", as: "adverb" }, { group: "stageWord", as: "stance" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "stageWord", as: "adverb" }, { group: "noun", as: "extraNoun" }], [{ group: "stageWord", as: "stance" }, { group: "noun", as: "extraNoun" }]], pending: "the parser takes a plain `/b/` noun there (`zazozon havel balazun vowurol.`), as clause.md#extra-nouns says of the receiver, and refuses only a `bl-` word" },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." }, works: "zazozon dogozel … vayebel.", fill: [[{ group: "stageWord", as: "nextDescriber", only: [{ said: "still or no longer so", set: "overlay.phasal", roots: ["stillLasting", "still", "stillForNow", "noLongerLasting", "noLonger", "noLongerForNow"] }] }, { group: "adjective", as: "adjective" }]] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." }, refused: "zazozon dogozel guzemel … vayebel.", by: "wNoHost", fill: [{ group: "stageWord", as: "nextDescriber", only: [{ said: "still or no longer so", set: "overlay.phasal", roots: ["stillLasting", "still", "stillForNow", "noLongerLasting", "noLonger", "noLongerForNow"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." }, given: "zazozon dogozel … guzemel vayebel.", follows: "zazozon dogozel guzemel vayebel.", fill: [{ group: "stageWord", as: "nextDescriber", only: [{ said: "still", set: "overlay.phasal", roots: ["stillLasting", "still", "stillForNow"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "When only one `/ɡ/` adjective is still or no longer so, write the same word under `/w/` immediately before that adjective." }, given: "zazozon dogozel … guzemel vayebel.", notFollows: "zazozon dogozel guzemel vayebel.", answer: "unknown", yesFrom: "zazozon dogozel guzemel vayebel.", fill: [{ group: "stageWord", as: "nextDescriber", only: [{ said: "no longer so", set: "overlay.phasal", roots: ["noLongerLasting", "noLonger", "noLongerForNow"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, works: "zazozon … dogozel guzemel vayebel.", fill: [{ group: "hWord", only: [{ said: "a mood word", overlayKind: ["phasal", "evidential", "may", "residue", "former_climate", "notional"] }] }, { group: "thWord", only: [{ said: "a mood word", overlayKind: ["phasal", "evidential", "may", "residue", "former_climate", "notional"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, works: "zazozon dogozel … guzemel vayebel.", fill: [{ group: "wWord", only: [{ said: "a mood word", overlayKind: ["phasal", "evidential", "may", "residue", "former_climate", "notional"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, given: "zazozon … dogozel guzemel vayebel.", notFollows: "zazozon dogozel guzemel vayebel.", answer: "no", yesFrom: "zazozon dogozel guzemel vayebel.", fill: [{ group: "stageWord", as: "adverb", only: [{ said: "a mood word", set: "overlay.phasal", roots: ["noLongerLasting", "noLonger", "noLongerForNow"] }] }, { group: "stageWord", as: "stance" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, given: "zazozon dogozel … guzemel vayebel.", notFollows: "zazozon huvum dogozel guzemel vayebel.", answer: "unknown", yesFrom: "zazozon huvum dogozel guzemel vayebel.", fill: [{ set: "overlay.phasal", root: "noLonger", roles: ["nextDescriber"] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, given: "zazozon dogozel … guzemel vayebel.", follows: "zazozon dogozel vayebel.", fill: [{ group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, given: "zazozon … dogozel guzemel vayebel.", notFollows: "zazozon dogozel vayebel.", answer: "unknown", yesFrom: "zazozon dogozel vayebel.", fill: [{ group: "stageWord", as: "adverb", only: [{ said: "a mood word", set: "overlay.phasal", roots: ["noLongerLasting", "noLonger", "noLongerForNow"] }] }, { group: "stageWord", as: "stance" }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, given: "zazozon … dogozel guzemel vayebel.", notFollows: "zazozon dogozel vayebel.", answer: "unknown", yesFrom: "zazozon dogozel vayebel.", fill: [{ group: "hWord", only: [{ said: "a mood word", overlayKind: ["former_climate"] }] }] },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, untestable: "What the other mood words cover under `/w/`, such as a channel or MAY: the solver has no reading of one there yet." },
    { cite: { anchor: "already-still-yet.md#stage-of-change", quote: "On its own role letter a mood word covers the whole clause; on `/w/` right before one `/ɡ/` adjective, it covers only that adjective." }, untestable: "What a channel, MAY, *already*, *still* or `haram` covers on its own letter: with any of them the solver either says the plain clause holds too, which shows no difference, or answers no question about it. After `theyum` your later sentences stay in the imagined scene, the plain clause asked back in the same turn too." },
    { cite: { anchor: "already-still-yet.md#ever-never", quote: "`havem` with `hal` also works, and adds *so far*: by now it hasn't happened on any occasion, and it still might." }, works: "zazozon … hal.", fill: [[{ set: "overlay.phasal", root: "already", roles: ["adverb"] }, { group: "verb" }]] },
    { cite: { anchor: "already-still-yet.md#ever-never", quote: "`havem` with `hal` also works, and adds *so far*: by now it hasn't happened on any occasion, and it still might." }, untestable: "That it hasn't happened by now and still might: the solver has no reading of `havem` beside `hal` yet." },
  ],
  summaries: {
    texts: [
      { anchor: "already-still-yet.md#stage-of-change", says: "The same act commanded again with `huvum` ends a standing order (`yol huvum vowurol.` after `yol vowurol hual.`).", kind: "pending", why: "the interpreter ends the order (host.ts `COMPOSES`: `withdraws` on a command's *no longer* frame), but no grammar row field states a standing order or its withdrawal" },
    ],
    order: [
      { anchor: "already-still-yet.md#stage-of-change", order: ["reader overlay.already.adverb#four-words-compare", "overlay.already.adverb#already-change-has", "overlay.notYet.stance#stance-word-like", "overlay.already.adverb#contrast-set-ending", "overlay.notYetSure.stance", "overlay.notYet.stance#may-in-front", "overlay.phasal.nextDescriber", "pending", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "already-still-yet.md#ever-never", order: ["overlay.already.adverb#has-ever-already", "choose overlay.already.adverb#has-never-bare", "overlay.already.adverb#also-works-and", "overlay.already.adverb#without-plain-sometimes"] },
    ],
  },
};
